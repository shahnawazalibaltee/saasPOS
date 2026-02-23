<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Services\ReportService;
use Illuminate\Http\Request;

class ReportController extends Controller
{
    protected $reportService;

    public function __construct(ReportService $reportService)
    {
        $this->reportService = $reportService;
    }

    public function sales(Request $request)
    {
        $from = $request->query('from', now()->startOfMonth());
        $to = $request->query('to', now()->endOfDay());
        $groupBy = $request->query('group_by', 'day');

        return response()->json($this->reportService->getSalesSummary($from, $to, $groupBy));
    }

    public function profitLoss(Request $request)
    {
        $from = $request->query('from', now()->startOfMonth());
        $to = $request->query('to', now()->endOfDay());

        return response()->json($this->reportService->getProfitLoss($from, $to));
    }

    public function tax(Request $request)
    {
        $from = $request->query('from', now()->startOfMonth());
        $to = $request->query('to', now()->endOfDay());

        return response()->json($this->reportService->getTaxReport($from, $to));
    }

    public function topProducts(Request $request)
    {
        $from = $request->query('from', now()->startOfMonth());
        $to = $request->query('to', now()->endOfDay());
        $limit = $request->query('limit', 20);
        $orderBy = $request->query('order_by', 'qty');

        return response()->json($this->reportService->getTopProducts($from, $to, $limit, $orderBy));
    }

    public function inventoryValuation(Request $request)
    {
        $warehouseId = $request->query('warehouse_id');
        return response()->json($this->reportService->getInventoryValuation($warehouseId));
    }

    public function staff(Request $request)
    {
        $from = $request->query('from', now()->startOfMonth());
        $to = $request->query('to', now()->endOfDay());

        return response()->json($this->reportService->getStaffPerformance($from, $to));
    }

    public function dashboard()
    {
        return response()->json($this->reportService->getGeneralStats());
    }
}

