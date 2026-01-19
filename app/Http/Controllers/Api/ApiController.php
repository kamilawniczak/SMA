<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

abstract class ApiController extends Controller
{
    protected function sendSuccess(mixed $data, ?string $message = null, int $statusCode = Response::HTTP_OK): JsonResponse
    {
        $response = [
            'success' => true,
            'data' => $data,
        ];

        if ($message) {
            $response['message'] = $message;
        }

        return response()->json($response, $statusCode);
    }

    protected function sendError(string $message, int $statusCode = Response::HTTP_BAD_REQUEST, array $errors = [], ?Throwable $exception = null): JsonResponse
    {
        $response = [
            'success' => false,
            'message' => $message,
        ];

        if (! empty($errors)) {
            $response['errors'] = $errors;
        }

        if (config('app.debug')) {
            $debug = [];

            if ($exception) {
                $debug['exception'] = $exception->getMessage();
                $debug['trace'] = collect(explode("\n", $exception->getTraceAsString()))
                    ->take(10)
                    ->values()
                    ->all();
            } elseif (isset($errors['trace'])) {
                $debug['trace'] = $errors['trace'];
            }

            if (! empty($debug)) {
                $response['debug'] = $debug;
            }
        }

        Log::error($message, [
            'status' => $statusCode,
            'errors' => $errors,
            'exception' => $exception?->getMessage(),
        ]);

        return response()->json($response, $statusCode);
    }

    protected function sendNoContent(): JsonResponse
    {
        return response()->json(null, Response::HTTP_NO_CONTENT);
    }
}
