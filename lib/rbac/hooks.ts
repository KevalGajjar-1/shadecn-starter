"use client"

import React from "react"
import { useMemo } from "react"
import { useAppSelector } from "@/lib/redux/hooks"
import { Role, Permission } from "./types"
import {
  hasPermission,
  hasAnyPermission,
  hasAllPermissions,
  canAccessRoute,
  canManageRole,
  isRoleEqualOrHigher,
} from "./utils"

/**
 * Hook to check if the current user has a specific permission
 */
export function useHasPermission(permission: Permission): boolean {
  const userRole = useAppSelector((state) => state.auth.user?.role)

  if (!userRole) return false

  return hasPermission(userRole, permission)
}

/**
 * Hook to check if the current user has any of the specified permissions
 */
export function useHasAnyPermission(permissions: Permission[]): boolean {
  const userRole = useAppSelector((state) => state.auth.user?.role)

  if (!userRole) return false

  return hasAnyPermission(userRole, permissions)
}

/**
 * Hook to check if the current user has all of the specified permissions
 */
export function useHasAllPermissions(permissions: Permission[]): boolean {
  const userRole = useAppSelector((state) => state.auth.user?.role)

  if (!userRole) return false

  return hasAllPermissions(userRole, permissions)
}

/**
 * Hook to check if the current user can access a specific route
 */
export function useCanAccessRoute(route: string): boolean {
  const userRole = useAppSelector((state) => state.auth.user?.role)

  if (!userRole) return false

  return canAccessRoute(userRole, route)
}

/**
 * Hook to check if the current user can manage a specific role
 */
export function useCanManageRole(targetRole: Role): boolean {
  const userRole = useAppSelector((state) => state.auth.user?.role)

  if (!userRole) return false

  return canManageRole(userRole, targetRole)
}

/**
 * Hook to check if the current user's role is equal or higher than another role
 */
export function useIsRoleEqualOrHigher(comparedTo: Role): boolean {
  const userRole = useAppSelector((state) => state.auth.user?.role)

  if (!userRole) return false

  return isRoleEqualOrHigher(userRole, comparedTo)
}

/**
 * Hook to get the current user's role
 */
export function useUserRole(): Role | null {
  return useAppSelector((state) => state.auth.user?.role ?? null)
}

/**
 * Hook to get the current user's role configuration
 */
export function useRoleConfig() {
  const userRole = useAppSelector((state) => state.auth.user?.role)

  return useMemo(() => {
    if (!userRole) return null
    return {
      role: userRole,
      config: null,
    }
  }, [ userRole ])
}

/**
 * Component to conditionally render based on permissions
 */
export interface PermissionGuardProps {
  permission: Permission
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function PermissionGuard({
  permission,
  children,
  fallback = null,
}: PermissionGuardProps) {
  const hasPerm = useHasPermission(permission)
  return hasPerm ? children : fallback
}

/**
 * Component to conditionally render based on multiple permissions (ANY)
 */
export interface AnyPermissionGuardProps {
  permissions: Permission[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function AnyPermissionGuard({
  permissions,
  children,
  fallback = null,
}: AnyPermissionGuardProps) {
  const hasPerm = useHasAnyPermission(permissions)
  return hasPerm ? children : fallback
}

/**
 * Component to conditionally render based on multiple permissions (ALL)
 */
export interface AllPermissionGuardProps {
  permissions: Permission[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function AllPermissionGuard({
  permissions,
  children,
  fallback = null,
}: AllPermissionGuardProps) {
  const hasPerm = useHasAllPermissions(permissions)
  return hasPerm ? children : fallback
}

/**
 * Component to conditionally render based on role
 */
export interface RoleGuardProps {
  roles: Role[]
  children: React.ReactNode
  fallback?: React.ReactNode
}

export function RoleGuard({
  roles,
  children,
  fallback = null,
}: RoleGuardProps) {
  const userRole = useUserRole()

  if (!userRole) return fallback

  return roles.includes(userRole) ? children : fallback
}
