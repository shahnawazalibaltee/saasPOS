<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\TenantSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\DB;
use App\Mail\TestEmail;
use Symfony\Component\HttpFoundation\StreamedResponse;

class TenantSettingController extends Controller
{
    /**
     * Get all settings for the current tenant
     */
    public function index()
    {
        $settings = TenantSetting::all();
        return response()->json($settings);
    }

    /**
     * Batch update settings
     */
    public function updateBatch(Request $request)
    {
        $settingsData = $request->all(); // Expecting array of {key, value, group}

        DB::transaction(function () use ($settingsData, $request) {
            foreach ($settingsData as $key => $data) {
                $oldValue = TenantSetting::get($key);
                $newValue = is_array($data) ? ($data['value'] ?? null) : $data;
                $group = is_array($data) ? ($data['group'] ?? 'general') : 'general';

                TenantSetting::set($key, $newValue, $group);

                // Audit Log
                if ($oldValue !== $newValue) {
                    DB::table('setting_audit_logs')->insert([
                        'tenant_id' => $request->user()->tenant_id,
                        'user_id' => $request->user()->id,
                        'key' => $key,
                        'old_value' => json_encode($oldValue),
                        'new_value' => json_encode($newValue),
                        'ip_address' => $request->ip(),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            }
        });

        return response()->json(['message' => 'Settings updated successfully']);
    }

    /**
     * Upload business logo
     */
    public function uploadLogo(Request $request)
    {
        $request->validate([
            'logo' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048'
        ]);

        if ($request->hasFile('logo')) {
            $path = $request->file('logo')->store('logos', 'public');
            $url = Storage::url($path);

            TenantSetting::set('business_logo', $url, 'general');

            return response()->json([
                'message' => 'Logo uploaded successfully',
                'url' => $url
            ]);
        }

        return response()->json(['message' => 'No file uploaded'], 400);
    }

    /**
     * Send test email to verify SMTP settings
     */
    public function sendTestEmail(Request $request)
    {
        $request->validate([
            'email' => 'required|email'
        ]);

        try {
            Mail::to($request->email)->send(new TestEmail());
            return response()->json(['message' => 'Test email sent successfully']);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Failed to send email: ' . $e->getMessage()], 500);
        }
    }

    /**
     * Export system data (Backup)
     */
    public function exportBackup()
    {
        $tenantId = request()->user()->tenant_id;
        
        $response = new StreamedResponse(function () use ($tenantId) {
            $handle = fopen('php://output', 'w');

            // Header for CSV
            fputcsv($handle, ['Category', 'Data']);

            // Sample Data Export (In a real system, you'd export actual tables)
            fputcsv($handle, ['Export Date', now()->toDateTimeString()]);
            fputcsv($handle, ['Tenant ID', $tenantId]);
            fputcsv($handle, ['---', '---']);
            
            // Products
            fputcsv($handle, ['PRODUCTS']);
            $products = DB::table('products')->where('tenant_id', $tenantId)->get();
            fputcsv($handle, ['ID', 'Name', 'SKU', 'Price', 'Stock']);
            foreach ($products as $product) {
                fputcsv($handle, [$product->id, $product->name, $product->sku, $product->price, $product->stock]);
            }

            fputcsv($handle, ['---', '---']);

            // Customers
            fputcsv($handle, ['CUSTOMERS']);
            $customers = DB::table('customers')->where('tenant_id', $tenantId)->get();
            fputcsv($handle, ['ID', 'Name', 'Email', 'Phone', 'Balance']);
            foreach ($customers as $customer) {
                fputcsv($handle, [$customer->id, $customer->name, $customer->email, $customer->phone, $customer->balance]);
            }

            fclose($handle);
        }, 200, [
            'Content-Type' => 'text/csv',
            'Content-Disposition' => 'attachment; filename="pos_backup_' . date('Y-m-d') . '.csv"',
        ]);

        return $response;
    }
}
