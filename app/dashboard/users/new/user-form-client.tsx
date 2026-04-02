"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Role, ROLES } from "@/lib/rbac/types"
import { RoleBadge } from "@/components/role-badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { toast } from "sonner"
import {
  ArrowLeftIcon,
  UserPlusIcon,
  ShieldCheckIcon,
  PencilIcon,
  CheckIcon,
  Loader2Icon,
  LockIcon,
} from "lucide-react"
import Link from "next/link"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface User {
  id: string
  name: string
  email: string
  role: Role
  status: "active" | "inactive" | "pending"
  lastActive: string
  createdAt: string
}

const MOCK_USERS: User[] = [
  {
    id: "1",
    name: "Admin User",
    email: "admin@example.com",
    role: "admin",
    status: "active",
    lastActive: "2 minutes ago",
    createdAt: "2024-01-15",
  },
  {
    id: "2",
    name: "Manager User",
    email: "manager@example.com",
    role: "manager",
    status: "active",
    lastActive: "1 hour ago",
    createdAt: "2024-02-20",
  },
]

const STATUS_CONFIG = {
  active: {
    label: "Active",
    dotClass: "bg-green-500",
  },
  inactive: {
    label: "Inactive",
    dotClass: "bg-muted-foreground",
  },
  pending: {
    label: "Pending",
    dotClass: "bg-yellow-500",
  },
} as const

export function UserFormClient({
  mode,
  userId,
  currentUserRole,
}: {
  mode: "create" | "edit"
  userId?: string
  currentUserRole: Role
}) {
  const router = useRouter()
  const [ isLoading, setIsLoading ] = useState(false)
  const [ isLoadingUser, setIsLoadingUser ] = useState(mode === "edit")
  const [ userForm, setUserForm ] = useState({
    name: "",
    email: "",
    role: "user" as Role,
    status: "active" as "active" | "inactive" | "pending",
  })
  const [ errors, setErrors ] = useState<{ name?: string; email?: string }>({})

  const canEditUsers =
    currentUserRole === "admin" || currentUserRole === "manager"
  const canManageRoles = currentUserRole === "admin"

  useEffect(() => {
    if (mode === "edit" && userId) {
      setIsLoadingUser(true)
      const storedUsers = localStorage.getItem("users")
      const allUsers = storedUsers
        ? [ ...MOCK_USERS, ...JSON.parse(storedUsers) ]
        : MOCK_USERS
      const user = allUsers.find((u) => u.id === userId)
      if (user) {
        setUserForm({
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        })
      } else {
        toast.error("User not found")
        router.push("/dashboard/users")
      }
      setIsLoadingUser(false)
    }
  }, [ mode, userId, router ])

  function validate() {
    const newErrors: { name?: string; email?: string } = {}
    if (!userForm.name.trim()) {
      newErrors.name = "Full name is required"
    }
    if (!userForm.email.trim()) {
      newErrors.email = "Email address is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userForm.email)) {
      newErrors.email = "Enter a valid email address"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  async function handleSubmit() {
    if (!canEditUsers) {
      toast.error("You don't have permission to edit users")
      return
    }
    if (!validate()) return

    setIsLoading(true)

    await new Promise((r) => setTimeout(r, 600))

    if (mode === "edit" && userId) {
      const storedUsers = localStorage.getItem("users")
      const customUsers: User[] = storedUsers ? JSON.parse(storedUsers) : []
      const updatedUsers = customUsers.map((u) =>
        u.id === userId ? { ...u, ...userForm } : u
      )
      localStorage.setItem("users", JSON.stringify(updatedUsers))
      toast.success("User updated successfully")
    } else {
      const newUser: User = {
        id: Date.now().toString(),
        ...userForm,
        lastActive: "Never",
        createdAt: new Date().toISOString().split("T")[ 0 ],
      }
      const storedUsers = localStorage.getItem("users")
      const customUsers: User[] = storedUsers ? JSON.parse(storedUsers) : []
      localStorage.setItem("users", JSON.stringify([ ...customUsers, newUser ]))
      toast.success("User created successfully")
    }

    setIsLoading(false)
    router.push("/dashboard/users")
  }

  if (isLoadingUser) {
    return (
      <div className="px-4 lg:px-6">
        <div className="flex h-64 items-center justify-center">
          <Loader2Icon className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    )
  }

  return (
    <div className="px-4 lg:px-6 pb-10">
      {/* Page Header */ }
      <div className="mb-8 flex items-center gap-3">
        <Link href="/dashboard/users">
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 shrink-0 rounded-full"
            aria-label="Go back to users"
          >
            <ArrowLeftIcon className="h-4 w-4" />
          </Button>
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight truncate">
              { mode === "edit" ? "Edit User" : "Add New User" }
            </h1>
            { mode === "edit" && (
              <Badge
                variant="secondary"
                className="text-xs font-normal shrink-0"
              >
                Editing
              </Badge>
            ) }
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            { mode === "edit"
              ? "Update user information and role assignment"
              : "Create a new user account and assign permissions" }
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3 items-start">
        {/* Main Form */ }
        <div className="lg:col-span-2 space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                  { mode === "edit" ? (
                    <PencilIcon className="h-4 w-4 text-primary" />
                  ) : (
                    <UserPlusIcon className="h-4 w-4 text-primary" />
                  ) }
                </div>
                <div>
                  <CardTitle className="text-base">User Information</CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    Basic identity details for this account
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Full Name */ }
                <div className="space-y-1.5">
                  <Label htmlFor="name" className="text-sm font-medium">
                    Full Name <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="name"
                    placeholder="John Doe"
                    value={ userForm.name }
                    onChange={ (e) => {
                      setUserForm({ ...userForm, name: e.target.value })
                      if (errors.name)
                        setErrors({ ...errors, name: undefined })
                    } }
                    disabled={ !canEditUsers }
                    className={ cn(
                      "h-9",
                      errors.name &&
                      "border-destructive focus-visible:ring-destructive"
                    ) }
                    aria-describedby={ errors.name ? "name-error" : undefined }
                  />
                  { errors.name && (
                    <p id="name-error" className="text-xs text-destructive">
                      { errors.name }
                    </p>
                  ) }
                </div>

                {/* Email */ }
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email Address <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={ userForm.email }
                    onChange={ (e) => {
                      setUserForm({ ...userForm, email: e.target.value })
                      if (errors.email)
                        setErrors({ ...errors, email: undefined })
                    } }
                    disabled={ !canEditUsers }
                    className={ cn(
                      "h-9",
                      errors.email &&
                      "border-destructive focus-visible:ring-destructive"
                    ) }
                    aria-describedby={ errors.email ? "email-error" : undefined }
                  />
                  { errors.email && (
                    <p id="email-error" className="text-xs text-destructive">
                      { errors.email }
                    </p>
                  ) }
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                {/* Role */ }
                <div className="space-y-1.5">
                  <Label htmlFor="role" className="text-sm font-medium">
                    Role
                  </Label>
                  <Select
                    value={ userForm.role }
                    onValueChange={ (value: Role) =>
                      setUserForm({ ...userForm, role: value })
                    }
                    disabled={ !canManageRoles }
                  >
                    <SelectTrigger id="role" className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      { (Object.keys(ROLES) as Role[]).map((role) => (
                        <SelectItem key={ role } value={ role }>
                          <div className="flex items-center gap-2">
                            <RoleBadge
                              role={ role }
                              showLabel={ false }
                              size="sm"
                            />
                            <span className="capitalize">{ role }</span>
                          </div>
                        </SelectItem>
                      )) }
                    </SelectContent>
                  </Select>
                  { !canManageRoles && (
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <LockIcon className="h-3 w-3" />
                      Only administrators can change roles
                    </p>
                  ) }
                </div>

                {/* Status */ }
                <div className="space-y-1.5">
                  <Label htmlFor="status" className="text-sm font-medium">
                    Account Status
                  </Label>
                  <Select
                    value={ userForm.status }
                    onValueChange={ (
                      value: "active" | "inactive" | "pending"
                    ) => setUserForm({ ...userForm, status: value }) }
                    disabled={ !canEditUsers }
                  >
                    <SelectTrigger id="status" className="h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      { (
                        Object.entries(STATUS_CONFIG) as [
                          keyof typeof STATUS_CONFIG,
                          (typeof STATUS_CONFIG)[ keyof typeof STATUS_CONFIG ],
                        ][]
                      ).map(([ value, config ]) => (
                        <SelectItem key={ value } value={ value }>
                          <div className="flex items-center gap-2">
                            <span
                              className={ cn(
                                "h-2 w-2 rounded-full",
                                config.dotClass
                              ) }
                            />
                            { config.label }
                          </div>
                        </SelectItem>
                      )) }
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
          {/* Footer Actions */ }
          <div className="mt-6 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              <span className="text-destructive">*</span> Required fields
            </p>
            <div className="flex gap-2">
              <Link href="/dashboard/users">
                <Button variant="outline" size="sm" disabled={ isLoading }>
                  Cancel
                </Button>
              </Link>
              <Button
                size="sm"
                onClick={ handleSubmit }
                disabled={ !canEditUsers || isLoading }
                className="min-w-[120px]"
              >
                { isLoading ? (
                  <>
                    <Loader2Icon className="mr-2 h-3.5 w-3.5 animate-spin" />
                    { mode === "edit" ? "Saving…" : "Creating…" }
                  </>
                ) : mode === "edit" ? (
                  "Save Changes"
                ) : (
                  "Create User"
                ) }
              </Button>
            </div>
          </div>
          {/* Read-only warning */ }
          { !canEditUsers && (
            <div className="flex items-start gap-3 rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm dark:border-yellow-900/50 dark:bg-yellow-900/10">
              <LockIcon className="mt-0.5 h-4 w-4 shrink-0 text-yellow-600 dark:text-yellow-500" />
              <p className="text-yellow-800 dark:text-yellow-400">
                You have read-only access to this user. Contact an administrator
                to make changes.
              </p>
            </div>
          ) }
        </div>

        {/* Sidebar */ }
        <div className="space-y-4">

          {/* Role Details Card */ }
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-semibold">
                Role Details
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Assigned role
                </span>
                <RoleBadge role={ userForm.role } showLabel size="sm" />
              </div>
              <Separator />
              <p className="text-xs text-muted-foreground leading-relaxed">
                { ROLES[ userForm.role ].description }
              </p>
            </CardContent>
          </Card>
          {/* Permissions Card */ }
          <Card className="shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-green-500/10">
                  <ShieldCheckIcon className="h-4 w-4 text-green-600 dark:text-green-500" />
                </div>
                <div>
                  <CardTitle className="text-sm font-semibold">
                    Permissions
                  </CardTitle>
                  <CardDescription className="text-xs mt-0.5">
                    { ROLES[ userForm.role ].label } access level
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-muted-foreground font-medium uppercase tracking-wide">
                  Granted
                </span>
                <Badge variant="secondary" className="text-xs tabular-nums">
                  { ROLES[ userForm.role ].permissions.length }
                </Badge>
              </div>
              <ScrollArea className="h-[280px] pr-4">
                <div className="space-y-3">
                  { Object.entries(
                    ROLES[ userForm.role ].permissions.reduce((acc, curr) => {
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
                            <CheckIcon className="h-2 w-2 text-green-600 dark:text-green-500" />
                            <span className="text-[10px] font-medium uppercase tracking-wider text-green-700 dark:text-green-400">
                              { action }
                            </span>
                          </div>
                        )) }
                      </div>
                    </div>
                  )) }
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

        </div>
      </div>


    </div>
  )
}