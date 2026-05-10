"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, MessageCircle, Share2, Plus } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

const demoPosts = [
  {
    id: "1",
    content: "今天带豆豆去了公园，它在草地上滚了好几圈，笑死我了！还认识了一只可爱的小柴犬，两个小家伙玩得特别开心。",
    images: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400,h=400&fit=crop",
    likesCount: 42,
    createdAt: "2026-05-10T10:30:00Z",
    author: { id: "1", username: "铲屎官小王", nickname: "小王", avatar: null },
    _count: { comments: 8, likes: 42 },
  },
  {
    id: "2",
    content: "奶茶今天终于愿意让我给它拍照了！平时都不配合，今天阳光正好，它窝在窗台上晒太阳的样子太可爱了。",
    images: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400,h=400&fit=crop",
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
    images: "https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=400,h=400&fit=crop",
    likesCount: 89,
    createdAt: "2026-05-07T14:45:00Z",
    author: { id: "5", username: "柯基爱好者", nickname: "小柯", avatar: null },
    _count: { comments: 12, likes: 89 },
  },
  {
    id: "5",
    content: "小白的第一次外出！虽然是只胆小的猫咪，但今天表现得很勇敢，在航空箱里一直好奇地往外看。下次尝试带它去草坪上走走。",
    images: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400,h=400&fit=crop",
    likesCount: 203,
    createdAt: "2026-05-06T18:30:00Z",
    author: { id: "4", username: "萌宠日记", nickname: "萌萌", avatar: null },
    _count: { comments: 31, likes: 203 },
  },
]

export default function PostsPage() {
  const [dialogOpen, setDialogOpen] = useState(false)
  const [postContent, setPostContent] = useState("")
  const [posts, setPosts] = useState(demoPosts)
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set())

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!postContent.trim()) return
    const newPost = {
      id: Date.now().toString(),
      content: postContent,
      images: null,
      likesCount: 0,
      createdAt: new Date().toISOString(),
      author: { id: "1", username: "当前用户", nickname: "我", avatar: null },
      _count: { comments: 0, likes: 0 },
    }
    setPosts([newPost, ...posts])
    setPostContent("")
    setDialogOpen(false)
  }

  const handleLike = (postId: string) => {
    setPosts(posts.map(post =>
      post.id === postId
        ? { ...post, likesCount: post.likesCount + 1 }
        : post
    ))
    setLikedPosts(prev => new Set([...prev, postId]))
  }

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
                disabled={!postContent.trim()}
              >
                发布
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="mb-6">
        <Input placeholder="搜索动态..." className="max-w-md" />
      </div>

      <div className="space-y-4">
        {posts.map((post) => (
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
                          {new Date(post.createdAt).toLocaleDateString("zh-CN")}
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
                        className={`gap-1 text-gray-500 hover:text-pink-500 -ml-3 ${likedPosts.has(post.id) ? "text-pink-500" : ""}`}
                        onClick={(e) => {
                          e.preventDefault()
                          if (!likedPosts.has(post.id)) {
                            handleLike(post.id)
                          }
                        }}
                      >
                        <Heart
                          className="h-4 w-4"
                          fill={likedPosts.has(post.id) ? "currentColor" : "none"}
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
    </div>
  )
}
