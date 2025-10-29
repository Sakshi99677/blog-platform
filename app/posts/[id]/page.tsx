"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

interface Post {
  _id: string
  title: string
  content: string
  excerpt: string
  createdAt: string
  author: {
    name: string
    email: string
  }
}

export default function PostPage() {
  const params = useParams()
  const router = useRouter()
  const postId = params.id as string
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${postId}`)
        if (!response.ok) {
          setError("Post not found")
          return
        }
        const data = await response.json()
        setPost(data.data)
      } catch (err) {
        setError("Failed to load post")
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
  }, [postId])

  if (loading) {
    return (
      <main className="min-h-screen bg-background p-4">
        <div className="max-w-3xl mx-auto py-8">
          <div className="text-center">Loading...</div>
        </div>
      </main>
    )
  }

  if (error || !post) {
    return (
      <main className="min-h-screen bg-background p-4">
        <div className="max-w-3xl mx-auto py-8">
          <div className="text-destructive mb-4">{error || "Post not found"}</div>
          <Link href="/">
            <Button variant="outline">← Back to Blog</Button>
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <Link href="/">
            <Button variant="ghost" className="mb-4">
              ← Back to Blog
            </Button>
          </Link>
        </div>
      </header>

      <article className="max-w-3xl mx-auto px-4 py-12">
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-4">{post.title}</h1>
          <div className="flex items-center justify-between text-muted-foreground">
            <div>
              <p className="font-medium text-foreground">{post.author.name}</p>
              <p className="text-sm">
                {new Date(post.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
          </div>
        </header>

        <Card>
          <CardContent className="pt-6">
            <div className="prose prose-invert max-w-none">
              {post.content.split("\n").map((paragraph, index) => (
                <p key={index} className="mb-4 leading-relaxed text-foreground">
                  {paragraph}
                </p>
              ))}
            </div>
          </CardContent>
        </Card>

        <footer className="mt-12 pt-8 border-t border-border">
          <div className="bg-card border border-border rounded-lg p-6">
            <h3 className="font-bold mb-2">About the Author</h3>
            <p className="text-muted-foreground">{post.author.name}</p>
            <p className="text-sm text-muted-foreground">{post.author.email}</p>
          </div>
        </footer>
      </article>
    </main>
  )
}
