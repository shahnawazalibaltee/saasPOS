<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Models\Sale;
use App\Models\Customer;
use App\Models\Product;
use App\Models\Category;
use App\Models\Discount;
use Carbon\Carbon;

class SyncController extends Controller
{
    /**
     * Push local records to server.
     */
    public function push(Request $request)
    {
        $tenantId = app('tenant')->id;
        $deviceId = $request->header('X-Device-ID');
        $records = $request->input('records', []);
        $results = [];

        DB::beginTransaction();
        try {
            foreach ($records as $record) {
                $modelClass = $this->getModelClass($record['model']);
                if (!$modelClass) continue;

                $data = $record['data'];
                $data['tenant_id'] = $tenantId;
                
                // Server wins logic or basic reconciliation
                $instance = $modelClass::updateOrCreate(
                    ['id' => $data['id'] ?? null],
                    $data
                );

                $results[] = [
                    'client_id' => $record['client_id'],
                    'server_id' => $instance->id,
                    'status' => 'synced'
                ];
            }
            DB::commit();
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['error' => $e->getMessage()], 500);
        }

        return response()->json(['results' => $results]);
    }

    /**
     * Pull remote records changed since last sync.
     */
    public function pull(Request $request)
    {
        $tenantId = app('tenant')->id;
        $lastSync = $request->query('last_sync', '2000-01-01 00:00:00');
        
        $pullData = [
            'products' => Product::where('tenant_id', $tenantId)->where('updated_at', '>', $lastSync)->withTrashed()->get(),
            'categories' => Category::where('tenant_id', $tenantId)->where('updated_at', '>', $lastSync)->withTrashed()->get(),
            'customers' => Customer::where('tenant_id', $tenantId)->where('updated_at', '>', $lastSync)->withTrashed()->get(),
            'discounts' => Discount::where('tenant_id', $tenantId)->where('updated_at', '>', $lastSync)->withTrashed()->get(),
            'timestamp' => now()->toDateTimeString()
        ];

        return response()->json($pullData);
    }

    protected function getModelClass($modelName)
    {
        $map = [
            'Sale' => \App\Models\Sale::class,
            'Customer' => \App\Models\Customer::class,
            'Product' => \App\Models\Product::class,
            'Stock' => \App\Models\Stock::class,
        ];
        return $map[$modelName] ?? null;
    }
}
