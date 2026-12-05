<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\PersonalAccessToken;
use Symfony\Component\HttpFoundation\Response;

class EnsureUserHasRole
{
    /**
     * Enforce user role and Sanctum token ability scope.
     *
     * @param  string  ...$roles
     */
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        if (! $user || ! in_array($user->role, $roles, true)) {
            return response()->json([
                'message' => 'Forbidden. You do not have the required role to perform this action.',
            ], Response::HTTP_FORBIDDEN);
        }

        $token = $user->currentAccessToken();
        if ($token instanceof PersonalAccessToken && ! $token->can("role:{$user->role}")) {
            return response()->json([
                'message' => 'Forbidden. Token scope does not match your role.',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
