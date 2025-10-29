"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface Post {
  _id: string
  title: string
  excerpt: string
  createdAt: string
  author: {
    name: string
  }
}

export function BlogFeed() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch("/api/posts")
        const data = await response.json()
        if (data.success) {
          setPosts(data.data)
        } else {
          setError("Failed to load posts")
        }
      } catch (err) {
        setError("An error occurred while loading posts")
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [])

  if (loading) {
    return <div className="text-center py-8">Loading posts...</div>
  }

  if (error) {
    return <div className="text-center py-8 text-destructive">{error}</div>
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground mb-4">No posts yet. Be the first to write!</p>
        <Link href="/editor">
          <Button>Write a Post</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {posts.map((post) => (
        <Link key={post._id} href={`/posts/${post._id}`}>
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardHeader>
              <CardTitle className="line-clamp-2">{post.title}</CardTitle>
              <CardDescription>
                By {post.author.name} • {new Date(post.createdAt).toLocaleDateString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-foreground line-clamp-3">{post.excerpt}</p>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  )
}
