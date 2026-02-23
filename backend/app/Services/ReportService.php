<?php

namespace App\Services;

use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\Expense;
use App\Models\Stock;
use App\Models\Customer;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class ReportService
{
    protected $tenantId;

    public function __construct()
    {
        $this->tenantId = app('tenant')->id;
    }

    /**
     * Get sales summary grouped by day/week/month.
     */
    public function getSalesSummary($from, $to, $groupBy = 'day')
    {
        $query = Sale::where('tenant_id', $this->tenantId)
            ->whereBetween('sale_date', [$from, $to]);

        $groupRaw = $this->getGroupByRaw($groupBy);

        $salesData = (clone $query)
            ->select(
                DB::raw("$groupRaw as date"),
                DB::raw('count(*) as sales_count'),
                DB::raw('sum(grand_total) as total_sales'),
                DB::raw('sum(tax_amount) as total_tax'),
                DB::raw('sum(discount_amount) as total_discount')
            )
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        $stats = (clone $query)->select(
            DB::raw('sum(grand_total) as total_sales'),
            DB::raw('sum(tax_amount) as total_tax'),
            DB::raw('sum(discount_amount) as total_discount'),
            DB::raw('count(*) as sales_count'),
            DB::raw('avg(grand_total) as avg_sale_value')
        )->first();

        $byPayment = (clone $query)
            ->select('payment_method', DB::raw('sum(grand_total) as total'))
            ->groupBy('payment_method')
            ->pluck('total', 'payment_method');

        return [
            'total_sales' => $stats->total_sales ?? 0,
            'total_tax' => $stats->total_tax ?? 0,
            'total_discount' => $stats->total_discount ?? 0,
            'net_sales' => ($stats->total_sales ?? 0) - ($stats->total_tax ?? 0),
            'sales_count' => $stats->sales_count ?? 0,
            'avg_sale_value' => $stats->avg_sale_value ?? 0,
            'by_payment_method' => $byPayment,
            'grouped' => $salesData
        ];
    }

    /**
     * Get Profit and Loss report.
     */
    public function getProfitLoss($from, $to)
    {
        $revenue = Sale::where('tenant_id', $this->tenantId)
            ->whereBetween('sale_date', [$from, $to])
            ->sum('grand_total');

        $cogs = SaleItem::whereHas('sale', function($q) use ($from, $to) {
                $q->where('tenant_id', $this->tenantId)
                  ->whereBetween('sale_date', [$from, $to]);
            })
            ->join('products', 'sale_items.product_id', '=', 'products.id')
            ->select(DB::raw('sum(sale_items.quantity * products.cost) as total_cost'))
            ->first()->total_cost ?? 0;

        $expenses = Expense::where('tenant_id', $this->tenantId)
            ->whereBetween('expense_date', [$from, $to])
            ->sum('amount');

        $grossProfit = $revenue - $cogs;
        $netProfit = $grossProfit - $expenses;

        return [
            'revenue' => $revenue,
            'cost_of_goods' => $cogs,
            'gross_profit' => $grossProfit,
            'gross_margin_percent' => $revenue > 0 ? ($grossProfit / $revenue) * 100 : 0,
            'expenses_total' => $expenses,
            'net_profit' => $netProfit,
            'net_margin_percent' => $revenue > 0 ? ($netProfit / $revenue) * 100 : 0,
        ];
    }

    /**
     * Tax Report for VAT/GST filing.
     */
    public function getTaxReport($from, $to)
    {
        $totalTax = Sale::where('tenant_id', $this->tenantId)
            ->whereBetween('sale_date', [$from, $to])
            ->sum('tax_amount');

        $byRate = SaleItem::whereHas('sale', function($q) use ($from, $to) {
                $q->where('tenant_id', $this->tenantId)
                  ->whereBetween('sale_date', [$from, $to]);
            })
            ->select('tax_percent', 
                DB::raw('sum(total - tax_amount) as taxable_amount'),
                DB::raw('sum(tax_amount) as tax_collected')
            )
            ->groupBy('tax_percent')
            ->get();

        return [
            'total_tax_collected' => $totalTax,
            'by_rate' => $byRate
        ];
    }

    /**
     * Top selling products.
     */
    public function getTopProducts($from, $to, $limit = 20, $orderBy = 'qty')
    {
        $orderField = $orderBy === 'revenue' ? 'revenue' : ($orderBy === 'profit' ? 'profit' : 'qty_sold');

        return SaleItem::whereHas('sale', function($q) use ($from, $to) {
                $q->where('tenant_id', $this->tenantId)
                  ->whereBetween('sale_date', [$from, $to]);
            })
            ->join('products', 'sale_items.product_id', '=', 'products.id')
            ->select(
                'products.name',
                DB::raw('sum(sale_items.quantity) as qty_sold'),
                DB::raw('sum(sale_items.total) as revenue'),
                DB::raw('sum(sale_items.quantity * products.cost) as total_cost'),
                DB::raw('sum(sale_items.total - (sale_items.quantity * products.cost)) as profit')
            )
            ->groupBy('products.id', 'products.name')
            ->orderBy($orderField, 'desc')
            ->limit($limit)
            ->get()
            ->map(function($item) {
                $item->profit_margin = $item->revenue > 0 ? ($item->profit / $item->revenue) * 100 : 0;
                return $item;
            });
    }

    /**
     * Inventory valuation.
     */
    public function getInventoryValuation($warehouseId = null)
    {
        $query = Stock::where('tenant_id', $this->tenantId)
            ->join('products', 'stock.product_id', '=', 'products.id')
            ->select(
                'products.name',
                'stock.quantity as qty_in_stock',
                'products.cost as cost_price',
                'products.price as selling_price',
                DB::raw('(stock.quantity * products.cost) as total_cost_value'),
                DB::raw('(stock.quantity * products.price) as total_selling_value')
            );

        if ($warehouseId) {
            $query->where('stock.warehouse_id', $warehouseId);
        }

        $items = $query->get();

        return [
            'items' => $items,
            'summary' => [
                'total_cost_value' => $items->sum('total_cost_value'),
                'total_selling_value' => $items->sum('total_selling_value'),
                'total_potential_profit' => $items->sum('total_selling_value') - $items->sum('total_cost_value')
            ]
        ];
    }

    /**
     * Staff Performance.
     */
    public function getStaffPerformance($from, $to)
    {
        return Sale::where('tenant_id', $this->tenantId)
            ->whereBetween('sale_date', [$from, $to])
            ->join('users', 'sales.created_by', '=', 'users.id')
            ->select(
                'users.name as cashier',
                DB::raw('count(*) as sales_count'),
                DB::raw('sum(grand_total) as total_amount'),
                DB::raw('avg(grand_total) as avg_sale')
            )
            ->groupBy('users.id', 'users.name')
            ->get();
    }

    /**
     * Get general dashboard stats for tenant admin.
     */
    public function getGeneralStats()
    {
        $now = Carbon::now();
        $startOfMonth = $now->copy()->startOfMonth();

        $monthlyRevenue = Sale::where('tenant_id', $this->tenantId)
            ->whereBetween('sale_date', [$startOfMonth, $now])
            ->sum('grand_total');

        $salesVolume = Sale::where('tenant_id', $this->tenantId)
            ->whereBetween('sale_date', [$startOfMonth, $now])
            ->count();

        $activeCustomers = Customer::where('tenant_id', $this->tenantId)
            ->where('status', 'active')
            ->count();

        $activeCustomersMonth = Sale::where('tenant_id', $this->tenantId)
            ->whereBetween('sale_date', [$startOfMonth, $now])
            ->distinct('customer_id')
            ->count('customer_id');

        $stockAlerts = Stock::where('tenant_id', $this->tenantId)
            ->whereColumn('quantity', '<=', 'alert_quantity')
            ->count();

        $totalPoints = Customer::where('tenant_id', $this->tenantId)->sum('loyalty_points');
        $totalOutstanding = Customer::where('tenant_id', $this->tenantId)->sum('balance');

        return [
            'monthly_revenue' => (float)$monthlyRevenue,
            'sales_volume' => (int)$salesVolume,
            'active_customers' => (int)$activeCustomers,
            'active_customers_month' => (int)$activeCustomersMonth,
            'stock_alerts' => (int)$stockAlerts,
            'total_customer_points' => (float)$totalPoints,
            'total_outstanding_balance' => (float)$totalOutstanding,
            'total_customers' => (int)Customer::where('tenant_id', $this->tenantId)->count(),
        ];
    }


    protected function getGroupByRaw($groupBy)
    {
        return match($groupBy) {
            'week' => "DATE_FORMAT(sale_date, '%Y-%u')",
            'month' => "DATE_FORMAT(sale_date, '%Y-%m')",
            default => "DATE(sale_date)",
        };
    }
}
