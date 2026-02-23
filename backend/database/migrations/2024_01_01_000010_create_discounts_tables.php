<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // MODULE 10 — DISCOUNTS & PROMOTIONS
        Schema::create('discounts', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->onDelete('cascade');
            $table->string('name');
            $table->string('code')->nullable()->unique(); // For promo codes
            $table->enum('type', ['percent', 'fixed', 'buy_x_get_y', 'buy_x_get_discount', 'free_shipping']);
            $table->decimal('value', 12, 2)->default(0);
            
            // Rules/Conditions
            $table->enum('applies_to', ['all', 'category', 'product']);
            $table->foreignId('category_id')->nullable()->constrained()->onDelete('cascade');
            $table->foreignId('product_id')->nullable()->constrained()->onDelete('cascade');
            
            $table->integer('min_qty')->default(0);
            $table->decimal('min_amount', 12, 2)->default(0);
            
            // Buy X Get Y / Discount Logic
            $table->integer('buy_qty')->nullable();
            $table->integer('get_qty')->nullable();
            
            // Validity
            $table->dateTime('start_date');
            $table->dateTime('end_date')->nullable();
            
            // Usage & Priority
            $table->integer('max_uses')->nullable();
            $table->integer('used_count')->default(0);
            $table->boolean('is_active')->default(true);
            $table->integer('priority')->default(0);
            $table->boolean('is_stackable')->default(false);
            
            $table->timestamps();
            
            $table->index('tenant_id');
            $table->index('code');
            $table->index(['start_date', 'end_date']);
        });

        Schema::create('discount_usage', function (Blueprint $table) {
            $table->id();
            $table->foreignId('tenant_id')->constrained()->onDelete('cascade');
            $table->foreignId('discount_id')->constrained()->onDelete('cascade');
            $table->foreignId('sale_id')->constrained()->onDelete('cascade');
            $table->foreignId('customer_id')->nullable()->constrained()->onDelete('cascade');
            $table->decimal('amount_saved', 12, 2);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('discount_usage');
        Schema::dropIfExists('discounts');
    }
};
