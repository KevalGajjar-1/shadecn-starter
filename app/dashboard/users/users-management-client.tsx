"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Role, ROLES } from "@/lib/rbac/types"
import { canManageRole } from "@/lib/rbac/utils"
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { toast } from "sonner"
import {
  PlusIcon,
  PencilIcon,
  TrashIcon,
  UserPlusIcon,
  SearchIcon,
} from "lucide-react"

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
  {
    id: "3",
    name: "John Doe",
    email: "john@example.com",
    role: "user",
    status: "active",
    lastActive: "3 hours ago",
    createdAt: "2024-03-10",
  },
  {
    id: "4",
    name: "Jane Smith",
    email: "jane@example.com",
    role: "user",
    status: "active",
    lastActive: "1 day ago",
    createdAt: "2024-03-15",
  },
  {
    id: "5",
    name: "Viewer User",
    email: "viewer@example.com",
    role: "viewer",
    status: "inactive",
    lastActive: "1 week ago",
    createdAt: "2024-04-01",
  },
]

export function UsersManagementClient({ userRole }: { userRole: Role }) {
  const router = useRouter()
  const [ users, setUsers ] = useState<User[]>(MOCK_USERS)
  const [ searchQuery, setSearchQuery ] = useState("")
  const [ customUsers, setCustomUsers ] = useState<User[]>([])

  useEffect(() => {
    const storedUsers = localStorage.getItem("users")
    if (storedUsers) {
      setCustomUsers(JSON.parse(storedUsers))
    }
  }, [])

  const allUsers = [ ...users, ...customUsers ]

  const canEditUsers = userRole === "admin" || userRole === "manager"
  const canDeleteUsers = userRole === "admin"
  const canManageRoles = userRole === "admin"

  const filteredUsers = allUsers.filter(
    (user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.email.toLowerCase().includes(searchQuery.toLowerCase())
  )

  function handleCreate() {
    router.push("/dashboard/users/new?mode=create")
  }

  function handleEdit(userId: string) {
    router.push(`/dashboard/users/new?mode=edit&userId=${userId}`)
  }

  function handleDeleteUser(userId: string) {
    if (!canDeleteUsers) {
      toast.error("You don't have permission to delete users")
      return
    }

    // Check if it's a custom user
    const isCustomUser = customUsers.some((u) => u.id === userId)
    if (isCustomUser) {
      const updatedUsers = customUsers.filter((u) => u.id !== userId)
      setCustomUsers(updatedUsers)
      localStorage.setItem("users", JSON.stringify(updatedUsers))
    }
    toast.success("User deleted successfully")
  }

  function handleRoleChange(userId: string, newRole: Role) {
    if (!canManageRoles) {
      toast.error("You don't have permission to change user roles")
      return
    }

    if (!canManageRole(userRole, newRole) && userRole !== newRole) {
      toast.error("You can only assign roles lower than your own")
      return
    }

    const isCustomUser = customUsers.some((u) => u.id === userId)
    if (isCustomUser) {
      const updatedUsers = customUsers.map((u) =>
        u.id === userId ? { ...u, role: newRole } : u
      )
      setCustomUsers(updatedUsers)
      localStorage.setItem("users", JSON.stringify(updatedUsers))
    }
    toast.success("User role updated successfully")
  }

  function handleStatusChange(
    userId: string,
    newStatus: "active" | "inactive" | "pending"
  ) {
    if (!canEditUsers) {
      toast.error("You don't have permission to edit users")
      return
    }

    const isCustomUser = customUsers.some((u) => u.id === userId)
    if (isCustomUser) {
      const updatedUsers = customUsers.map((u) =>
        u.id === userId ? { ...u, status: newStatus } : u
      )
      setCustomUsers(updatedUsers)
      localStorage.setItem("users", JSON.stringify(updatedUsers))
    }
    toast.success("User status updated successfully")
  }

  const roleCounts = {
    admin: allUsers.filter((u) => u.role === "admin").length,
    manager: allUsers.filter((u) => u.role === "manager").length,
    user: allUsers.filter((u) => u.role === "user").length,
    viewer: allUsers.filter((u) => u.role === "viewer").length,
  }

  return (
    <>
      <div className="px-4 lg:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">User Management</h1>
            <p className="text-muted-foreground">
              Manage users and assign roles
            </p>
          </div>
          { canEditUsers && (
            <Button onClick={ handleCreate }>
              <UserPlusIcon className="mr-2 h-4 w-4" />
              Add User
            </Button>
          ) }
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Users
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{ allUsers.length }</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Active
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                { allUsers.filter((u) => u.status === "active").length }
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Admins
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                { roleCounts.admin }
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Managers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                { roleCounts.manager }
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="relative w-64">
                <SearchIcon className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search users..."
                  value={ searchQuery }
                  onChange={ (e) => setSearchQuery(e.target.value) }
                  className="pl-8"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Last Active</TableHead>
                  <TableHead>Joined</TableHead>
                  { (canEditUsers || canDeleteUsers) && (
                    <TableHead className="text-right">Actions</TableHead>
                  ) }
                </TableRow>
              </TableHeader>
              <TableBody>
                { filteredUsers.map((user) => (
                  <TableRow key={ user.id }>
                    <TableCell>
                      <div>
                        <div className="font-medium">{ user.name }</div>
                        <div className="text-sm text-muted-foreground">
                          { user.email }
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      { canManageRoles ? (
                        <Select
                          value={ user.role }
                          onValueChange={ (value: Role) =>
                            handleRoleChange(user.id, value)
                          }
                        >
                          <SelectTrigger className="w-32">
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
                      ) : (
                        <RoleBadge role={ user.role } showLabel size="sm" />
                      ) }
                    </TableCell>
                    <TableCell>
                      <Select
                        value={ user.status }
                        onValueChange={ (value: any) =>
                          handleStatusChange(user.id, value)
                        }
                        disabled={ !canEditUsers }
                      >
                        <SelectTrigger className="w-24">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="active">
                            <Badge variant="default" className="bg-green-500">
                              Active
                            </Badge>
                          </SelectItem>
                          <SelectItem value="inactive">
                            <Badge variant="secondary">Inactive</Badge>
                          </SelectItem>
                          <SelectItem value="pending">
                            <Badge variant="outline">Pending</Badge>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>{ user.lastActive }</TableCell>
                    <TableCell>{ user.createdAt }</TableCell>
                    { (canEditUsers || canDeleteUsers) && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          { canEditUsers && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={ () => handleEdit(user.id) }
                            >
                              <PencilIcon className="h-4 w-4" />
                            </Button>
                          ) }
                          { canDeleteUsers && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={ () => handleDeleteUser(user.id) }
                            >
                              <TrashIcon className="h-4 w-4 text-destructive" />
                            </Button>
                          ) }
                        </div>
                      </TableCell>
                    ) }
                  </TableRow>
                )) }
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
