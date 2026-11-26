"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Heart, Loader2, MapPin, PawPrint } from "lucide-react"
import { api, formatDate } from "@/lib/api"

interface ProfileData {
  user: {
    id: string
    username: string
    nickname: string | null
    avatar: string | null
    bio: string | null
    location: string | null
    createdAt: string
    _count: { posts: number; pets: number; followers: number; following: number }
  }
  posts: {
    id: string
    content: string
    createdAt: string
    likesCount: number
    _count: { comments: number; likes: number }
  }[]
  pets: {
    id: string
    name: string
    species: string
    breed: string
    age: number
    photo: string | null
  }[]
  likedPets: {
    id: string
    targetPet: { id: string; name: string; photo: string | null; breed: string; species: string }
  }[]
  isSelf: boolean
}

export default function ProfilePage() {
  const params = useParams()
  const id = params.id as string
  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      setLoading(true)
      try {
        const profile = await api<ProfileData>(`/api/users/${id}`)
        if (!cancelled) setData(profile)
      } catch {
        if (!cancelled) setData(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    if (id) load()
    return () => {
      cancelled = true
    }
  }, [id])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-500 gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        加载中...
      </div>
    )
  }

  if (!data) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-2xl">
        <Card>
          <CardContent className="p-12 text-center">
            <PawPrint className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">用户不存在</p>
            <Link href="/posts">
              <Button>去看看动态</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { user, posts, pets, likedPets } = data

  return (
    <div className="container mx-auto py-6 sm:py-8 px-4 max-w-4xl">
      <Card className="mb-4 sm:mb-6">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
            <Avatar className="h-16 w-16 sm:h-24 sm:w-24">
              <AvatarFallback className="text-xl sm:text-2xl">
                {user.nickname?.[0] || user.username[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 text-center sm:text-left w-full">
              <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-3 mb-2">
                <div>
                  <h1 className="text-xl sm:text-2xl font-bold">{user.nickname || user.username}</h1>
                  <p className="text-gray-500 text-sm">@{user.username}</p>
                </div>
                {data.isSelf && (
                  <Link href="/profile">
                    <Button variant="outline" size="sm">我的主页</Button>
                  </Link>
                )}
              </div>
              <p className="text-gray-600 text-sm sm:text-base mb-3">
                {user.bio || "这个人很懒，什么都没有留下"}
              </p>
              {user.location && (
                <p className="text-gray-500 text-xs sm:text-sm mb-2 flex items-center justify-center sm:justify-start gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {user.location}
                </p>
              )}
              <div className="flex items-center justify-center sm:justify-start gap-4 sm:gap-6 text-sm">
                <span><strong>{user._count.posts}</strong> 动态</span>
                <span><strong>{user._count.followers}</strong> 粉丝</span>
                <span><strong>{user._count.following}</strong> 关注</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="posts">
        <TabsList className="mb-4 w-full grid grid-cols-3">
          <TabsTrigger value="posts" className="text-xs sm:text-sm">动态 ({posts.length})</TabsTrigger>
          <TabsTrigger value="pets" className="text-xs sm:text-sm">宠物 ({pets.length})</TabsTrigger>
          <TabsTrigger value="likes" className="text-xs sm:text-sm">收藏 ({likedPets.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          <div className="space-y-3 sm:space-y-4">
            {posts.length === 0 ? (
              <p className="text-center text-gray-500 py-8">还没有发布动态</p>
            ) : (
              posts.map((post) => (
                <Link key={post.id} href={`/posts/${post.id}`}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 sm:p-6">
                      <p className="text-gray-700 whitespace-pre-wrap mb-2 text-sm sm:text-base line-clamp-4">{post.content}</p>
                      <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500">
                        <span>{formatDate(post.createdAt)}</span>
                        <span className="flex items-center gap-1"><Heart className="h-3 w-3" /> {post.likesCount}</span>
                        <span>评论 {post._count.comments}</span>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="pets">
          {pets.length === 0 ? (
            <p className="text-center text-gray-500 py-8">还没有添加宠物</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {pets.map((pet) => (
                <Card key={pet.id} className="overflow-hidden">
                  <div className="aspect-square bg-gray-100 relative">
                    {pet.photo ? (
                      <img src={pet.photo} alt={pet.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        {pet.species === "dog" ? "🐶" : "🐱"}
                      </div>
                    )}
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-medium">{pet.name}</h3>
                    <p className="text-sm text-gray-500">{pet.breed}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="likes">
          {likedPets.length === 0 ? (
            <p className="text-center text-gray-500 py-8">暂无收藏</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {likedPets.map((like) => (
                <Card key={like.id} className="overflow-hidden">
                  <div className="aspect-square bg-gray-100 relative">
                    {like.targetPet.photo ? (
                      <img src={like.targetPet.photo} alt={like.targetPet.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        {like.targetPet.species === "dog" ? "🐶" : "🐱"}
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <Heart className="h-5 w-5 fill-pink-500 text-pink-500" />
                    </div>
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-medium truncate">{like.targetPet.name}</h3>
                    <p className="text-sm text-gray-500 truncate">{like.targetPet.breed}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
