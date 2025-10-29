import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { getCurrentUser } from "@/lib/auth"
import type { ApiResponse } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" } as ApiResponse<null>, { status: 401 })
    }

    const db = await getDatabase()
    const postsCollection = db.collection("posts")

    const posts = await postsCollection.find({ userId: user.userId }).sort({ createdAt: -1 }).toArray()

    return NextResponse.json({ success: true, data: posts } as ApiResponse<any>)
  } catch (error) {
    console.error("[v0] Get user posts error:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch posts" } as ApiResponse<null>, { status: 500 })
  }
}
