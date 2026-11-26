"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, MapPin, Calendar, Sparkles, Share2, ArrowLeft, User, Loader2 } from "lucide-react"
import { useAuthStore } from "@/stores/auth"
import { api } from "@/lib/api"

interface PetDetail {
  id: string
  name: string
  species: string
  breed: string
  age: number
  gender: string
  personality: string | null
  health: string | null
  description: string | null
  photo: string | null
  liked: boolean
  owner: { id: string; username: string; nickname: string | null; avatar: string | null }
}

export default function PetDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { user } = useAuthStore()
  const petId = params.id as string

  const [pet, setPet] = useState<PetDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api<PetDetail>(`/api/pets/${petId}`)
      setPet(data)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }, [petId])

  useEffect(() => {
    load()
  }, [load])

  const handleLike = async () => {
    if (!pet) return
    if (!user) {
      router.push("/login")
      return
    }
    const nextLiked = !pet.liked
    setPet({ ...pet, liked: nextLiked })
    try {
      const res = await api<{ liked: boolean }>("/api/matches/create", {
        method: "POST",
        body: JSON.stringify({ petId: pet.id }),
      })
      setPet((prev) => (prev ? { ...prev, liked: res.liked } : prev))
    } catch {
      setPet((prev) => (prev ? { ...prev, liked: !nextLiked } : prev))
    }
  }

  const handleShare = async () => {
    if (!pet) return
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${pet.name} - PawPal`,
          text: `来看看这只可爱的${pet.species === "cat" ? "猫咪" : "狗狗"} ${pet.name}！`,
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

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24 text-gray-500 gap-2">
        <Loader2 className="h-5 w-5 animate-spin" />
        加载中...
      </div>
    )
  }

  if (notFound || !pet) {
    return (
      <div className="container mx-auto py-6 sm:py-8 px-4 max-w-4xl">
        <Card>
          <CardContent className="p-8 sm:p-12 text-center">
            <p className="text-gray-500 mb-4">宠物不存在或已被删除</p>
            <Button onClick={() => router.back()}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const isCat = pet.species === "cat"
  const personalityTags = (pet.personality || "")
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean)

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

      <div className="aspect-square sm:aspect-video max-h-[400px] sm:max-h-[500px] rounded-2xl overflow-hidden bg-gray-100 mb-6">
        {pet.photo ? (
          <img src={pet.photo} alt={pet.name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-8xl">
            {isCat ? "🐱" : "🐶"}
          </div>
        )}
      </div>

      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-2xl sm:text-3xl font-bold">{pet.name}</h1>
                <span className="text-3xl">{pet.gender === "male" ? "♂" : "♀"}</span>
              </div>
              <p className="text-gray-600">{pet.breed}</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              isCat ? "bg-blue-100 text-blue-600" : "bg-orange-100 text-orange-600"
            }`}>
              {isCat ? "猫咪" : "狗狗"}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4">
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <Calendar className="h-5 w-5 mx-auto mb-1 text-gray-400" />
              <p className="text-sm text-gray-500">年龄</p>
              <p className="font-semibold">{pet.age}岁</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <Sparkles className="h-5 w-5 mx-auto mb-1 text-gray-400" />
              <p className="text-sm text-gray-500">性别</p>
              <p className="font-semibold">{pet.gender === "male" ? "公" : "母"}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <Heart className="h-5 w-5 mx-auto mb-1 text-gray-400" />
              <p className="text-sm text-gray-500">品种</p>
              <p className="font-semibold text-sm truncate">{pet.breed.split(" ")[0]}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-3 text-center">
              <MapPin className="h-5 w-5 mx-auto mb-1 text-gray-400" />
              <p className="text-sm text-gray-500">健康</p>
              <p className="font-semibold text-sm">{pet.health || "未填写"}</p>
            </div>
          </div>

          {personalityTags.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">性格特点</p>
              <div className="flex flex-wrap gap-2">
                {personalityTags.map((tag, i) => (
                  <span key={i} className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {pet.description && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">简介</p>
              <p className="text-gray-700">{pet.description}</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <Link href={`/profile/${pet.owner.id}`}>
            <div className="flex items-center gap-4 hover:bg-gray-50 -mx-2 px-2 py-2 rounded-xl transition-colors">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="text-lg bg-orange-100 text-orange-600">
                  {pet.owner.nickname?.[0] || pet.owner.username[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{pet.owner.nickname || pet.owner.username}</p>
                <p className="text-sm text-gray-500">@{pet.owner.username}</p>
              </div>
              <Button variant="outline" size="sm">
                <User className="h-4 w-4 mr-1" />
                查看主页
              </Button>
            </div>
          </Link>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button
          className={`flex-1 rounded-xl ${
            pet.liked
              ? "bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
              : "bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500"
          } text-white shadow-md`}
          onClick={handleLike}
        >
          <Heart className={`h-5 w-5 mr-2 ${pet.liked ? "fill-white" : ""}`} />
          {pet.liked ? "已心动（点击取消）" : "心动"}
        </Button>
        <Button
          variant="outline"
          className="flex-1 rounded-xl border-2 border-gray-200"
          onClick={handleShare}
        >
          <Share2 className="h-5 w-5 mr-2" />
          分享
        </Button>
      </div>
    </div>
  )
}
