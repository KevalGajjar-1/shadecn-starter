"use server"

import { redirect } from "next/navigation"
import { createToken, getCookieOptions, COOKIE_NAME } from "@/lib/auth"
import { cookies } from "next/headers"

export async function loginAction(formData: FormData) {
  const email = formData.get("email") as string
  const password = formData.get("password") as string

  if (!email || !password) {
    return
  }

  const user = {
    id: "1",
    email,
    name: email.split("@")[ 0 ],
    role: "admin" as const,
  }

  const token = await createToken(user)
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, getCookieOptions())

  redirect("/dashboard")
}
