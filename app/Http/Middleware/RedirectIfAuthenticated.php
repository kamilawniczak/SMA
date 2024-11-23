<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class RedirectIfAuthenticated
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next, string ...$guards): Response
    {
        $user = $this->getAuthenticatedUser($guards);

        if ($this->shouldRedirectAdmin($user)) {
            return $this->redirectToDashboard();
        }

        return $next($request);
    }

    private function getAuthenticatedUser(array $guards): ?Authenticatable
    {
        $guards = $guards ?: [null];

        foreach ($guards as $guard) {
            $user = Auth::guard($guard)->user();
            if ($user) {
                return $user;
            }
        }

        return null;
    }

    private function shouldRedirectAdmin(?User $user): bool
    {
        return $user && $user?->isAdmin();
    }

    private function redirectToDashboard(): RedirectResponse
    {
        return to_route('dashboard.index');
    }
}
