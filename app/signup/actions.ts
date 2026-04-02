"use server"

import { redirect } from "next/navigation"
import { createToken, getCookieOptions, COOKIE_NAME } from "@/lib/auth"
import { cookies } from "next/headers"

export async function signupAction(formData: FormData) {
  const name = formData.get("name") as string
  const email = formData.get("email") as string
  const password = formData.get("password") as string
  const confirmPassword = formData.get("confirm-password") as string

  if (!name || !email || !password) {
    return
  }

  if (password !== confirmPassword) {
    return
  }

  if (password.length < 8) {
    return
  }

  const user = {
    id: Date.now().toString(),
    email,
    name,
    role: "user" as const,
  }

  const token = await createToken(user)
  const cookieStore = await cookies()
  cookieStore.set(COOKIE_NAME, token, getCookieOptions())

  redirect("/dashboard")
}
