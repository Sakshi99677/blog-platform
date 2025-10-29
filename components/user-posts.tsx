"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface Post {
  _id: string
  title: string
  excerpt: string
  published: boolean
  createdAt: string
}

export function UserPosts() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch("/api/posts/user")
        if (response.status === 401) {
          window.location.href = "/login"
          return
        }
        const data = await response.json()
        console.log("[v0] Posts response:", data)
        if (data.success) {
          setPosts(data.data)
        } else {
          console.error("[v0] API error:", data.error)
          setError("Failed to load your posts")
        }
      } catch (err) {
        console.error("[v0] Fetch error:", err)
        setError("An error occurred while loading posts")
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  const handleDelete = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this post?")) return

    try {
      const response = await fetch(`/api/posts/${postId}`, { method: "DELETE" })
      if (response.ok) {
        setPosts(posts.filter((p) => p._id !== postId))
      } else {
        alert("Failed to delete post")
      }
    } catch (err) {
      alert("An error occurred while deleting the post")
    }
  }

  if (loading) {
    return <div className="text-center py-8">Loading your posts...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-destructive">{error}</div>
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">You haven't written any posts yet.</p>
        <Link href="/editor">
          <Button>Write Your First Post</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <Card key={post._id}>
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="line-clamp-2">{post.title}</CardTitle>
                <CardDescription>{new Date(post.createdAt).toLocaleDateString()}</CardDescription>
              </div>
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${
                  post.published ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                }`}
              >
                {post.published ? "Published" : "Draft"}
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-foreground line-clamp-2 mb-4">{post.excerpt}</p>
            <div className="flex gap-2">
              <Link href={`/editor/${post._id}`}>
                <Button variant="outline" size="sm">
                  Edit
                </Button>
              </Link>
              <Button variant="destructive" size="sm" onClick={() => handleDelete(post._id)}>
                Delete
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
