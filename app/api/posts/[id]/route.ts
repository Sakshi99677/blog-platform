import { type NextRequest, NextResponse } from "next/server"
import { ObjectId } from "mongodb"
import { getDatabase } from "@/lib/mongodb"
import { getCurrentUser } from "@/lib/auth"
import type { ApiResponse } from "@/lib/types"

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const db = await getDatabase()
    const postsCollection = db.collection("posts")

    const post = await postsCollection.findOne({ _id: new ObjectId(id) })

    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" } as ApiResponse<null>, { status: 404 })
    }

    // Get author info
    const usersCollection = db.collection("users")
    const author = await usersCollection.findOne({ _id: post.userId })

    return NextResponse.json({
      success: true,
      data: { ...post, author: { name: author?.name, email: author?.email } },
    } as ApiResponse<any>)
  } catch (error) {
    console.error("Get post error:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch post" } as ApiResponse<null>, { status: 500 })
  }
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" } as ApiResponse<null>, { status: 401 })
    }

    const { id } = await params
    const { title, content, excerpt, published } = await request.json()

    const db = await getDatabase()
    const postsCollection = db.collection("posts")

    const post = await postsCollection.findOne({ _id: new ObjectId(id) })
    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" } as ApiResponse<null>, { status: 404 })
    }

    // Check ownership
    if (post.userId.toString() !== user.userId) {
      return NextResponse.json({ success: false, error: "Forbidden" } as ApiResponse<null>, { status: 403 })
    }

    const updatedPost = await postsCollection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      {
        $set: {
          title: title || post.title,
          content: content || post.content,
          excerpt: excerpt || post.excerpt,
          published: published !== undefined ? published : post.published,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    )

    return NextResponse.json({ success: true, data: updatedPost.value } as ApiResponse<any>)
  } catch (error) {
    console.error("Update post error:", error)
    return NextResponse.json({ success: false, error: "Failed to update post" } as ApiResponse<null>, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser()
    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" } as ApiResponse<null>, { status: 401 })
    }

    const { id } = await params
    const db = await getDatabase()
    const postsCollection = db.collection("posts")

    const post = await postsCollection.findOne({ _id: new ObjectId(id) })
    if (!post) {
      return NextResponse.json({ success: false, error: "Post not found" } as ApiResponse<null>, { status: 404 })
    }

    // Check ownership
    if (post.userId.toString() !== user.userId) {
      return NextResponse.json({ success: false, error: "Forbidden" } as ApiResponse<null>, { status: 403 })
    }

    await postsCollection.deleteOne({ _id: new ObjectId(id) })

    return NextResponse.json({ success: true, data: { message: "Post deleted" } } as ApiResponse<any>)
  } catch (error) {
    console.error("Delete post error:", error)
    return NextResponse.json({ success: false, error: "Failed to delete post" } as ApiResponse<null>, { status: 500 })
  }
}
