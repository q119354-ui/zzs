"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, MessageCircle, Share2, Plus, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { api, formatDate, ApiError } from "@/lib/api"

interface PostItem {
  id: string
  content: string
  images: string | null
  likesCount: number
  createdAt: string
  author: { id: string; username: string; nickname: string | null; avatar: string | null }
  _count: { comments: number; likes: number }
  liked?: boolean
}

export default function PostsPage() {
  const router = useRouter()
  const [dialogOpen, setDialogOpen] = useState(false)
  const [postContent, setPostContent] = useState("")
  const [posts, setPosts] = useState<PostItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [keyword, setKeyword] = useState("")

  const loadPosts = useCallback(async () => {
    setLoading(true)
    setError("")
    try {
      const data = await api<PostItem[]>("/api/posts?limit=50")
      setPosts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "加载失败")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadPosts()
  }, [loadPosts])

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!postContent.trim()) return

    setSubmitting(true)
    try {
      const created = await api<PostItem>("/api/posts/create", {
        method: "POST",
        body: JSON.stringify({ content: postContent.trim() }),
      })
      setPosts((prev) => [{ ...created, liked: false }, ...prev])
      setPostContent("")
      setDialogOpen(false)
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push("/login")
        return
      }
      alert(err instanceof Error ? err.message : "发布失败")
    } finally {
      setSubmitting(false)
    }
  }

  const handleLike = async (postId: string) => {
    // 乐观更新，失败回滚
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likesCount: post.likesCount + (post.liked ? -1 : 1),
            }
          : post
      )
    )

    try {
      const res = await api<{ liked: boolean }>(`/api/posts/${postId}/like`, {
        method: "POST",
      })
      setPosts((prev) =>
        prev.map((post) => (post.id === postId ? { ...post, liked: res.liked } : post))
      )
    } catch (err) {
      setPosts((prev) =>
        prev.map((post) =>
          post.id === postId
            ? {
                ...post,
                liked: !post.liked,
                likesCount: post.likesCount + (post.liked ? -1 : 1),
              }
            : post
        )
      )
      if (err instanceof ApiError && err.status === 401) {
        router.push("/login")
      }
    }
  }

  const visiblePosts = keyword.trim()
    ? posts.filter((post) => post.content.includes(keyword.trim()))
    : posts

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">社区动态</h1>
          <p className="text-gray-600">分享你与宠物的美好时光</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              发布动态
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>发布动态</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 mt-2">
              <div>
                <Label>分享内容</Label>
                <Textarea
                  value={postContent}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setPostContent(e.target.value)}
                  placeholder="今天我家毛孩子又做了什么有趣的事..."
                  className="mt-1"
                  rows={4}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={!postContent.trim() || submitting}
              >
                {submitting ? "发布中..." : "发布"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6">
        <Input
          placeholder="搜索动态..."
          className="max-w-md"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
        />
      </div>

      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-500 gap-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          加载中...
        </div>
      ) : visiblePosts.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-gray-500">
            {keyword ? "没有找到相关动态" : "还没有动态，来发第一条吧！"}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {visiblePosts.map((post) => (
            <Link key={post.id} href={`/posts/${post.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 sm:p-6">
                  <div className="flex items-start gap-3 sm:gap-4">
                    <Avatar className="h-10 w-10 sm:h-12 sm:w-12 shrink-0">
                      <AvatarFallback className="text-base sm:text-lg bg-orange-100 text-orange-600">
                        {post.author.nickname?.[0] || post.author.username[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <span className="font-semibold">
                            {post.author.nickname || post.author.username}
                          </span>
                          <span className="text-gray-500 text-sm ml-2">
                            {formatDate(post.createdAt)}
                          </span>
                        </div>
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap mb-3 line-clamp-3">{post.content}</p>
                      {post.images && (
                        <div className="flex gap-2 mb-3 overflow-x-auto">
                          <img
                            src={post.images}
                            alt=""
                            className="h-32 sm:h-40 w-auto rounded-lg object-cover"
                          />
                        </div>
                      )}
                      <div className="flex items-center gap-4 sm:gap-6 text-gray-500">
                        <Button
                          variant="ghost"
                          size="sm"
                          className={`gap-1 text-gray-500 hover:text-pink-500 -ml-3 ${post.liked ? "text-pink-500" : ""}`}
                          onClick={(e) => {
                            e.preventDefault()
                            handleLike(post.id)
                          }}
                        >
                          <Heart
                            className="h-4 w-4"
                            fill={post.liked ? "currentColor" : "none"}
                          />
                          {post.likesCount}
                        </Button>
                        <Button variant="ghost" size="sm" className="gap-1 text-gray-500 hover:text-blue-500 -ml-3">
                          <MessageCircle className="h-4 w-4" />
                          {post._count.comments}
                        </Button>
                        <Button variant="ghost" size="sm" className="gap-1 text-gray-500 hover:text-green-500 ml-auto -mr-3" onClick={(e) => e.preventDefault()}>
                          <Share2 className="h-4 w-4" />
                          <span className="hidden sm:inline">分享</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
