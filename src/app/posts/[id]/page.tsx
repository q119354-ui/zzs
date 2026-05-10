"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Heart, MessageCircle, Share2, ArrowLeft, Send } from "lucide-react"

const demoPosts = [
  {
    id: "1",
    content: "今天带豆豆去了公园，它在草地上滚了好几圈，笑死我了！还认识了一只可爱的小柴犬，两个小家伙玩得特别开心。",
    images: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&h=600&fit=crop",
    likesCount: 42,
    createdAt: "2026-05-10T10:30:00Z",
    author: { id: "1", username: "铲屎官小王", nickname: "小王", avatar: null },
    _count: { comments: 8, likes: 42 },
  },
  {
    id: "2",
    content: "奶茶今天终于愿意让我给它拍照了！平时都不配合，今天阳光正好，它窝在窗台上晒太阳的样子太可爱了。",
    images: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&h=600&fit=crop",
    likesCount: 78,
    createdAt: "2026-05-09T15:20:00Z",
    author: { id: "2", username: "猫奴日记", nickname: "猫奴", avatar: null },
    _count: { comments: 15, likes: 78 },
  },
  {
    id: "3",
    content: "新手养狗必看！旺财的日常护理经验分享：\n1. 每天至少遛两次\n2. 定期刷牙\n3. 每月驱虫\n4. 注意饮食均衡\n\n养狗真的需要很多耐心，但看着它健康成长，一切都值得！",
    images: null,
    likesCount: 156,
    createdAt: "2026-05-08T09:00:00Z",
    author: { id: "3", username: "遛狗达人", nickname: "达人", avatar: null },
    _count: { comments: 23, likes: 156 },
  },
  {
    id: "4",
    content: "带球球去了宠物咖啡厅！它遇到了好多小伙伴，玩得特别开心。不过回来之后就趴在地上不想动了，果然小短腿精力消耗得特别快。",
    images: "https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=800&h=600&fit=crop",
    likesCount: 89,
    createdAt: "2026-05-07T14:45:00Z",
    author: { id: "5", username: "柯基爱好者", nickname: "小柯", avatar: null },
    _count: { comments: 12, likes: 89 },
  },
  {
    id: "5",
    content: "小白的第一次外出！虽然是只胆小的猫咪，但今天表现得很勇敢，在航空箱里一直好奇地往外看。下次尝试带它去草坪上走走。",
    images: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800&h=600&fit=crop",
    likesCount: 203,
    createdAt: "2026-05-06T18:30:00Z",
    author: { id: "4", username: "萌宠日记", nickname: "萌萌", avatar: null },
    _count: { comments: 31, likes: 203 },
  },
]

const demoComments = [
  {
    id: "1",
    content: "太可爱了！想rua！",
    createdAt: "2026-05-10T11:00:00Z",
    author: { id: "2", username: "猫奴日记", nickname: "猫奴", avatar: null },
  },
  {
    id: "2",
    content: "我家宠物也超喜欢去公园！",
    createdAt: "2026-05-10T11:30:00Z",
    author: { id: "3", username: "遛狗达人", nickname: "达人", avatar: null },
  },
  {
    id: "3",
    content: "这是什么神仙宠物啊",
    createdAt: "2026-05-10T12:00:00Z",
    author: { id: "4", username: "萌宠日记", nickname: "萌萌", avatar: null },
  },
]

export default function PostDetailPage() {
  const params = useParams()
  const router = useRouter()
  const postId = params.id as string
  const [commentContent, setCommentContent] = useState("")
  const [isLiked, setIsLiked] = useState(false)
  const [comments, setComments] = useState(demoComments)

  const post = demoPosts.find((p) => p.id === postId)

  const handleLike = () => {
    if (!isLiked) {
      setIsLiked(true)
    }
  }

  const handleShare = async () => {
    if (post && navigator.share) {
      try {
        await navigator.share({
          title: `${post.author.nickname || post.author.username}的动态`,
          text: post.content.slice(0, 50) + "...",
          url: window.location.href,
        })
      } catch {
        // 用户取消分享
      }
    } else if (post) {
      navigator.clipboard.writeText(window.location.href)
      alert("链接已复制到剪贴板")
    }
  }

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!commentContent.trim()) return
    const newComment = {
      id: Date.now().toString(),
      content: commentContent,
      createdAt: new Date().toISOString(),
      author: { id: "current", username: "当前用户", nickname: "我", avatar: null },
    }
    setComments([...comments, newComment])
    setCommentContent("")
  }

  if (!post) {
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
              className={`gap-2 ${isLiked ? "text-pink-500" : "text-gray-500 hover:text-pink-500"}`}
              onClick={handleLike}
              disabled={isLiked}
            >
              <Heart
                className={`h-5 w-5 ${isLiked ? "fill-pink-500" : ""}`}
              />
              <span>{isLiked ? "已喜欢" : "喜欢"}</span>
              <span>({post.likesCount + (isLiked ? 1 : 0)})</span>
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
                  我
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 flex gap-2">
                <Input
                  value={commentContent}
                  onChange={(e) => setCommentContent(e.target.value)}
                  placeholder="写下你的评论..."
                  className="flex-1"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!commentContent.trim()}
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
                          {new Date(comment.createdAt).toLocaleDateString("zh-CN")}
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
