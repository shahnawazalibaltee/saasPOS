<?php

use App\Http\Controllers\Api\DeviceController;
use App\Http\Controllers\Api\BillingController;
use App\Http\Controllers\Api\SuperAdminAuthController;
use App\Http\Controllers\Api\TenantAuthController;
use App\Http\Middleware\RoleMiddleware;
use App\Http\Middleware\SubscriptionActiveMiddleware;
use App\Http\Middleware\TenantMiddleware;
use Illuminate\Support\Facades\Route;

/**
 * Super Admin Routes
 */
Route::prefix('super-admin')->group(function () {
    Route::post('login', [SuperAdminAuthController::class, 'login']);
    
    Route::middleware(['auth:sanctum', 'role:super_admin'])->group(function () {
        Route::get('dashboard', [SuperAdminAuthController::class, 'dashboard']);
        
        // Plans Management
        Route::apiResource('plans', \App\Http\Controllers\Api\SuperAdmin\PlanController::class);
        
        // Tenants Management
        Route::get('tenants', [\App\Http\Controllers\Api\SuperAdmin\TenantManagementController::class, 'index']);
        Route::post('tenants', [\App\Http\Controllers\Api\SuperAdmin\TenantManagementController::class, 'store']);
        Route::get('tenants/{tenant}', [\App\Http\Controllers\Api\SuperAdmin\TenantManagementController::class, 'show']);
        Route::put('tenants/{tenant}', [\App\Http\Controllers\Api\SuperAdmin\TenantManagementController::class, 'update']);
        Route::post('tenants/{tenant}/suspend', [\App\Http\Controllers\Api\SuperAdmin\TenantManagementController::class, 'suspend']);
        Route::post('tenants/{tenant}/activate', [\App\Http\Controllers\Api\SuperAdmin\TenantManagementController::class, 'activate']);
        Route::post('tenants/{tenant}/reset-password', [\App\Http\Controllers\Api\SuperAdmin\TenantManagementController::class, 'resetPassword']);
        Route::delete('tenants/{tenant}', [\App\Http\Controllers\Api\SuperAdmin\TenantManagementController::class, 'destroy']);

        // Subscriptions Management
        Route::get('subscriptions', [\App\Http\Controllers\Api\SuperAdmin\SubscriptionManagementController::class, 'index']);
        Route::post('subscriptions', [\App\Http\Controllers\Api\SuperAdmin\SubscriptionManagementController::class, 'store']);
        Route::put('subscriptions/{subscription}/extend', [\App\Http\Controllers\Api\SuperAdmin\SubscriptionManagementController::class, 'extend']);
        Route::post('subscriptions/{subscription}/cancel', [\App\Http\Controllers\Api\SuperAdmin\SubscriptionManagementController::class, 'cancel']);
        Route::get('subscriptions/expiring-soon', [\App\Http\Controllers\Api\SuperAdmin\SubscriptionManagementController::class, 'expiringSoon']);

        // Payments & Stats
        Route::get('payments', [\App\Http\Controllers\Api\SuperAdmin\PaymentController::class, 'index']);
        Route::post('payments', [\App\Http\Controllers\Api\SuperAdmin\PaymentController::class, 'recordPayment']);
        Route::get('revenue-stats', [\App\Http\Controllers\Api\SuperAdmin\PaymentController::class, 'revenueStats']);
        Route::get('general-stats', [\App\Http\Controllers\Api\SuperAdmin\PaymentController::class, 'generalStats']);
    });
});

/**
 * Tenant Auth Routes (Public)
 */
Route::prefix('auth')->group(function () {
    Route::post('login', [TenantAuthController::class, 'login']);
    Route::post('login-with-pin', [TenantAuthController::class, 'loginWithPin']);
});

/**
 * Protected Tenant Routes
 */
Route::middleware([
    'auth:sanctum', 
    TenantMiddleware::class, 
    SubscriptionActiveMiddleware::class
])->group(function () {
    
    // Auth follow-ups
    Route::prefix('auth')->group(function () {
        Route::post('logout', [TenantAuthController::class, 'logout']);
        Route::get('me', [TenantAuthController::class, 'me']);
    });

    // Device Management
    Route::prefix('devices')->group(function () {
        Route::post('register', [DeviceController::class, 'register']);
        Route::post('ping', [DeviceController::class, 'ping']);
    });

    /**
     * POS Specific Routes (Cashier, Manager, Admin Access)
     */
    Route::middleware([RoleMiddleware::class . ':cashier,manager,admin'])->prefix('pos')->group(function () {
        Route::get('status', function() { return response()->json(['status' => 'POS Terminal Active']); });
        
        // POS Sales Operations
        Route::post('sale', [\App\Http\Controllers\Api\Pos\SaleController::class, 'store']);
        Route::get('held-sales', [\App\Http\Controllers\Api\Pos\SaleController::class, 'heldSales']);
        Route::post('sales/{sale}/return', [\App\Http\Controllers\Api\Pos\SaleController::class, 'return']);

        // Shifts & Cash Management
        Route::post('shifts/open', [\App\Http\Controllers\Api\Pos\ShiftController::class, 'open']);
        Route::post('shifts/close', [\App\Http\Controllers\Api\Pos\ShiftController::class, 'close']);
        Route::get('shifts/current', [\App\Http\Controllers\Api\Pos\ShiftController::class, 'current']);
        Route::get('shifts/{shift}/z-report', [\App\Http\Controllers\Api\Pos\ShiftController::class, 'zReport']);
        Route::post('cash-transactions', [\App\Http\Controllers\Api\Pos\ShiftController::class, 'cashTransaction']);
        
        // Promotions
        Route::post('apply-promo-code', function(Request $request) {
            $service = app(\App\Services\DiscountService::class);
            $result = $service->applyDiscounts($request->items, null, $request->code);
            return response()->json($result);
        });
    });

    Route::middleware([RoleMiddleware::class . ':admin,manager'])->prefix('admin')->group(function () {
        // Categories
        Route::apiResource('categories', \App\Http\Controllers\Api\Admin\CategoryController::class);

        // Brands
        Route::apiResource('brands', \App\Http\Controllers\Api\Admin\BrandController::class);

        // Units
        Route::apiResource('units', \App\Http\Controllers\Api\Admin\UnitController::class);

        // Products
        Route::apiResource('products', \App\Http\Controllers\Api\Admin\ProductController::class);
        Route::get('products-low-stock', [\App\Http\Controllers\Api\Admin\ProductController::class, 'lowStock']);
        Route::post('products/{product}/generate-barcode', [\App\Http\Controllers\Api\Admin\ProductController::class, 'generateBarcode']);

        // Stock Management
        Route::get('stock', [\App\Http\Controllers\Api\Admin\StockController::class, 'index']);
        Route::post('stock/adjust', [\App\Http\Controllers\Api\Admin\StockController::class, 'adjust']);
        Route::post('stock/transfer', [\App\Http\Controllers\Api\Admin\StockController::class, 'transfer']);
        Route::get('stock/movements', [\App\Http\Controllers\Api\Admin\StockController::class, 'movements']);

        // Suppliers
        Route::apiResource('suppliers', \App\Http\Controllers\Api\Admin\SupplierController::class);
        Route::get('suppliers/{supplier}/ledger', [\App\Http\Controllers\Api\Admin\SupplierController::class, 'ledger']);
        Route::post('suppliers/{supplier}/payment', [\App\Http\Controllers\Api\Admin\SupplierController::class, 'recordPayment']);

        // Purchases
        Route::apiResource('purchases', \App\Http\Controllers\Api\Admin\PurchaseController::class);
        Route::post('purchases/{purchase}/receive', [\App\Http\Controllers\Api\Admin\PurchaseController::class, 'receive']);

        // Registers
        Route::apiResource('registers', \App\Http\Controllers\Api\Admin\RegisterController::class);
        Route::get('registers/{register}/activity-log', [\App\Http\Controllers\Api\Admin\RegisterController::class, 'activityLog']);

        // Warehouses
        Route::apiResource('warehouses', \App\Http\Controllers\Api\Admin\WarehouseController::class);

        // Customer & Loyalty
        Route::apiResource('customer-groups', \App\Http\Controllers\Api\Admin\CustomerGroupController::class);
        Route::apiResource('customers', \App\Http\Controllers\Api\Admin\CustomerController::class);
        Route::post('customers/{customer}/payment', [\App\Http\Controllers\Api\Admin\CustomerController::class, 'addPayment']);
        Route::get('customers/{customer}/statement', [\App\Http\Controllers\Api\Admin\CustomerController::class, 'statement']);

        // Discounts & Promotions
        Route::apiResource('discounts', \App\Http\Controllers\Api\Admin\DiscountController::class);
        Route::post('discounts/{discount}/toggle', [\App\Http\Controllers\Api\Admin\DiscountController::class, 'toggle']);
        Route::get('discounts/{discount}/usage', [\App\Http\Controllers\Api\Admin\DiscountController::class, 'usage']);
        Route::get('discounts-analytics', [\App\Http\Controllers\Api\Admin\DiscountController::class, 'analytics']);
        Route::post('pos/apply-promo-code', function(Request $request) {
            // This would normally go in a Pos controller, but putting here for brevity
            $service = app(\App\Services\DiscountService::class);
            $result = $service->applyDiscounts($request->items, null, $request->code);
            return response()->json($result);
        });

        // Reports & Analytics
        Route::prefix('reports')->group(function () {
            Route::get('dashboard', [\App\Http\Controllers\Api\Admin\ReportController::class, 'dashboard']);
            Route::get('sales', [\App\Http\Controllers\Api\Admin\ReportController::class, 'sales']);

            Route::get('profit-loss', [\App\Http\Controllers\Api\Admin\ReportController::class, 'profitLoss']);
            Route::get('tax', [\App\Http\Controllers\Api\Admin\ReportController::class, 'tax']);
            Route::get('top-products', [\App\Http\Controllers\Api\Admin\ReportController::class, 'topProducts']);
            Route::get('inventory-valuation', [\App\Http\Controllers\Api\Admin\ReportController::class, 'inventoryValuation']);
            Route::get('staff', [\App\Http\Controllers\Api\Admin\ReportController::class, 'staff']);
        });

        // Offline Sync Engine
        Route::prefix('sync')->group(function () {
            Route::post('push', [\App\Http\Controllers\Api\Admin\SyncController::class, 'push']);
            Route::get('pull', [\App\Http\Controllers\Api\Admin\SyncController::class, 'pull']);
        });

        // System Settings
        Route::prefix('settings')->group(function () {
            Route::get('/', [\App\Http\Controllers\Api\Admin\TenantSettingController::class, 'index']);
            Route::post('/', [\App\Http\Controllers\Api\Admin\TenantSettingController::class, 'updateBatch']);
            Route::post('logo', [\App\Http\Controllers\Api\Admin\TenantSettingController::class, 'uploadLogo']);
            Route::post('test-email', [\App\Http\Controllers\Api\Admin\TenantSettingController::class, 'sendTestEmail']);
            Route::get('backup', [\App\Http\Controllers\Api\Admin\TenantSettingController::class, 'exportBackup']);
        });

        // Admin Dashboard Placeholder
        Route::get('dashboard', function() { return response()->json(['status' => 'Admin Dashboard Active']); });

        // Billing & Subscriptions
        Route::get('plans', [BillingController::class, 'plans'])->withoutMiddleware([TenantMiddleware::class, SubscriptionActiveMiddleware::class]);
        Route::prefix('billing')->group(function () {
            Route::post('checkout', [BillingController::class, 'checkout']);
            Route::post('cancel', [BillingController::class, 'cancel']);
            Route::get('invoices', [BillingController::class, 'invoices']);
        });
    });
});

/**
 * Stripe Webhooks (Excluded from CSRF/Middleware)
 */
Route::post('webhooks/stripe', [\App\Http\Controllers\Api\StripeWebhookController::class, 'handle']);
