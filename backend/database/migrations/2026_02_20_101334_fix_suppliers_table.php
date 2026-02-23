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
        Schema::table('suppliers', function (Blueprint $table) {
            if (!Schema::hasColumn('suppliers', 'contact_person')) {
                $table->string('contact_person')->nullable()->after('name');
            }
            if (!Schema::hasColumn('suppliers', 'tax_number')) {
                if (Schema::hasColumn('suppliers', 'tax_no')) {
                    $table->renameColumn('tax_no', 'tax_number');
                } else {
                    $table->string('tax_number')->nullable()->after('address');
                }
            }
            if (!Schema::hasColumn('suppliers', 'opening_balance')) {
                $table->decimal('opening_balance', 12, 2)->default(0)->after('tax_number');
            }
            if (!Schema::hasColumn('suppliers', 'current_balance')) {
                if (Schema::hasColumn('suppliers', 'balance')) {
                    $table->renameColumn('balance', 'current_balance');
                } else {
                    $table->decimal('current_balance', 12, 2)->default(0)->after('opening_balance');
                }
            }
            if (!Schema::hasColumn('suppliers', 'status')) {
                $table->boolean('status')->default(true)->after('current_balance');
            }
            if (!Schema::hasColumn('suppliers', 'deleted_at')) {
                $table->softDeletes();
            }
        });
    }

    public function down(): void
    {
        Schema::table('suppliers', function (Blueprint $table) {
            $table->dropSoftDeletes();
            // Drop other columns if needed, but rename back is complex in SQLite
        });
    }
};
