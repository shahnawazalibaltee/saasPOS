<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Device;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class DeviceController extends Controller
{
    public function register(Request $request)
    {
        $request->validate([
            'device_name' => 'required|string',
            'device_uuid' => 'required|string|unique:devices,device_uuid',
            'platform' => 'required|string',
        ]);

        $user = $request->user();
        
        // Use a permanent token for offline use
        // In a real app, this could be a generic JWT or a long-lived Sanctum token
        $deviceToken = Str::random(80);

        $device = Device::create([
            'tenant_id' => $user->tenant_id,
            'device_name' => $request->device_name,
            'device_uuid' => $request->device_uuid,
            'device_token' => $deviceToken,
            'platform' => $request->platform,
            'registered_at' => now(),
            'is_active' => true,
        ]);

        return response()->json([
            'device_token' => $deviceToken,
            'device_id' => $device->id,
        ]);
    }

    public function ping(Request $request)
    {
        $device = Device::where('device_token', $request->header('X-Device-Token'))
            ->orWhere('device_uuid', $request->device_uuid)
            ->first();

        if ($device) {
            $device->update(['last_sync_at' => now()]);
            return response()->json(['status' => 'success']);
        }

        return response()->json(['error' => 'Device not found'], 404);
    }
}
