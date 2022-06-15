<?php

use App\Http\Controllers\ApiController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get("services", [ApiController::class, "getAllServices"]);

Route::middleware('auth:sanctum')->get('/user', function (Request $request) {
    return $request->user();
});
