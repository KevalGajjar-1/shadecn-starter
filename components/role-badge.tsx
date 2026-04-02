import { cn } from "@/lib/utils"
import { Role, ROLES } from "@/lib/rbac/types"

export interface RoleBadgeProps {
  role: Role
  className?: string
  showLabel?: boolean
  size?: "sm" | "md" | "lg"
}

export function RoleBadge({
  role,
  className,
  showLabel = true,
  size = "sm",
}: RoleBadgeProps) {
  const roleConfig = ROLES[role]

  const sizeClasses = {
    sm: "text-xs px-2 py-0.5",
    md: "text-sm px-2.5 py-1",
    lg: "text-base px-3 py-1.5",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-medium text-white",
        roleConfig.color,
        sizeClasses[size],
        className
      )}
    >
      {showLabel && roleConfig.label}
    </span>
  )
}
