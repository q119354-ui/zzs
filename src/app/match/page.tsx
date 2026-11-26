"use client"

import { useCallback, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, Search, Loader2 } from "lucide-react"
import { Input } from "@/components/ui/input"
import { useAuthStore } from "@/stores/auth"
import { api } from "@/lib/api"

interface PetItem {
  id: string
  name: string
  species: string
  breed: string
  age: number
  gender: string
  personality: string | null
  photo: string | null
  liked: boolean
  owner: { id: string; username: string; nickname: string | null; location: string | null }
}

export default function MatchPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [pets, setPets] = useState<PetItem[]>([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState("")
  const [showAlert, setShowAlert] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api<PetItem[]>("/api/matches?limit=60")
      setPets(data)
    } catch {
      setPets([])
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const flash = (text: string) => {
    setShowAlert(text)
    setTimeout(() => setShowAlert(null), 2500)
  }

  const handleLike = async (pet: PetItem) => {
    if (!user) {
      router.push("/login")
      return
    }

    const nextLiked = !pet.liked
    setPets((prev) => prev.map((p) => (p.id === pet.id ? { ...p, liked: nextLiked } : p)))

    try {
      const res = await api<{ liked: boolean }>("/api/matches/create", {
        method: "POST",
        body: JSON.stringify({ petId: pet.id }),
      })
      setPets((prev) => prev.map((p) => (p.id === pet.id ? { ...p, liked: res.liked } : p)))
      flash(res.liked ? `${pet.name} 已加入心动列表` : `${pet.name} 已取消收藏`)
    } catch (err) {
      setPets((prev) => prev.map((p) => (p.id === pet.id ? { ...p, liked: !nextLiked } : p)))
      flash(err instanceof Error ? err.message : "操作失败")
    }
  }

  const visiblePets = keyword.trim()
    ? pets.filter(
        (pet) =>
          pet.name.includes(keyword.trim()) ||
          pet.breed.includes(keyword.trim()) ||
          (pet.personality || "").includes(keyword.trim())
      )
    : pets

  return (
    <div className="container mx-auto py-6 sm:py-8 px-4">
      {showAlert && (
        <div className="fixed top-16 sm:top-20 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-pink-500 to-rose-500 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-full shadow-lg text-sm font-medium animate-in fade-in slide-in-from-top-2">
          {showAlert}
        </div>
      )}

      <div className="flex items-start justify-between mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">宠物相亲</h1>
          <p className="text-sm sm:text-base text-gray-600">为你的毛孩子寻找心仪的伴侣</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="搜索宠物名字、品种或性格..."
            className="pl-10 w-full"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-500 gap-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          加载中...
        </div>
      ) : (
        <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {visiblePets.map((pet) => {
            const isLiked = pet.liked
            return (
              <Link key={pet.id} href={`/match/${pet.id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <div className="aspect-square relative bg-gray-100">
                    {pet.photo ? (
                      <img src={pet.photo} alt={pet.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-6xl">
                        {pet.species === "dog" ? "🐶" : "🐱"}
                      </div>
                    )}
                    <div
                      className="absolute top-2 right-2 z-10"
                      onClick={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        handleLike(pet)
                      }}
                    >
                      <Button
                        size="icon"
                        variant="secondary"
                        className={`rounded-full bg-white/90 hover:bg-white transition-colors ${
                          isLiked ? "ring-2 ring-pink-400" : ""
                        }`}
                      >
                        <Heart
                          className={`h-4 w-4 sm:h-5 sm:w-5 ${
                            isLiked ? "fill-pink-500 text-pink-500" : "text-pink-500"
                          }`}
                        />
                      </Button>
                    </div>
                    <div
                      className={`absolute top-2 left-2 text-white text-xs px-2 py-0.5 rounded-lg ${
                        pet.species === "cat" ? "bg-blue-500" : "bg-orange-500"
                      }`}
                    >
                      {pet.species === "cat" ? "猫咪" : "狗狗"}
                    </div>
                  </div>
                  <CardContent className="p-3 sm:p-4">
                    <div className="flex items-center justify-between mb-1 sm:mb-2">
                      <h3 className="font-bold text-base sm:text-lg">{pet.name}</h3>
                      <span className="text-xl sm:text-2xl">{pet.gender === "male" ? "♂" : "♀"}</span>
                    </div>
                    <p className="text-gray-600 text-xs sm:text-sm mb-2 sm:mb-3 truncate">{pet.breed}</p>
                    <div className="flex flex-wrap gap-1 mb-2 sm:mb-3">
                      <span className="text-xs bg-gray-100 px-2 py-0.5 sm:py-1 rounded">{pet.age}岁</span>
                      {(pet.personality || "")
                        .split(",")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((tag, i) => (
                          <span
                            key={i}
                            className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 sm:py-1 rounded"
                          >
                            {tag.trim()}
                          </span>
                        ))}
                    </div>
                    <div className="flex items-center gap-2">
                      <Avatar className="h-5 w-5 sm:h-6 sm:w-6">
                        <AvatarFallback className="text-xs">
                          {pet.owner.nickname?.[0] || pet.owner.username[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs sm:text-sm text-gray-500 truncate">
                        {pet.owner.nickname || pet.owner.username}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}

      {!loading && visiblePets.length === 0 && (
        <Card>
          <CardContent className="p-8 sm:p-12 text-center">
            <Heart className="h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">
              {keyword ? "没有找到匹配的宠物" : "还没有宠物登记，快来添加你的萌宠吧"}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
