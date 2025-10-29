import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BlogFeed } from "@/components/blog-feed"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-4 py-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold">BlogHub</h1>
            <p className="text-muted-foreground mt-2">Discover amazing stories and ideas</p>
          </div>
          <div className="flex gap-2">
            <Link href="/login">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/signup">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold mb-6">Latest Posts</h2>
            <BlogFeed />
          </div>

          <aside className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-bold mb-4">Start Writing</h3>
              <p className="text-sm text-muted-foreground mb-4">Share your thoughts and ideas with our community.</p>
              <Link href="/signup" className="block">
                <Button className="w-full">Create Account</Button>
              </Link>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-bold mb-4">Features</h3>
              <ul className="text-sm text-muted-foreground space-y-2">
                <li>✓ Easy to use editor</li>
                <li>✓ Publish instantly</li>
                <li>✓ Edit anytime</li>
                <li>✓ Share with readers</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </main>
  )
}
