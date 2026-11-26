"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Heart, MessageCircle, Share2, ArrowLeft, Send, Loader2 } from "lucide-react"
import { useAuthStore } from "@/stores/auth"
import { api, formatDate, ApiError } from "@/lib/api"

interface PostDetail {
  id: string
  content: string
  images: string | null
  likesCount: number
  createdAt: string
  author: { id: string; username: string; nickname: string | null; avatar: string | null }
  _count: { comments: number; likes: number }
  liked: boolean
}

interface CommentItem {
  id: string
  content: string
  createdAt: string
  author: { id: string; username: string; nickname: string | null; avatar: string | null }
}

export default function PostDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuthStore()
  const postId = params.id as string

  const [post, setPost] = useState<PostDetail | null>(null)
  const [comments, setComments] = useState<CommentItem[]>([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [commentContent, setCommentContent] = useState("")
  const [sending, setSending] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [postData, commentData] = await Promise.all([
        api<PostDetail>(`/api/posts/${postId}`),
        api<CommentItem[]>(`/api/posts/${postId}/comments`),
      ])
      setPost(postData)
      setComments(commentData)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }, [postId])

  useEffect(() => {
    load()
  }, [load])

  const handleLike = async () => {
    if (!post) return
    if (!user) {
      router.push("/login")
      return
    }
    const nextLiked = !post.liked
    setPost({
      ...post,
      liked: nextLiked,
      likesCount: post.likesCount + (nextLiked ? 1 : -1),
    })
    try {
      const res = await api<{ liked: boolean }>(`/api/posts/${post.id}/like`, {
        method: "POST",
      })
      setPost((prev) => (prev ? { ...prev, liked: res.liked } : prev))
    } catch {
      setPost((prev) =>
        prev
          ? {
              ...prev,
              liked: !prev.liked,
              likesCount: prev.likesCount + (prev.liked ? -1 : 1),
            }
          : prev
      )
    }
  }

  const handleShare = async () => {
    if (!post) return
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${post.author.nickname || post.author.username}的动态`,
          text: post.content.slice(0, 50) + "...",
          url: window.location.href,
        })
      } catch {
        // 用户取消分享
      }
    } else {
      await navigator.clipboard.writeText(window.location.href)
      alert("链接已复制到剪贴板")
    }
  }

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentContent.trim()) return

    setSending(true)
    try {
      const created = await api<CommentItem>(`/api/posts/${postId}/comments`, {
        method: "POST",
        body: JSON.stringify({ content: commentContent.trim() }),
      })
      setComments((prev) => [...prev, created])
      setPost((prev) =>
        prev ? { ...prev, _count: { ...prev._count, comments: prev._count.comments + 1 } } : prev
      )
      setCommentContent("")
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.push("/login")
        return
      }
      alert(err instanceof Error ? err.message : "评论失败")
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-500 gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        加载中...
      </div>
    )
  }

  if (notFound || !post) {
    return (
      <div className="container mx-auto py-6 sm:py-8 px-4 max-w-4xl">
        <Card>
          <CardContent className="p-8 sm:p-12 text-center">
            <p className="text-gray-500 mb-4">动态不存在或已被删除</p>
            <Button onClick={() => router.push("/posts")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回动态列表
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6 sm:py-8 px-4 max-w-4xl">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="mb-4 -ml-2"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        返回
      </Button>

      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <Link href={`/profile/${post.author.id}`}>
            <div className="flex items-center gap-3 mb-4 hover:bg-gray-50 -mx-2 px-2 py-2 rounded-xl transition-colors">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="text-lg bg-orange-100 text-orange-600">
                  {post.author.nickname?.[0] || post.author.username[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{post.author.nickname || post.author.username}</p>
                <p className="text-sm text-gray-500">@{post.author.username}</p>
              </div>
            </div>
          </Link>

          <p className="text-gray-800 text-base sm:text-lg leading-relaxed mb-4 whitespace-pre-wrap">
            {post.content}
          </p>

          {post.images && (
            <div className="mb-4">
              <img
                src={post.images}
                alt=""
                className="w-full max-h-96 rounded-xl object-cover"
              />
            </div>
          )}

          <p className="text-sm text-gray-500 mb-4">
            {new Date(post.createdAt).toLocaleString("zh-CN", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>

          <div className="flex items-center gap-4 pt-4 border-t">
            <Button
              variant="ghost"
              size="sm"
              className={`gap-2 ${post.liked ? "text-pink-500" : "text-gray-500 hover:text-pink-500"}`}
              onClick={handleLike}
            >
              <Heart
                className={`h-5 w-5 ${post.liked ? "fill-pink-500" : ""}`}
              />
              <span>{post.liked ? "已喜欢" : "喜欢"}</span>
              <span>({post.likesCount})</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-gray-500 hover:text-blue-500"
            >
              <MessageCircle className="h-5 w-5" />
              <span>评论 ({comments.length})</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-gray-500 hover:text-green-500 ml-auto"
              onClick={handleShare}
            >
              <Share2 className="h-5 w-5" />
              <span className="hidden sm:inline">分享</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4 sm:p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            评论 ({comments.length})
          </h3>

          <form onSubmit={handleComment} className="mb-6">
            <div className="flex gap-3">
              <Avatar className="h-10 w-10 shrink-0">
                <AvatarFallback className="bg-orange-100 text-orange-600">
                  {user?.nickname?.[0] || user?.username?.[0] || "我"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 flex gap-2">
                <Input
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder={user ? "写下你的评论..." : "登录后即可评论"}
                  className="flex-1"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!commentContent.trim() || sending}
                  className="shrink-0"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </form>

          <div className="space-y-4">
            {comments.length === 0 ? (
              <div className="text-center py-6 text-gray-400">
                <MessageCircle className="h-8 w-8 mx-auto mb-2" />
                <p>还没有评论，快来抢沙发</p>
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment.id} className="flex gap-3">
                  <Link href={`/profile/${comment.author.id}`}>
                    <Avatar className="h-9 w-9 shrink-0">
                      <AvatarFallback className="text-sm bg-gray-100 text-gray-600">
                        {comment.author.nickname?.[0] || comment.author.username[0]}
                      </AvatarFallback>
                    </Avatar>
                  </Link>
                  <div className="flex-1">
                    <div className="bg-gray-50 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">
                          {comment.author.nickname || comment.author.username}
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatDate(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-gray-700 text-sm">{comment.content}</p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
