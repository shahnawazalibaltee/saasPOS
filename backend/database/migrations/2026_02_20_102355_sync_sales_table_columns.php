<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            if (!Schema::hasColumn('sales', 'deleted_at')) {
                $table->softDeletes();
            }
            if (!Schema::hasColumn('sales', 'sale_date')) {
                $table->dateTime('sale_date')->nullable()->after('invoice_no');
            }
            if (Schema::hasColumn('sales', 'cashier_id') && !Schema::hasColumn('sales', 'created_by')) {
                $table->renameColumn('cashier_id', 'created_by');
            }
            if (Schema::hasColumn('sales', 'total') && !Schema::hasColumn('sales', 'grand_total')) {
                $table->renameColumn('total', 'grand_total');
            }
        });
    }

    public function down(): void
    {
        Schema::table('sales', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });
    }
};
