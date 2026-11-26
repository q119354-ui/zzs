"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LogIn, Settings, Heart, Loader2, MapPin } from "lucide-react"
import { useAuthStore } from "@/stores/auth"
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
}

export default function MyProfilePage() {
  const { logout } = useAuthStore()
  const [data, setData] = useState<ProfileData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setLoading(true)
      try {
        const me = await api<{ id: string } | null>("/api/auth/me")
        if (!me) {
          if (!cancelled) setData(null)
          return
        }
        const profile = await api<ProfileData>(`/api/users/${me.id}`)
        if (!cancelled) setData(profile)
      } catch {
        if (!cancelled) setData(null)
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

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
      <div className="container mx-auto py-16 px-4 max-w-md">
        <Card>
          <CardContent className="p-8 text-center space-y-4">
            <p className="text-gray-600">登录后就能看到自己的主页、宠物和收藏啦</p>
            <div className="flex gap-3 justify-center">
              <Link href="/login">
                <Button>
                  <LogIn className="h-4 w-4 mr-2" />
                  去登录
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="outline">注册账号</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  const { user: profile, posts, pets, likedPets } = data
  const displayUser = profile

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
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button variant="outline" size="sm" className="flex-1 sm:flex-none" disabled title="资料编辑即将上线">
                    <Settings className="h-4 w-4 sm:mr-2" />
                    <span className="sm:hidden">编辑</span>
                    <span className="hidden sm:inline">编辑资料</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex-1 sm:flex-none text-gray-500"
                    onClick={() => {
                      logout()
                      document.cookie = "token=; path=/; max-age=0"
                      window.location.href = "/"
                    }}
                  >
                    退出登录
                  </Button>
                </div>
              </div>
              <p className="text-gray-600 text-sm sm:text-base mb-3 sm:mb-4">
                {profile.bio || "这个人很懒，什么都没有留下"}
              </p>
              {profile.location && (
                <p className="text-gray-500 text-xs sm:text-sm mb-2 flex items-center justify-center sm:justify-start gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.location}
                </p>
              )}
              <div className="flex items-center justify-center sm:justify-start gap-4 sm:gap-6 text-sm">
                <span><strong>{profile._count.posts}</strong> 动态</span>
                <span><strong>{profile._count.followers}</strong> 粉丝</span>
                <span><strong>{profile._count.following}</strong> 关注</span>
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
              <Card>
                <CardContent className="p-8 text-center text-gray-500">
                  还没有发布过动态，
                  <Link href="/posts" className="text-orange-500 hover:underline">去发一条</Link>
                </CardContent>
              </Card>
            ) : (
              posts.map((post) => (
                <Link key={post.id} href={`/posts/${post.id}`}>
                  <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4 sm:p-6">
                      <p className="text-gray-700 whitespace-pre-wrap mb-2 text-sm sm:text-base line-clamp-4">{post.content}</p>
                      <div className="flex items-center gap-3 sm:gap-4 text-xs sm:text-sm text-gray-500">
                        <span>{formatDate(post.createdAt)}</span>
                        <span className="flex items-center gap-1">
                          <Heart className="h-3 w-3" /> {post.likesCount}
                        </span>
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
            <Card>
              <CardContent className="p-8 text-center text-gray-500">还没有添加宠物档案</CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {pets.map((pet) => (
                <Card key={pet.id} className="overflow-hidden">
                  <div className="aspect-square relative bg-gray-100">
                    {pet.photo ? (
                      <img src={pet.photo} alt={pet.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        {pet.species === "dog" ? "🐶" : "🐱"}
                      </div>
                    )}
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
          )}
        </TabsContent>

        <TabsContent value="likes">
          {likedPets.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center text-gray-500">
                还没有收藏宠物，
                <Link href="/match" className="text-orange-500 hover:underline">去相亲角看看</Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              {likedPets.map((like) => (
                <Card key={like.id} className="overflow-hidden">
                  <div className="aspect-square relative bg-gray-100">
                    {like.targetPet.photo ? (
                      <img
                        src={like.targetPet.photo}
                        alt={like.targetPet.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-4xl">
                        {like.targetPet.species === "dog" ? "🐶" : "🐱"}
                      </div>
                    )}
                    <div className="absolute top-2 right-2">
                      <Heart className="h-4 w-4 sm:h-5 sm:w-5 fill-pink-500 text-pink-500" />
                    </div>
                  </div>
                  <CardContent className="p-3">
                    <h3 className="font-semibold text-sm sm:text-base truncate">{like.targetPet.name}</h3>
                    <p className="text-xs text-gray-500 truncate">{like.targetPet.breed}</p>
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
