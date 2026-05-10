"use client"

import { useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, Filter, Search } from "lucide-react"
import { Input } from "@/components/ui/input"

const demoPets = [
  {
    id: "1",
    name: "豆豆",
    species: "dog",
    breed: "金毛寻回犬",
    age: 3,
    gender: "male",
    personality: "活泼,友好,喜欢社交",
    photo: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop",
    owner: { id: "1", username: "铲屎官小王", nickname: "小王" },
  },
  {
    id: "2",
    name: "奶茶",
    species: "cat",
    breed: "英国短毛猫",
    age: 2,
    gender: "female",
    personality: "温顺,安静,爱撒娇",
    photo: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&h=400&fit=crop",
    owner: { id: "2", username: "猫奴日记", nickname: "猫奴" },
  },
  {
    id: "3",
    name: "旺财",
    species: "dog",
    breed: "柴犬",
    age: 4,
    gender: "male",
    personality: "独立,忠诚,有点倔",
    photo: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&h=400&fit=crop",
    owner: { id: "3", username: "遛狗达人", nickname: "达人" },
  },
  {
    id: "4",
    name: "小白",
    species: "cat",
    breed: "波斯猫",
    age: 1,
    gender: "female",
    personality: "优雅,好奇,爱玩",
    photo: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400&h=400&fit=crop",
    owner: { id: "4", username: "萌宠日记", nickname: "萌萌" },
  },
  {
    id: "5",
    name: "球球",
    species: "dog",
    breed: "柯基",
    age: 2,
    gender: "male",
    personality: "精力充沛,聪明,贪吃",
    photo: "https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=400&h=400&fit=crop",
    owner: { id: "5", username: "柯基爱好者", nickname: "小柯" },
  },
  {
    id: "6",
    name: "咪咪",
    species: "cat",
    breed: "缅因猫",
    age: 3,
    gender: "female",
    personality: "友好,温柔,体型大",
    photo: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=400&h=400&fit=crop",
    owner: { id: "6", username: "缅因猫奴", nickname: "猫奴2号" },
  },
]

export default function MatchPage() {
  const [likedPets, setLikedPets] = useState<Set<string>>(new Set())
  const [showAlert, setShowAlert] = useState<string | null>(null)

  const handleLike = (petId: string, petName: string) => {
    if (likedPets.has(petId)) return
    setLikedPets((prev) => new Set([...prev, petId]))
    setShowAlert(`${petName} 已加入心动列表`)
    setTimeout(() => setShowAlert(null), 3000)
  }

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
          <Input placeholder="搜索宠物..." className="pl-10 w-full" />
        </div>
        <Button variant="outline" className="sm:w-auto w-full">
          <Filter className="h-4 w-4 sm:mr-2" />
          <span className="sm:hidden">筛选</span>
          <span className="hidden sm:inline">筛选</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
        {demoPets.map((pet) => {
          const isLiked = likedPets.has(pet.id)
          return (
            <Link key={pet.id} href={`/match/${pet.id}`}>
              <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer h-full">
                <div className="aspect-square relative bg-gray-100">
                  <img
                    src={pet.photo}
                    alt={pet.name}
                    className="w-full h-full object-cover"
                  />
                  <div
                    className="absolute top-2 right-2 z-10"
                    onClick={(e) => {
                      e.preventDefault()
                      e.stopPropagation()
                      handleLike(pet.id, pet.name)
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
                  {pet.species === "cat" && (
                    <div className="absolute top-2 left-2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded-lg">
                      猫咪
                    </div>
                  )}
                  {pet.species === "dog" && (
                    <div className="absolute top-2 left-2 bg-orange-500 text-white text-xs px-2 py-0.5 rounded-lg">
                      狗狗
                    </div>
                  )}
                </div>
                <CardContent className="p-3 sm:p-4">
                  <div className="flex items-center justify-between mb-1 sm:mb-2">
                    <h3 className="font-bold text-base sm:text-lg">{pet.name}</h3>
                    <span className="text-xl sm:text-2xl">{pet.gender === "male" ? "♂" : "♀"}</span>
                  </div>
                  <p className="text-gray-600 text-xs sm:text-sm mb-2 sm:mb-3 truncate">{pet.breed}</p>
                  <div className="flex flex-wrap gap-1 mb-2 sm:mb-3">
                    <span className="text-xs bg-gray-100 px-2 py-0.5 sm:py-1 rounded">{pet.age}岁</span>
                    {pet.personality.split(",").slice(0, 2).map((tag, i) => (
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

      {demoPets.length === 0 && (
        <Card>
          <CardContent className="p-8 sm:p-12 text-center">
            <Heart className="h-10 w-10 sm:h-12 sm:w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">还没有宠物登记，快来添加你的萌宠吧</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
