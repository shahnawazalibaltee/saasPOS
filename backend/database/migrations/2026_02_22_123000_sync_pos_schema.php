<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            if (!Schema::hasColumn('sales', 'idempotency_key')) {
                $table->string('idempotency_key')->nullable()->unique()->after('invoice_no');
            }
        });

        Schema::table('sale_payments', function (Blueprint $table) {
            if (!Schema::hasColumn('sale_payments', 'tenant_id')) {
                $table->foreignId('tenant_id')->nullable()->constrained()->onDelete('cascade')->after('id');
            }
        });
    }

    public function down(): void
    {
        Schema::table('sale_payments', function (Blueprint $table) {
            $table->dropColumn('tenant_id');
        });

        Schema::table('sales', function (Blueprint $table) {
            $table->dropColumn('idempotency_key');
        });
    }
};
