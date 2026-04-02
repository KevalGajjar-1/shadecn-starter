"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Permission, ROLES } from "@/lib/rbac/types"
import { RoleBadge } from "@/components/role-badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import { ArrowLeftIcon, ShieldCheckIcon } from "lucide-react"
import Link from "next/link"

const ALL_PERMISSIONS: Permission[] = [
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
]

const PERMISSION_GROUPS = {
  Dashboard: ["read:dashboard", "write:dashboard", "delete:dashboard"] as Permission[],
  Reports: ["read:reports", "write:reports", "delete:reports"] as Permission[],
  Users: ["read:users", "write:users", "delete:users"] as Permission[],
  Settings: ["read:settings", "write:settings"] as Permission[],
  Advanced: ["manage:roles", "read:analytics", "export:data"] as Permission[],
}

interface CustomRole {
  id: string
  name: string
  label: string
  description: string
  permissions: Permission[]
  color: string
  createdAt: string
}

export function RoleFormClient({
  mode,
  roleId,
}: {
  mode: "create" | "edit"
  roleId?: string
}) {
  const router = useRouter()
  const [customRoles, setCustomRoles] = useState<CustomRole[]>([])
  const [selectedPermissions, setSelectedPermissions] = useState<Permission[]>([])
  const [roleForm, setRoleForm] = useState({
    name: "",
    label: "",
    description: "",
    color: "bg-purple-500",
  })

  // Load existing role data if editing
  useEffect(() => {
    if (mode === "edit" && roleId) {
      const storedRoles = localStorage.getItem("customRoles")
      if (storedRoles) {
        const roles: CustomRole[] = JSON.parse(storedRoles)
        const role = roles.find((r) => r.id === roleId)
        if (role) {
          setRoleForm({
            name: role.name,
            label: role.label,
            description: role.description,
            color: role.color,
          })
          setSelectedPermissions(role.permissions)
        } else {
          toast.error("Role not found")
          router.push("/dashboard/roles")
        }
      }
    }
  }, [mode, roleId, router])

  // Load custom roles from localStorage
  useEffect(() => {
    const storedRoles = localStorage.getItem("customRoles")
    if (storedRoles) {
      setCustomRoles(JSON.parse(storedRoles))
    }
  }, [])

  function togglePermission(permission: Permission) {
    setSelectedPermissions((prev) =>
      prev.includes(permission)
        ? prev.filter((p) => p !== permission)
        : [...prev, permission]
    )
  }

  function selectAllPermissions() {
    setSelectedPermissions(ALL_PERMISSIONS)
  }

  function clearAllPermissions() {
    setSelectedPermissions([])
  }

  function handleSubmit() {
    if (!roleForm.name || !roleForm.label) {
      toast.error("Please fill in all required fields")
      return
    }

    if (mode === "edit" && roleId) {
      // Update existing role
      const updatedRoles = customRoles.map((r) =>
        r.id === roleId
          ? {
              ...r,
              ...roleForm,
              permissions: selectedPermissions,
            }
          : r
      )
      localStorage.setItem("customRoles", JSON.stringify(updatedRoles))
      toast.success("Role updated successfully")
    } else {
      // Create new role
      const newRole: CustomRole = {
        id: Date.now().toString(),
        ...roleForm,
        permissions: selectedPermissions,
        createdAt: new Date().toISOString(),
      }
      const updatedRoles = [...customRoles, newRole]
      localStorage.setItem("customRoles", JSON.stringify(updatedRoles))
      toast.success("Role created successfully")
    }

    router.push("/dashboard/roles")
  }

  return (
    <div className="px-4 lg:px-6">
      <div className="mb-6 flex items-center gap-4">
        <Link href="/dashboard/roles">
          <Button variant="ghost" size="icon">
            <ArrowLeftIcon className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">
            {mode === "edit" ? "Edit Custom Role" : "Create Custom Role"}
          </h1>
          <p className="text-muted-foreground">
            {mode === "edit"
              ? "Update the role details and permissions"
              : "Define a new role with custom permissions"}
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheckIcon className="h-5 w-5" />
              Role Details
            </CardTitle>
            <CardDescription>
              Enter the basic information for this role
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Role Name</Label>
              <Input
                id="name"
                placeholder="e.g., moderator"
                value={roleForm.name}
                onChange={(e) =>
                  setRoleForm({ ...roleForm, name: e.target.value })
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="label">Display Label</Label>
              <Input
                id="label"
                placeholder="e.g., Moderator"
                value={roleForm.label}
                onChange={(e) =>
                  setRoleForm({ ...roleForm, label: e.target.value })
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                placeholder="e.g., Can moderate content and manage users"
                value={roleForm.description}
                onChange={(e) =>
                  setRoleForm({ ...roleForm, description: e.target.value })
                }
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="color">Badge Color</Label>
              <Select
                value={roleForm.color}
                onValueChange={(value) =>
                  setRoleForm({ ...roleForm, color: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bg-purple-500">Purple</SelectItem>
                  <SelectItem value="bg-pink-500">Pink</SelectItem>
                  <SelectItem value="bg-indigo-500">Indigo</SelectItem>
                  <SelectItem value="bg-yellow-500">Yellow</SelectItem>
                  <SelectItem value="bg-teal-500">Teal</SelectItem>
                  <SelectItem value="bg-orange-500">Orange</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Permissions</CardTitle>
            <CardDescription>
              Select the permissions this role will have
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={selectAllPermissions}
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={clearAllPermissions}
              >
                Clear All
              </Button>
            </div>

            <Separator />

            <div className="grid gap-4">
              {Object.entries(PERMISSION_GROUPS).map(([group, permissions]) => (
                <div key={group} className="space-y-2">
                  <Label className="text-sm font-medium">{group}</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {permissions.map((permission) => (
                      <div
                        key={permission}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={permission}
                          checked={selectedPermissions.includes(permission)}
                          onCheckedChange={() => togglePermission(permission)}
                        />
                        <label
                          htmlFor={permission}
                          className="text-sm font-medium capitalize leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {permission.split(":")[0]}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-3 pt-2 w-full">
              <p className="text-sm text-muted-foreground mb-3 flex items-center justify-between">
                <span>Selected: {selectedPermissions.length} of {ALL_PERMISSIONS.length} permissions</span>
              </p>
              {selectedPermissions.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2 w-full">
                  { Object.entries(
                    selectedPermissions.reduce((acc, curr) => {
                      const [ action, resource ] = curr.split(":")
                      if (!acc[ resource ]) acc[ resource ] = []
                      acc[ resource ].push(action)
                      return acc
                    }, {} as Record<string, string[]>)
                  ).map(([ resource, actions ]) => (
                    <div key={ resource } className="rounded-md border border-border/50 bg-muted/20 p-2.5">
                      <div className="mb-2 flex items-center justify-between">
                        <span className="text-xs font-semibold capitalize tracking-tight">{ resource }</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        { actions.map((action) => (
                          <div key={ action } className="flex items-center gap-1 rounded bg-green-500/10 px-1.5 py-0.5 border border-green-500/20">
                            <ShieldCheckIcon className="h-2 w-2 text-green-600 dark:text-green-500" />
                            <span className="text-[10px] font-medium uppercase tracking-wider text-green-700 dark:text-green-400">
                              { action }
                            </span>
                          </div>
                        )) }
                      </div>
                    </div>
                  )) }
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Link href="/dashboard/roles">
          <Button variant="outline">Cancel</Button>
        </Link>
        <Button onClick={handleSubmit}>
          {mode === "edit" ? "Update Role" : "Create Role"}
        </Button>
      </div>
    </div>
  )
}
