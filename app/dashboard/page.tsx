"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { UserPosts } from "@/components/user-posts"

export default function DashboardPage() {
  const router = useRouter()
  const [userName, setUserName] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/posts/user")
        if (response.status === 401) {
          router.push("/login")
        } else {
          // Try to get user info from localStorage or decode JWT
          const token = document.cookie
            .split("; ")
            .find((row) => row.startsWith("auth_token="))
            ?.split("=")[1]

          if (token) {
            try {
              const payload = JSON.parse(atob(token.split(".")[1]))
              setUserName(payload.email.split("@")[0])
            } catch (e) {
              setUserName("User")
            }
          }
          setLoading(false)
        }
      } catch (error) {
        router.push("/login")
      }
    }

    checkAuth()
  }, [router])

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      router.push("/login")
    } catch (error) {
      console.error("Logout failed:", error)
    }
  }

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">BlogHub</h1>
            <p className="text-muted-foreground">Welcome back, {userName}!</p>
          </div>
          <div className="flex gap-2">
            <Link href="/editor">
              <Button>Write New Post</Button>
            </Link>
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold mb-6">Your Posts</h2>
            <UserPosts />
          </div>

          <aside className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-bold mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Link href="/editor" className="block">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    + New Post
                  </Button>
                </Link>
                <Link href="/" className="block">
                  <Button variant="outline" className="w-full justify-start bg-transparent">
                    View Blog
                  </Button>
                </Link>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-bold mb-2">Tips</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>• Save drafts before publishing</li>
                <li>• Write compelling excerpts</li>
                <li>• Edit posts anytime</li>
                <li>• Share your published posts</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
