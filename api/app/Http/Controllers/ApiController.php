<?php

namespace App\Http\Controllers;

use App\Models\Service;
use Illuminate\Http\Request;

class ApiController extends Controller
{
    public function getAllServices(Request $request) {
        $services = Service::query();
        if($request->has('services')) {
            $services->where('services', 'LIKE', '%'. $request->title .'%');
        }
        $sv = $services->paginate();
        if($sv->total() == 0) {
            return response()->json([
                "code" => 200,
                "info" => "error",
                "message" => "Nenhum serviço encontrado"
            ], 200);
        }else{
            return response($sv, 200);
        }
    }
}
