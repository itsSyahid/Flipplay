<?php
Route::get('/', function () {
    return response()->json(['message' => 'FlipPlay API aktif']);
});