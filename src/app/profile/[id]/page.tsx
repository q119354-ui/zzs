"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Settings, Heart, PawPrint } from "lucide-react"

const demoProfiles: Record<string, { user: any; posts: any[]; pets: any[] }> = {
  "1": {
    user: { id: "1", username: "铲屎官小王", nickname: "小王", avatar: null, bio: "金毛爱好者，喜欢带豆豆去公园玩" },
    posts: [
      { id: "1", content: "今天带豆豆去了公园，它在草地上滚了好几圈，笑死我了！", createdAt: "2026-05-10T10:30:00Z" },
    ],
    pets: [
      { id: "1", name: "豆豆", species: "dog", breed: "金毛寻回犬", age: 3, photo: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=200&h=200&fit=crop" },
    ],
  },
  "2": {
    user: { id: "2", username: "猫奴日记", nickname: "猫奴", avatar: null, bio: "猫奴一枚，主子最大" },
    posts: [
      { id: "2", content: "奶茶今天终于愿意让我给它拍照了！", createdAt: "2026-05-09T15:20:00Z" },
    ],
    pets: [
      { id: "2", name: "奶茶", species: "cat", breed: "英国短毛猫", age: 2, photo: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200&h=200&fit=crop" },
    ],
  },
  "3": {
    user: { id: "3", username: "遛狗达人", nickname: "达人", avatar: null, bio: "每天遛狗，健康生活" },
    posts: [
      { id: "3", content: "新手养狗必看！旺财的日常护理经验分享...", createdAt: "2026-05-08T09:00:00Z" },
    ],
    pets: [
      { id: "3", name: "旺财", species: "dog", breed: "柴犬", age: 4, photo: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=200&h=200&fit=crop" },
    ],
  },
  "4": {
    user: { id: "4", username: "萌宠日记", nickname: "萌萌", avatar: null, bio: "记录小白成长的每一天" },
    posts: [
      { id: "5", content: "小白的第一次外出！", createdAt: "2026-05-06T18:30:00Z" },
    ],
    pets: [
      { id: "4", name: "小白", species: "cat", breed: "波斯猫", age: 1, photo: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=200&h=200&fit=crop" },
    ],
  },
  "5": {
    user: { id: "5", username: "柯基爱好者", nickname: "小柯", avatar: null, bio: "柯基小短腿，球球最可爱" },
    posts: [
      { id: "4", content: "带球球去了宠物咖啡厅！", createdAt: "2026-05-07T14:45:00Z" },
    ],
    pets: [
      { id: "5", name: "球球", species: "dog", breed: "柯基", age: 2, photo: "https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=200&h=200&fit=crop" },
    ],
  },
  "6": {
    user: { id: "6", username: "缅因猫奴", nickname: "猫奴2号", avatar: null, bio: "缅因猫爱好者" },
    posts: [
      { id: "6", content: "咪咪今天特别黏人！", createdAt: "2026-05-05T20:00:00Z" },
    ],
    pets: [
      { id: "6", name: "咪咪", species: "cat", breed: "缅因猫", age: 3, photo: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=200&h=200&fit=crop" },
    ],
  },
}

interface Props {
  params: Promise<{ id?: string }>
}

export default function ProfilePage({ params }: Props) {
  const { id } = require("react").use(params)
  const profileData = id ? demoProfiles[id] : null

  if (!id || !profileData) {
    return (
      <div className="container mx-auto py-8 px-4">
        <Card>
          <CardContent className="p-12 text-center">
            <PawPrint className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">用户不存在</p>
            <Link href="/">
              <Button>返回首页</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { user, posts, pets } = profileData

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex items-start gap-6">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-2xl">
                {user.nickname?.[0] || user.username[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <h1 className="text-2xl font-bold">{user.nickname || user.username}</h1>
                  <p className="text-gray-500">@{user.username}</p>
                </div>
                <Button variant="outline" size="sm">
                  <Settings className="h-4 w-4 mr-2" />
                  编辑资料
                </Button>
              </div>
              {user.bio && <p className="text-gray-600 mb-4">{user.bio}</p>}
              <div className="flex items-center gap-6 text-sm">
                <span><strong>{posts.length}</strong> 动态</span>
                <span><strong>0</strong> 粉丝</span>
                <span><strong>0</strong> 关注</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="posts">
        <TabsList className="mb-4">
          <TabsTrigger value="posts">动态</TabsTrigger>
          <TabsTrigger value="pets">宠物</TabsTrigger>
          <TabsTrigger value="likes">收藏</TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          <div className="space-y-4">
            {posts.map((post) => (
              <Card key={post.id}>
                <CardContent className="p-4">
                  <p className="text-gray-700">{post.content}</p>
                  <p className="text-sm text-gray-500 mt-2">
                    {new Date(post.createdAt).toLocaleDateString("zh-CN")}
                  </p>
                </CardContent>
              </Card>
            ))}
            {posts.length === 0 && (
              <p className="text-center text-gray-500 py-8">还没有发布动态</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="pets">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            {pets.map((pet) => (
              <Card key={pet.id} className="overflow-hidden">
                <div className="aspect-square bg-gray-100">
                  <img
                    src={pet.photo}
                    alt={pet.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <CardContent className="p-3">
                  <h3 className="font-medium">{pet.name}</h3>
                  <p className="text-sm text-gray-500">{pet.breed}</p>
                </CardContent>
              </Card>
            ))}
            {pets.length === 0 && (
              <div className="col-span-full">
                <Card>
                  <CardContent className="p-8 text-center">
                    <PawPrint className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">还没有添加宠物</p>
                    <Button className="mt-4">
                      <Plus className="h-4 w-4 mr-2" />
                      添加宠物
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="likes">
          <p className="text-center text-gray-500 py-8">暂无收藏</p>
        </TabsContent>
      </Tabs>
    </div>
  )
}
