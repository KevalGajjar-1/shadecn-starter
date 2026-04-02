import { redirect } from "next/navigation"
import { getUser } from "@/lib/auth"
import { AppSidebar } from "@/components/app-sidebar"
import { SiteHeader } from "@/components/site-header"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { UserFormClient } from "./user-form-client"

export default async function UserFormPage({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string; userId?: string }>
}) {
  const user = await getUser()
  const params = await searchParams

  if (!user) {
    redirect("/login")
  }

  const canEditUsers = user.role === "admin" || user.role === "manager"

  if (!canEditUsers) {
    redirect("/unauthorized")
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" />
      <SidebarInset>
        <SiteHeader />
        <div className="flex flex-1 flex-col">
          <div className="@container/main flex flex-1 flex-col gap-2">
            <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
              <UserFormClient
                mode={params.mode === "edit" ? "edit" : "create"}
                userId={params.userId}
                currentUserRole={user.role}
              />
            </div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  )
}
