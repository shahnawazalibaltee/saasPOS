<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Http\Request;

// Named 'login' route required by Laravel's auth middleware.
// This is a pure API backend — return a JSON 401 instead of a login page.
Route::get('/login', function (Request $request) {
    return response()->json(['error' => 'Unauthenticated. Please log in via the API.'], 401);
})->name('login');

Route::get('/', function () {
    return response()->json(['message' => 'POS SaaS API is running.', 'version' => '1.0.0']);
});
