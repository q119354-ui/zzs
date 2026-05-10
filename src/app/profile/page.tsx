"use client"

import { useAuthStore } from "@/stores/auth"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Settings, Heart, PawPrint } from "lucide-react"

const demoPosts = [
  {
    id: "1",
    content: "今天带豆豆去了公园，它在草地上滚了好几圈，笑死我了！",
    createdAt: "2026-05-10T10:30:00Z",
    likesCount: 42,
    _count: { comments: 8 },
  },
  {
    id: "3",
    content: "新手养狗必看！旺财的日常护理经验分享...",
    createdAt: "2026-05-08T09:00:00Z",
    likesCount: 156,
    _count: { comments: 23 },
  },
]

const demoPets = [
  {
    id: "1",
    name: "豆豆",
    species: "dog",
    breed: "金毛寻回犬",
    age: 3,
    photo: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=300&h=300&fit=crop",
  },
]

const demoLikes = [
  {
    id: "1",
    pet: { id: "2", name: "奶茶", breed: "英国短毛猫", photo: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=300&h=300&fit=crop" },
  },
  {
    id: "2",
    pet: { id: "4", name: "小白", breed: "波斯猫", photo: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=300&h=300&fit=crop" },
  },
]

export default function MyProfilePage() {
  const { user } = useAuthStore()

  // 如果已登录，显示用户信息；否则显示演示数据
  const displayUser = user || {
    id: "1",
    username: "铲屎官小王",
    nickname: "小王",
    avatar: null,
  }

  return (
    <div className="container mx-auto py-6 sm:py-8 px-4 max-w-4xl">
      <Card className="mb-4 sm:mb-6">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
            <Avatar className="h-16 w-16 sm:h-24 sm:w-24 mx-auto sm:mx-0">
              <AvatarFallback className="text-xl sm:text-2xl">
                {displayUser.nickname?.[0] || displayUser.username[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left w-full">
              <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-3 mb-2">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">{displayUser.nickname || displayUser.username}</h1>
                  <p className="text-gray-500 text-sm">@{displayUser.username}</p>
                </div>
                <Button variant="outline" size="sm" className="w-full sm:w-auto">
                  <Settings className="h-4 w-4 sm:mr-2" />
                  <span className="sm:hidden">编辑</span>
                  <span className="hidden sm:inline">编辑资料</span>
                </Button>
              </div>
              <p className="text-gray-600 text-sm sm:text-base mb-3 sm:mb-4">
                {user ? "这个人很懒，什么都没有留下" : "演示账号：铲屎官小王"}
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-4 sm:gap-6 text-sm">
                <span><strong>{demoPosts.length}</strong> 动态</span>
                <span><strong>0</strong> 粉丝</span>
                <span><strong>0</strong> 关注</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="posts">
        <TabsList className="mb-4 w-full grid grid-cols-3">
          <TabsTrigger value="posts" className="text-xs sm:text-sm">动态</TabsTrigger>
          <TabsTrigger value="pets" className="text-xs sm:text-sm">宠物</TabsTrigger>
          <TabsTrigger value="likes" className="text-xs sm:text-sm">收藏</TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          <div className="space-y-3 sm:space-y-4">
            {demoPosts.map((post) => (
              <Card key={post.id}>
                <CardContent className="p-4 sm:p-6">
                  <p className="text-gray-700 whitespace-pre-wrap mb-2 text-sm sm:text-base">{post.content}</p>
                  <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500">
                    <span>{new Date(post.createdAt).toLocaleDateString("zh-CN")}</span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-3 w-3" /> {post.likesCount}
                    </span>
                    <span>评论 {post._count.comments}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pets">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {demoPets.map((pet) => (
              <Card key={pet.id} className="overflow-hidden">
                <div className="aspect-square relative bg-gray-100">
                  <img
                    src={pet.photo}
                    alt={pet.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 left-2 bg-white/90 text-xs px-2 py-0.5 rounded-lg">
                    {pet.species === "dog" ? "🐶" : "🐱"}
                  </div>
                </div>
                <CardContent className="p-3">
                  <h3 className="font-semibold text-sm sm:text-base">{pet.name}</h3>
                  <p className="text-xs text-gray-500 truncate">{pet.breed} · {pet.age}岁</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="likes">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
            {demoLikes.map((like) => (
              <Card key={like.id} className="overflow-hidden">
                <div className="aspect-square relative bg-gray-100">
                  <img
                    src={like.pet.photo}
                    alt={like.pet.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <Heart className="h-4 w-4 sm:h-5 sm:w-5 fill-pink-500 text-pink-500" />
                  </div>
                </div>
                <CardContent className="p-3">
                  <h3 className="font-semibold text-sm sm:text-base truncate">{like.pet.name}</h3>
                  <p className="text-xs text-gray-500 truncate">{like.pet.breed}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
