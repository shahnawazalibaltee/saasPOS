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
        Schema::table('customers', function (Blueprint $table) {
            if (!Schema::hasColumn('customers', 'city')) {
                $table->string('city')->nullable()->after('address');
            }
            if (!Schema::hasColumn('customers', 'tax_number')) {
                if (Schema::hasColumn('customers', 'tax_no')) {
                    $table->renameColumn('tax_no', 'tax_number');
                } else {
                    $table->string('tax_number')->nullable()->after('city');
                }
            }
            if (!Schema::hasColumn('customers', 'status')) {
                $table->string('status')->default('active')->after('balance');
            }
            if (!Schema::hasColumn('customers', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    public function down(): void
    {
        Schema::table('customers', function (Blueprint $table) {
            $table->dropSoftDeletes();
        });
    }
};
