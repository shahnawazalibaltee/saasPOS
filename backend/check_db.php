<?php
// Quick script to show users and tenants
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Http\Kernel::class);
$app->boot();

$users = DB::table('users')->select('id','name','email','role','tenant_id')->get();
foreach ($users as $u) {
    echo $u->id . ' | ' . $u->role . ' | ' . $u->email . ' | tenant:' . $u->tenant_id . PHP_EOL;
}

$tenants = DB::table('tenants')->select('id','name')->get();
echo "\nTenants:\n";
foreach ($tenants as $t) {
    echo $t->id . ' | ' . $t->name . PHP_EOL;
}

$registers = DB::table('registers')->select('id','name')->get();
echo "\nRegisters:\n";
foreach ($registers as $r) {
    echo $r->id . ' | ' . $r->name . PHP_EOL;
}
