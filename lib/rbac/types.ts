/**
 * Role-Based Access Control (RBAC) Types
 * 
 * Defines roles, permissions, and access control structures
 */

/**
 * Available user roles in the system
 * - admin: Full access to all features and settings
 * - manager: Access to team management and reports
 * - user: Standard user access
 * - viewer: Read-only access
 */
export type Role = "admin" | "manager" | "user" | "viewer"

/**
 * Permission types for different actions
 */
export type Permission = 
  | "read:dashboard"
  | "write:dashboard"
  | "delete:dashboard"
  | "read:reports"
  | "write:reports"
  | "delete:reports"
  | "read:users"
  | "write:users"
  | "delete:users"
  | "read:settings"
  | "write:settings"
  | "manage:roles"
  | "read:analytics"
  | "export:data"

/**
 * Role configuration with associated permissions
 */
export interface RoleConfig {
  label: string
  description: string
  permissions: Permission[]
  color: string
}

/**
 * Role hierarchy - defines which roles can manage other roles
 */
export const ROLE_HIERARCHY: Record<Role, number> = {
  viewer: 0,
  user: 1,
  manager: 2,
  admin: 3,
}

/**
 * Role definitions with permissions
 */
export const ROLES: Record<Role, RoleConfig> = {
  admin: {
    label: "Administrator",
    description: "Full access to all features and settings",
    permissions: [
      "read:dashboard",
      "write:dashboard",
      "delete:dashboard",
      "read:reports",
      "write:reports",
      "delete:reports",
      "read:users",
      "write:users",
      "delete:users",
      "read:settings",
      "write:settings",
      "manage:roles",
      "read:analytics",
      "export:data",
    ],
    color: "bg-red-500",
  },
  manager: {
    label: "Manager",
    description: "Access to team management and reports",
    permissions: [
      "read:dashboard",
      "write:dashboard",
      "read:reports",
      "write:reports",
      "read:users",
      "write:users",
      "read:analytics",
      "export:data",
    ],
    color: "bg-blue-500",
  },
  user: {
    label: "User",
    description: "Standard user access",
    permissions: [
      "read:dashboard",
      "write:dashboard",
      "read:reports",
      "export:data",
    ],
    color: "bg-green-500",
  },
  viewer: {
    label: "Viewer",
    description: "Read-only access",
    permissions: [
      "read:dashboard",
      "read:reports",
    ],
    color: "bg-gray-500",
  },
}

/**
 * Route access configuration
 * Maps routes to required permissions
 */
export const ROUTE_PERMISSIONS: Record<string, Permission[]> = {
  "/dashboard": ["read:dashboard"],
  "/dashboard/analytics": ["read:analytics"],
  "/dashboard/reports": ["read:reports"],
  "/dashboard/users": ["read:users"],
  "/dashboard/settings": ["read:settings"],
  "/dashboard/roles": ["manage:roles"],
}
