"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PostEditor } from "@/components/post-editor"

export default function EditorPage() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check if user is authenticated by trying to fetch their posts
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/posts/user")
        if (response.status === 401) {
          router.push("/login")
        } else {
          setIsAuthenticated(true)
        }
      } catch (error) {
        router.push("/login")
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [router])

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  if (!isAuthenticated) {
    return null
  }

  return (
    <main className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto py-8">
        <div className="mb-8">
          <a href="/dashboard" className="text-primary hover:underline">
            ← Back to Dashboard
          </a>
        </div>
        <PostEditor />
      </div>
    </main>
  )
}
