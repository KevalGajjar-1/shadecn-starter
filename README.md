# Dashboard Boilerplate

A modern Next.js 16 dashboard template with authentication, charts, data tables, and shadcn/ui components. Built with React 19, TypeScript, Tailwind CSS 4, and Redux Toolkit. **Includes comprehensive Role-Based Access Control (RBAC) system.**

## Features

- **Authentication**: JWT-based login/signup with secure cookie sessions
- **Role-Based Access Control (RBAC)**: Fine-grained permission system with 4 default roles
- **Protected Routes**: Middleware-based route protection with role/permission checks
- **Dashboard**: Interactive charts and data tables with Recharts and TanStack Table
- **UI Components**: Pre-built shadcn/ui components with Radix primitives
- **State Management**: Redux Toolkit with RTK Query for data fetching
- **Theming**: Dark/light mode support with next-themes
- **Responsive Design**: Mobile-first design with Tailwind CSS
- **Drag & Drop**: Built-in dnd-kit support for sortable lists
- **Notifications**: Sonner toast notifications

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **React**: 19
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **UI Library**: shadcn/ui (Radix-based)
- **State Management**: Redux Toolkit
- **Charts**: Recharts
- **Tables**: TanStack Table
- **Icons**: Lucide React
- **Forms**: Zod validation
- **Auth**: JWT (jose)

## Role-Based Access Control (RBAC)

### Default Roles

| Role | Level | Description |
|------|-------|-------------|
| `admin` | 3 | Full access to all features and settings |
| `manager` | 2 | Access to team management and reports |
| `user` | 1 | Standard user access |
| `viewer` | 0 | Read-only access |

### Permissions

The system includes the following permissions:

**Dashboard:**
- `read:dashboard` - View dashboard
- `write:dashboard` - Edit dashboard
- `delete:dashboard` - Delete dashboard

**Reports:**
- `read:reports` - View reports
- `write:reports` - Create/edit reports
- `delete:reports` - Delete reports

**Users:**
- `read:users` - View users
- `write:users` - Edit users
- `delete:users` - Delete users

**Settings:**
- `read:settings` - View settings
- `write:settings` - Edit settings

**Advanced:**
- `manage:roles` - Manage user roles
- `read:analytics` - View analytics
- `export:data` - Export data

### Role Hierarchy

```
admin (3) > manager (2) > user (1) > viewer (0)
```

Higher roles can manage lower roles.

### Using RBAC in Components

#### 1. Permission Guard Component

```tsx
import { PermissionGuard } from "@/lib/rbac"

// Show button only if user has delete permission
<PermissionGuard permission="delete:dashboard">
  <Button variant="destructive">Delete</Button>
</PermissionGuard>
```

#### 2. Role Guard Component

```tsx
import { RoleGuard } from "@/lib/rbac"

// Show content only for admins and managers
<RoleGuard roles={["admin", "manager"]}>
  <AdminPanel />
</RoleGuard>
```

#### 3. Using Hooks

```tsx
import { useHasPermission, useCanAccessRoute, useUserRole } from "@/lib/rbac"

function MyComponent() {
  const canDelete = useHasPermission("delete:dashboard")
  const canAccessSettings = useCanAccessRoute("/dashboard/settings")
  const userRole = useUserRole()

  return (
    <div>
      {canDelete && <Button>Delete</Button>}
      <p>Your role: {userRole}</p>
    </div>
  )
}
```

#### 4. Multiple Permissions

```tsx
import { AnyPermissionGuard, AllPermissionGuard } from "@/lib/rbac"

// Show if user has ANY of these permissions
<AnyPermissionGuard permissions={["read:reports", "write:reports"]}>
  <ReportsSection />
</AnyPermissionGuard>

// Show only if user has ALL of these permissions
<AllPermissionGuard permissions={["read:users", "write:users", "delete:users"]}>
  <UserManagement />
</AllPermissionGuard>
```

### Protected Routes

Routes are automatically protected based on permissions:

| Route | Required Permission | Description |
|-------|---------------------|-------------|
| `/dashboard` | `read:dashboard` | Main dashboard page |
| `/dashboard/users` | `read:users` | User management |
| `/dashboard/roles` | `manage:roles` | Role management |
| `/dashboard/settings` | `read:settings` | Settings page |
| `/dashboard/analytics` | `read:analytics` | Analytics dashboard |

### RBAC Management Pages

The boilerplate includes two management pages:

#### 1. Role Management (`/dashboard/roles`)
- View all roles (built-in and custom)
- Create custom roles
- Edit role permissions
- Delete custom roles
- View permission distribution

#### 2. User Management (`/dashboard/users`)
- View all users
- Add new users
- Edit user information
- Assign/change user roles
- Activate/deactivate users
- Delete users

### Access Control in Management Pages

| Action | Required Role |
|--------|---------------|
| View roles | `manage:roles` |
| Create/Edit/Delete roles | `admin` |
| View users | `read:users` |
| Edit users | `admin`, `manager` |
| Delete users | `admin` |
| Change user roles | `admin` |

### Adding New Protected Routes

Edit `middleware.ts`:

```ts
const ROUTE_CONFIGS: RouteConfig[] = [
  {
    path: "/dashboard/new-page",
    requiredPermissions: ["read:reports"],
    redirectTo: "/unauthorized",
  },
]
```

### Customizing Roles and Permissions

Edit `lib/rbac/types.ts`:

```ts
export type Role = "admin" | "manager" | "user" | "viewer" | "custom-role"

export type Permission = 
  | "read:dashboard"
  | "custom:permission"
  // Add more...

export const ROLES: Record<Role, RoleConfig> = {
  // Add your custom role configuration
}
```

## Project Structure

```
dashboard-boilerplat/
├── app/                      # Next.js App Router
│   ├── api/                  # API routes
│   │   ├── login/            # Login endpoint
│   │   ├── logout/           # Logout endpoint
│   │   ├── signup/           # Signup endpoint
│   │   └── user/             # User data endpoint
│   ├── dashboard/            # Protected dashboard page
│   ├── login/                # Login page
│   ├── signup/               # Signup page
│   ├── unauthorized/         # Access denied page
│   ├── favicon.ico
│   ├── globals.css           # Global styles
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Home page (redirects to login)
├── components/               # React components
│   ├── ui/                   # shadcn/ui components
│   ├── app-sidebar.tsx       # Dashboard sidebar
│   ├── chart-area-interactive.tsx
│   ├── data-table.tsx        # TanStack table wrapper
│   ├── login-form.tsx
│   ├── signup-form.tsx
│   ├── role-badge.tsx        # Role display component
│   ├── site-header.tsx
│   ├── theme-provider.tsx
│   └── ...
├── hooks/                    # Custom hooks
│   └── use-mobile.ts
├── lib/                      # Utilities
│   ├── rbac/                 # RBAC system
│   │   ├── types.ts          # Role & permission types
│   │   ├── utils.ts          # RBAC utility functions
│   │   ├── hooks.ts          # RBAC React hooks
│   │   └── index.ts          # RBAC exports
│   ├── redux/                # Redux store
│   │   ├── services/         # RTK Query services
│   │   ├── slices/           # Redux slices
│   │   ├── hooks.ts          # Typed Redux hooks
│   │   ├── provider.tsx      # Redux provider
│   │   └── store.ts          # Store configuration
│   ├── auth.ts               # Auth utilities
│   └── utils.ts              # General utilities
├── middleware.ts             # Auth & RBAC middleware
├── .env                      # Environment variables
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd dashboard-boilerplat
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
```bash
# .env
JWT_SECRET=your-secret-key-change-in-production
```

4. Start the development server:
```bash
npm run dev
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server (port 3001) |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code with Prettier |
| `npm run typecheck` | Type check with TypeScript |

## Adding UI Components

This project uses shadcn/ui. Add new components using:

```bash
npx shadcn@latest add <component-name>
```

Examples:
```bash
npx shadcn@latest add dialog
npx shadcn@latest add form
npx shadcn@latest add dropdown-menu
```

## Authentication Flow

1. **Login**: User submits credentials → `/api/login` → JWT token with role → Cookie
2. **Protected Routes**: Middleware verifies JWT token and checks role permissions
3. **Logout**: Clear auth cookie → Redirect to login

### Login with Different Roles

For testing purposes, modify the login API to return different roles:

```ts
// app/api/login/route.ts
const user = {
  id: "1",
  email,
  name: email.split("@")[0],
  role: "admin" as const, // Change to: "admin" | "manager" | "user" | "viewer"
}
```

## State Management

Redux Toolkit is used for global state:

- **Store**: Configured in `lib/redux/store.ts`
- **Slices**: Auth slice in `lib/redux/slices/authSlice.ts`
- **Services**: RTK Query API in `lib/redux/services/api.ts`
- **Hooks**: Typed hooks in `lib/redux/hooks.ts`

Usage example:
```tsx
import { useAppSelector, useAppDispatch } from '@/lib/redux/hooks'
import { selectUser } from '@/lib/redux/slices/authSlice'

const Component = () => {
  const user = useAppSelector(selectUser)
  const dispatch = useAppDispatch()
  // ...
}
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `JWT_SECRET` | Secret key for JWT signing | Required |

## Customization

### Theme

Edit `components/theme-provider.tsx` to customize theme behavior.

### Sidebar

Modify `components/app-sidebar.tsx` to change navigation structure.

### Dashboard

Update `app/dashboard/page.tsx` for custom dashboard content.

### RBAC

- **Roles**: Edit `lib/rbac/types.ts`
- **Permissions**: Edit `lib/rbac/types.ts`
- **Route Protection**: Edit `middleware.ts`
- **UI Guards**: Use components from `lib/rbac/hooks.ts`

## Deployment

### Production Build

```bash
npm run build
npm run start
```

### Environment Variables in Production

Ensure `JWT_SECRET` is set in your production environment:

```bash
# Vercel, Netlify, etc.
JWT_SECRET=your-production-secret
```

## Code Quality

- **ESLint**: Configured in `eslint.config.mjs`
- **Prettier**: Configured in `.prettierrc` with Tailwind plugin
- **TypeScript**: Strict mode enabled in `tsconfig.json`

## License

MIT
