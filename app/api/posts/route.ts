import { type NextRequest, NextResponse } from "next/server"
import { getDatabase } from "@/lib/mongodb"
import { getCurrentUser } from "@/lib/auth"
import type { ApiResponse, Post } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const db = await getDatabase()
    const postsCollection = db.collection("posts")

    // Get published posts with user info
    const posts = await postsCollection
      .aggregate([
        { $match: { published: true } },
        { $sort: { createdAt: -1 } },
        {
          $lookup: {
            from: "users",
            let: { userId: "$userId" },
            pipeline: [{ $match: { $expr: { $eq: ["$_id", { $toObjectId: "$$userId" }] } } }],
            as: "author",
          },
        },
        { $unwind: "$author" },
        {
          $project: {
            _id: 1,
            title: 1,
            excerpt: 1,
            content: 1,
            createdAt: 1,
            updatedAt: 1,
            "author.name": 1,
            "author.email": 1,
          },
        },
      ])
      .toArray()

    return NextResponse.json({ success: true, data: posts } as ApiResponse<any>)
  } catch (error) {
    console.error("Get posts error:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch posts" } as ApiResponse<null>, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" } as ApiResponse<null>, { status: 401 })
    }

    const { title, content, excerpt, published } = await request.json()

    if (!title || !content) {
      return NextResponse.json({ success: false, error: "Missing required fields" } as ApiResponse<null>, {
        status: 400,
      })
    }

    const db = await getDatabase()
    const postsCollection = db.collection("posts")

    const newPost: Post = {
      userId: user.userId,
      title,
      content,
      excerpt: excerpt || content.substring(0, 150),
      published: published || false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    const result = await postsCollection.insertOne(newPost)

    return NextResponse.json({ success: true, data: { _id: result.insertedId, ...newPost } } as ApiResponse<any>, {
      status: 201,
    })
  } catch (error) {
    console.error("Create post error:", error)
    return NextResponse.json({ success: false, error: "Failed to create post" } as ApiResponse<null>, { status: 500 })
  }
}
