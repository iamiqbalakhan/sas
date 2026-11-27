<?php

namespace App\Support;

use Illuminate\Http\JsonResponse;
use Illuminate\Pagination\LengthAwarePaginator;

/**
 * Same JSON envelope the old Next.js API used, so the website needs no changes:
 *   { success: true,  message, data, meta? }
 *   { success: false, message, errors: [] }
 */
class ApiResponse
{
    public static function ok(mixed $data, ?array $meta = null, string $message = 'Operation successful', int $status = 200): JsonResponse
    {
        $payload = ['success' => true, 'message' => $message, 'data' => $data];
        if ($meta !== null) {
            $payload['meta'] = $meta;
        }

        return response()->json($payload, $status);
    }

    public static function fail(string $message, int $status = 400, array $errors = []): JsonResponse
    {
        return response()->json(['success' => false, 'message' => $message, 'errors' => $errors], $status);
    }

    public static function meta(LengthAwarePaginator $p): array
    {
        return [
            'page' => $p->currentPage(),
            'limit' => $p->perPage(),
            'total' => $p->total(),
            'totalPages' => (int) ceil($p->total() / max(1, $p->perPage())),
        ];
    }
}
