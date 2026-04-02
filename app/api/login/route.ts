import { NextResponse } from "next/server"
import { createToken, getCookieOptions, COOKIE_NAME } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      )
    }

    const user = {
      id: "1",
      email,
      name: email.split("@")[0],
      role: "admin" as const,
    }

    const token = await createToken(user)

    const response = NextResponse.json({
      success: true,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    })

    response.cookies.set(COOKIE_NAME, token, getCookieOptions())

    return response
  } catch {
    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    )
  }
}
