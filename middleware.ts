import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { jwtVerify } from "jose"
import { canAccessRoute, hasAnyPermission } from "@/lib/rbac/utils"
import type { Role, Permission } from "@/lib/rbac/types"

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-secret-key-change-in-production"
)
const COOKIE_NAME = "auth-token"

const authRoutes = [ "/login", "/signup" ]

// Route protection configuration
interface RouteConfig {
  path: string
  requiredPermissions?: Permission[]
  requiredRoles?: Role[]
  redirectTo?: string
}

const ROUTE_CONFIGS: RouteConfig[] = [
  {
    path: "/dashboard",
    requiredPermissions: [ "read:dashboard" ],
    redirectTo: "/unauthorized",
  },
  {
    path: "/dashboard/users",
    requiredPermissions: [ "read:users" ],
    redirectTo: "/unauthorized",
  },
  {
    path: "/dashboard/settings",
    requiredPermissions: [ "read:settings" ],
    redirectTo: "/unauthorized",
  },
  {
    path: "/dashboard/roles",
    requiredPermissions: [ "manage:roles" ],
    redirectTo: "/unauthorized",
  },
  {
    path: "/dashboard/analytics",
    requiredPermissions: [ "read:analytics" ],
    redirectTo: "/unauthorized",
  },
]

interface JWTPayload {
  id: string
  email: string
  name: string
  role: Role
  iat: number
  exp: number
}

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(COOKIE_NAME)?.value
  const { pathname } = request.nextUrl

  const isAuthRoute = authRoutes.includes(pathname)

  // Check if route has specific configuration
  const routeConfig = ROUTE_CONFIGS.find((config) =>
    pathname === config.path || pathname.startsWith(`${config.path}/`)
  )

  // If no token and trying to access protected route
  if (!token && routeConfig) {
    const loginUrl = new URL("/login", request.url)
    loginUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (token) {
    try {
      const { payload } = await jwtVerify<JWTPayload>(token, JWT_SECRET)
      const userRole = payload.role

      // If trying to access auth routes while authenticated
      if (isAuthRoute) {
        return NextResponse.redirect(new URL("/dashboard", request.url))
      }

      // Check route-specific permissions
      if (routeConfig) {
        // Check if specific roles are required
        if (routeConfig.requiredRoles && !routeConfig.requiredRoles.includes(userRole)) {
          const redirectUrl = new URL(routeConfig.redirectTo || "/unauthorized", request.url)
          return NextResponse.redirect(redirectUrl)
        }

        // Check if specific permissions are required
        if (routeConfig.requiredPermissions && routeConfig.requiredPermissions.length > 0) {
          const hasAccess = hasAnyPermission(userRole, routeConfig.requiredPermissions)
          if (!hasAccess) {
            const redirectUrl = new URL(routeConfig.redirectTo || "/unauthorized", request.url)
            return NextResponse.redirect(redirectUrl)
          }
        }
      }
    } catch {
      const response = NextResponse.redirect(new URL("/login", request.url))
      response.cookies.delete(COOKIE_NAME)
      return response
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [ "/login", "/signup", "/dashboard/:path*", "/unauthorized" ],
}
