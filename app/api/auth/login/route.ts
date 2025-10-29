import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { comparePasswords } from "@/lib/bcrypt"
import { generateToken } from "@/lib/jwt"
import { setAuthCookie } from "@/lib/auth"
import type { ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json({ success: false, error: "Missing email or password" } as ApiResponse<null>, {
        status: 400,
      })
    }

    const db = await getDatabase()
    const usersCollection = db.collection("users")

    // Find user
    const user = await usersCollection.findOne({ email })
    if (!user) {
      return NextResponse.json({ success: false, error: "Invalid credentials" } as ApiResponse<null>, { status: 401 })
    }

    // Verify password
    const passwordMatch = await comparePasswords(password, user.password)
    if (!passwordMatch) {
      return NextResponse.json({ success: false, error: "Invalid credentials" } as ApiResponse<null>, { status: 401 })
    }

    // Generate JWT token
    const token = generateToken({ userId: user._id.toString(), email: user.email })

    // Set auth cookie
    const response = NextResponse.json(
      { success: true, data: { userId: user._id.toString(), email: user.email, name: user.name } } as ApiResponse<any>,
      { status: 200 },
    )

    await setAuthCookie(token)
    return response
  } catch (error) {
    console.error("Login error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" } as ApiResponse<null>, { status: 500 })
  }
}
