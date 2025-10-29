import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { hashPassword } from "@/lib/bcrypt"
import { generateToken } from "@/lib/jwt"
import { setAuthCookie } from "@/lib/auth"
import type { ApiResponse, User } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json()

    if (!email || !password || !name) {
      return NextResponse.json({ success: false, error: "Missing required fields" } as ApiResponse<null>, {
        status: 400,
      })
    }

    const db = await getDatabase()
    const usersCollection = db.collection("users")

    // Check if user already exists
    const existingUser = await usersCollection.findOne({ email })
    if (existingUser) {
      return NextResponse.json({ success: false, error: "Email already registered" } as ApiResponse<null>, {
        status: 400,
      })
    }

    // Hash password and create user
    const hashedPassword = await hashPassword(password)
    const newUser: User = {
      email,
      password: hashedPassword,
      name,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await usersCollection.insertOne(newUser)
    const userId = result.insertedId.toString()

    // Generate JWT token
    const token = generateToken({ userId, email })

    // Set auth cookie
    const response = NextResponse.json({ success: true, data: { userId, email, name } } as ApiResponse<any>, {
      status: 201,
    })

    await setAuthCookie(token)
    return response
  } catch (error) {
    console.error("Signup error:", error)
    return NextResponse.json({ success: false, error: "Internal server error" } as ApiResponse<null>, { status: 500 })
  }
}
