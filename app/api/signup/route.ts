import { NextResponse } from "next/server"
import { createToken, getCookieOptions, COOKIE_NAME } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { name, email, password } = body

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters long" },
        { status: 400 }
      )
    }

    const user = {
      id: Date.now().toString(),
      email,
      name,
      role: "user" as const,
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
      { error: "Signup failed" },
      { status: 500 }
    )
  }
}
