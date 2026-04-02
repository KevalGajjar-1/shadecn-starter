/**
 * RBAC Utility Functions
 * 
 * Helper functions for role-based access control
 */

import { Role, Permission, ROLE_HIERARCHY, ROLES, ROUTE_PERMISSIONS } from "./types"

/**
 * Check if a role has a specific permission
 */
export function hasPermission(role: Role, permission: Permission): boolean {
  const roleConfig = ROLES[role]
  return roleConfig?.permissions.includes(permission) ?? false
}

/**
 * Check if a role has any of the specified permissions
 */
export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some((permission) => hasPermission(role, permission))
}

/**
 * Check if a role has all of the specified permissions
 */
export function hasAllPermissions(role: Role, permissions: Permission[]): boolean {
  return permissions.every((permission) => hasPermission(role, permission))
}

/**
 * Check if a role can access a specific route
 */
export function canAccessRoute(role: Role, route: string): boolean {
  const requiredPermissions = ROUTE_PERMISSIONS[route]
  
  if (!requiredPermissions) {
    return true // No specific permissions required for this route
  }
  
  return hasAnyPermission(role, requiredPermissions)
}

/**
 * Check if one role can manage another role
 * Based on role hierarchy
 */
export function canManageRole(managerRole: Role, targetRole: Role): boolean {
  return ROLE_HIERARCHY[managerRole] > ROLE_HIERARCHY[targetRole]
}

/**
 * Check if a role is equal or higher in hierarchy
 */
export function isRoleEqualOrHigher(role: Role, comparedTo: Role): boolean {
  return ROLE_HIERARCHY[role] >= ROLE_HIERARCHY[comparedTo]
}

/**
 * Get all roles that have a specific permission
 */
export function getRolesWithPermission(permission: Permission): Role[] {
  return (Object.keys(ROLES) as Role[]).filter((role) =>
    hasPermission(role, permission)
  )
}

/**
 * Get the highest role from a list of roles
 */
export function getHighestRole(roles: Role[]): Role | null {
  if (roles.length === 0) return null
  
  return roles.reduce((highest, current) =>
    ROLE_HIERARCHY[current] > ROLE_HIERARCHY[highest] ? current : highest
  )
}

/**
 * Validate if a role string is a valid Role type
 */
export function isValidRole(role: string): role is Role {
  return Object.keys(ROLES).includes(role)
}

/**
 * Get default role for new users
 */
export function getDefaultRole(): Role {
  return "user"
}
