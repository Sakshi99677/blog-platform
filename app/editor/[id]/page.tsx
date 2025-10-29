"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import { PostEditor } from "@/components/post-editor"

export default function EditPostPage() {
  const router = useRouter()
  const params = useParams()
  const postId = params.id as string
  const [postData, setPostData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/posts/${postId}`)
        if (response.status === 401) {
          router.push("/login")
          return
        }
        if (!response.ok) {
          setError("Post not found")
          return
        }
        const data = await response.json()
        setPostData(data.data)
      } catch (err) {
        setError("Failed to load post")
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
  }, [postId, router])

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (error) {
    return (
      <main className="min-h-screen bg-background p-4">
        <div className="max-w-4xl mx-auto py-8">
          <div className="text-destructive">{error}</div>
          <a href="/dashboard" className="text-primary hover:underline mt-4 block">
            ← Back to Dashboard
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-8">
          <a href="/dashboard" className="text-primary hover:underline">
            ← Back to Dashboard
          </a>
        </div>
        <PostEditor postId={postId} initialData={postData} />
      </div>
    </main>
  )
}
