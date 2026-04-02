"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Role, ROLES, Permission } from "@/lib/rbac/types"
import { RoleBadge } from "@/components/role-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { toast } from "sonner"
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ShieldCheckIcon,
  UsersIcon,
} from "lucide-react"

interface CustomRole {
  id: string
  name: string
  label: string
  description: string
  permissions: Permission[]
  color: string
  createdAt: string
}

interface RoleWithMeta extends CustomRole {
  isBuiltIn: boolean
  userCount: number
}

export function RoleManagementClient({ userRole }: { userRole: Role }) {
  const router = useRouter()
  const [ customRoles, setCustomRoles ] = useState<CustomRole[]>([])

  useEffect(() => {
    const storedRoles = localStorage.getItem("customRoles")
    if (storedRoles) {
      setCustomRoles(JSON.parse(storedRoles))
    }
  }, [])

  const allRoles: RoleWithMeta[] = [
    ...Object.entries(ROLES).map(([ key, value ]) => ({
      id: key,
      name: key,
      ...value,
      isBuiltIn: true,
      userCount: key === "admin" ? 3 : key === "manager" ? 5 : key === "user" ? 25 : 10,
      createdAt: "",
    })),
    ...customRoles.map((role) => ({
      ...role,
      isBuiltIn: false,
      userCount: Math.floor(Math.random() * 20),
    })),
  ]

  const canManageRoles = userRole === "admin"

  function handleCreate() {
    router.push("/dashboard/roles/new?mode=create")
  }

  function handleEdit(roleId: string) {
    router.push(`/dashboard/roles/new?mode=edit&roleId=${roleId}`)
  }

  function handleDeleteRole(roleId: string) {
    if (!canManageRoles) {
      toast.error("You don't have permission to delete roles")
      return
    }
    const updatedRoles = customRoles.filter((r) => r.id !== roleId)
    setCustomRoles(updatedRoles)
    localStorage.setItem("customRoles", JSON.stringify(updatedRoles))
    toast.success("Role deleted successfully")
  }

  const PERMISSION_GROUPS = {
    Dashboard: [ "read:dashboard", "write:dashboard", "delete:dashboard" ] as Permission[],
    Reports: [ "read:reports", "write:reports", "delete:reports" ] as Permission[],
    Users: [ "read:users", "write:users", "delete:users" ] as Permission[],
    Settings: [ "read:settings", "write:settings" ] as Permission[],
    Advanced: [ "manage:roles", "read:analytics", "export:data" ] as Permission[],
  }

  return (
    <div className="px-4 lg:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Role Management</h1>
          <p className="text-muted-foreground">
            Manage roles and permissions for your organization
          </p>
        </div>
        { canManageRoles && (
          <Button onClick={ handleCreate }>
            <PlusIcon className="mr-2 h-4 w-4" />
            Add Custom Role
          </Button>
        ) }
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheckIcon className="h-5 w-5" />
            Roles Overview
          </CardTitle>
          <CardDescription>
            { allRoles.length } roles configured • { customRoles.length } custom roles
          </CardDescription>
        </CardHeader>
        <CardContent className='p-0'>
          <Table className="p-0">
            <TableHeader>
              <TableRow>
                <TableHead>Role</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Permissions</TableHead>
                <TableHead>Users</TableHead>
                <TableHead>Type</TableHead>
                { canManageRoles && <TableHead className="text-right">Actions</TableHead> }
              </TableRow>
            </TableHeader>
            <TableBody>
              { allRoles.map((role) => {
                const resources = Array.from(new Set(role.permissions.map(p => p.split(":")[1])))
                return (
                <TableRow key={ role.id }>
                  <TableCell>
                    <RoleBadge role={ role.name as Role } showLabel size="md" />
                  </TableCell>
                  <TableCell className="max-w-[200px]">
                    <p className="truncate text-sm">{ role.description }</p>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      { resources.slice(0, 3).map((resource) => (
                        <Badge key={ resource } variant="secondary" className="text-[10px] capitalize font-medium">
                          { resource }
                        </Badge>
                      )) }
                      { resources.length > 3 && (
                        <TooltipProvider delayDuration={0}>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge variant="outline" className="text-[10px] font-medium cursor-default">
                                +{ resources.length - 3 }
                              </Badge>
                            </TooltipTrigger>
                            <TooltipContent side="top">
                              <p className="text-xs">
                                { resources.slice(3).map(r => r.charAt(0).toUpperCase() + r.slice(1)).join(', ') }
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      ) }
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <UsersIcon className="h-4 w-4 text-muted-foreground" />
                      <span>{ role.userCount }</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    { role.isBuiltIn ? (
                      <Badge variant="outline">Built-in</Badge>
                    ) : (
                      <Badge>Custom</Badge>
                    ) }
                  </TableCell>
                  { canManageRoles && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        { !role.isBuiltIn && (
                          <>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={ () => handleEdit(role.id) }
                            >
                              <PencilIcon className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={ () => handleDeleteRole(role.id) }
                            >
                              <TrashIcon className="h-4 w-4 text-destructive" />
                            </Button>
                          </>
                        ) }
                      </div>
                    </TableCell>
                  ) }
                </TableRow>
              )}) }
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        { Object.entries(PERMISSION_GROUPS).map(([ group, permissions ]) => (
          <Card key={ group }>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">{ group }</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                { permissions.map((permission) => (
                  <div
                    key={ permission }
                    className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground capitalize font-medium">
                      { permission.split(":")[ 0 ] }
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      { getRolesWithPermissionCount(permission, allRoles) } roles
                    </Badge>
                  </div>
                )) }
              </div>
            </CardContent>
          </Card>
        )) }
      </div>
    </div>
  )
}

function getRolesWithPermissionCount(permission: Permission, roles: RoleWithMeta[]) {
  return roles.filter((role) => role.permissions.includes(permission)).length
}
