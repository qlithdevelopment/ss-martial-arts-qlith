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
        Schema::create('affiliation_applications', function (Blueprint $table) {
            $table->id();
            $table->string('academy_name');
            $table->string('name');
            $table->text('permanent_address');
            $table->string('pin_code', 10);
            $table->string('district_name');
            $table->string('contact_no', 20);
            $table->string('sex');
            $table->date('date_of_birth');
            $table->string('nationality');
            $table->text('martial_arts_experience')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('affiliation_applications');
    }
};
