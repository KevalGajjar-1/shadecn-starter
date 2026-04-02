/**
 * Example: Using RBAC in Components
 * 
 * This file demonstrates different ways to use RBAC in your components.
 * Copy patterns from this file to implement role-based UI in your app.
 */

"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  PermissionGuard,
  AnyPermissionGuard,
  AllPermissionGuard,
  RoleGuard,
  useHasPermission,
  useCanAccessRoute,
  useUserRole,
} from "@/lib/rbac/hooks"
import type { Role, Permission } from "@/lib/rbac/types"

/**
 * Example 1: Using the PermissionGuard component
 * Shows content only if user has specific permission
 */
export function DeleteButtonExample() {
  return (
    <PermissionGuard permission="delete:dashboard" fallback={null}>
      <Button variant="destructive">Delete Dashboard</Button>
    </PermissionGuard>
  )
}

/**
 * Example 2: Using hooks for conditional logic
 * More control over conditional rendering
 */
export function AdminPanelExample() {
  const hasManageRoles = useHasPermission("manage:roles" as Permission)
  const canAccessSettings = useCanAccessRoute("/dashboard/settings")

  if (!hasManageRoles && !canAccessSettings) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Admin Panel</CardTitle>
        <CardDescription>Administrative functions</CardDescription>
      </CardHeader>
      <CardContent className="flex gap-2">
        {hasManageRoles && (
          <Button variant="outline">Manage Roles</Button>
        )}
        {canAccessSettings && (
          <Button variant="outline">Settings</Button>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Example 3: Using RoleGuard for role-specific content
 */
export function AdminDashboardExample() {
  return (
    <RoleGuard roles={["admin", "manager"] as Role[]}>
      <Card className="border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950">
        <CardHeader>
          <CardTitle>Management Dashboard</CardTitle>
          <CardDescription>
            Exclusive view for managers and administrators
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p>Management-specific content goes here...</p>
        </CardContent>
      </Card>
    </RoleGuard>
  )
}

/**
 * Example 4: Using AnyPermissionGuard
 * Shows content if user has ANY of the specified permissions
 */
export function ReportsSectionExample() {
  return (
    <AnyPermissionGuard permissions={["read:reports", "write:reports"] as Permission[]}>
      <Card>
        <CardHeader>
          <CardTitle>Reports</CardTitle>
          <CardDescription>View and manage reports</CardDescription>
        </CardHeader>
        <CardContent>
          <Button>View Reports</Button>
        </CardContent>
      </Card>
    </AnyPermissionGuard>
  )
}

/**
 * Example 5: Using AllPermissionGuard
 * Shows content only if user has ALL specified permissions
 */
export function UserManagementExample() {
  return (
    <AllPermissionGuard permissions={["read:users", "write:users", "delete:users"] as Permission[]}>
      <Card>
        <CardHeader>
          <CardTitle>User Management</CardTitle>
          <CardDescription>Full user management access</CardDescription>
        </CardHeader>
        <CardContent>
          <Button>Add User</Button>
          <Button variant="outline" className="ml-2">Edit Users</Button>
          <Button variant="destructive" className="ml-2">Delete Users</Button>
        </CardContent>
      </Card>
    </AllPermissionGuard>
  )
}

/**
 * Example 6: Displaying user role information
 */
export function UserRoleDisplayExample() {
  const userRole = useUserRole()

  if (!userRole) {
    return null
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Your Role</CardTitle>
        <CardDescription>Current user role information</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-lg font-semibold capitalize">{userRole}</p>
      </CardContent>
    </Card>
  )
}

/**
 * Example 7: Combined approach - hooks + guards
 */
export function CombinedRBACExample() {
  const userRole = useUserRole()
  const canExport = useHasPermission("export:data" as Permission)

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dashboard Controls</CardTitle>
        <CardDescription>
          {userRole ? `Access level: ${userRole}` : "Loading..."}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {/* Always visible for authenticated users */}
        <Button variant="outline">View Dashboard</Button>

        {/* Only visible if user can export data */}
        {canExport && <Button variant="outline">Export Data</Button>}

        {/* Only visible for admins */}
        <RoleGuard roles={["admin"] as Role[]}>
          <Button variant="destructive">Admin Actions</Button>
        </RoleGuard>
      </CardContent>
    </Card>
  )
}

/**
 * Example 8: Navigation menu with RBAC
 */
export function NavigationMenuExample() {
  return (
    <nav className="flex gap-4">
      <a href="/dashboard">Dashboard</a>
      
      <PermissionGuard permission="read:analytics" fallback={null}>
        <a href="/dashboard/analytics">Analytics</a>
      </PermissionGuard>

      <PermissionGuard permission="read:users" fallback={null}>
        <a href="/dashboard/users">Users</a>
      </PermissionGuard>

      <PermissionGuard permission="manage:roles" fallback={null}>
        <a href="/dashboard/roles">Role Management</a>
      </PermissionGuard>

      <PermissionGuard permission="read:settings" fallback={null}>
        <a href="/dashboard/settings">Settings</a>
      </PermissionGuard>
    </nav>
  )
}
