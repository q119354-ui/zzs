"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Heart, MapPin, Calendar, Sparkles, Share2, ArrowLeft, User } from "lucide-react"

const demoPets = [
  {
    id: "1",
    name: "豆豆",
    species: "dog",
    breed: "金毛寻回犬",
    age: 3,
    gender: "male",
    personality: "活泼,友好,喜欢社交",
    health: "已绝育,疫苗齐全",
    description: "豆豆是一只非常友善的金毛，它喜欢和其他狗狗玩耍，也非常亲人。它每天都需要大量的运动来保持健康和快乐。豆豆特别喜欢游泳和捡球游戏。",
    photo: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&h=600&fit=crop",
    owner: { id: "1", username: "铲屎官小王", nickname: "小王", avatar: null },
  },
  {
    id: "2",
    name: "奶茶",
    species: "cat",
    breed: "英国短毛猫",
    age: 2,
    gender: "female",
    personality: "温顺,安静,爱撒娇",
    health: "已绝育,疫苗齐全",
    description: "奶茶是一只非常温顺的小猫咪，喜欢在阳光下打盹。它特别爱撒娇，每天都要蹭蹭主人才会开心。奶茶虽然安静，但偶尔也会疯狂跑酷。",
    photo: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&h=600&fit=crop",
    owner: { id: "2", username: "猫奴日记", nickname: "猫奴", avatar: null },
  },
  {
    id: "3",
    name: "旺财",
    species: "dog",
    breed: "柴犬",
    age: 4,
    gender: "male",
    personality: "独立,忠诚,有点倔",
    health: "健康,疫苗齐全",
    description: "旺财是一只典型的柴犬，性格独立但对主人非常忠诚。它有自己的想法，有时候会有点倔强，但这也是它的魅力所在。旺财最喜欢在公园里散步。",
    photo: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&h=600&fit=crop",
    owner: { id: "3", username: "遛狗达人", nickname: "达人", avatar: null },
  },
  {
    id: "4",
    name: "小白",
    species: "cat",
    breed: "波斯猫",
    age: 1,
    gender: "female",
    personality: "优雅,好奇,爱玩",
    health: "健康,疫苗齐全",
    description: "小白是一只优雅的波斯猫，有着雪白的毛发。它对一切都充满好奇，喜欢探索家里的每个角落。小白虽然年轻，但已经展现出优雅的气质。",
    photo: "https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=800&h=600&fit=crop",
    owner: { id: "4", username: "萌宠日记", nickname: "萌萌", avatar: null },
  },
  {
    id: "5",
    name: "球球",
    species: "dog",
    breed: "柯基",
    age: 2,
    gender: "male",
    personality: "精力充沛,聪明,贪吃",
    health: "已绝育,疫苗齐全",
    description: "球球是一只精力充沛的小柯基，虽然腿短但跑起来飞快。它非常聪明，学习指令很快。球球唯一的缺点就是太贪吃了，看到食物就会流口水。",
    photo: "https://images.unsplash.com/photo-1612536057832-2ff7ead58194?w=800&h=600&fit=crop",
    owner: { id: "5", username: "柯基爱好者", nickname: "小柯", avatar: null },
  },
  {
    id: "6",
    name: "咪咪",
    species: "cat",
    breed: "缅因猫",
    age: 3,
    gender: "female",
    personality: "友好,温柔,体型大",
    health: "已绝育,疫苗齐全",
    description: "咪咪是一只温柔的缅因猫，虽然体型大但性格非常温顺。它喜欢和人类互动，也和其他宠物相处融洽。咪咪的毛发需要定期打理，但这也是增进感情的好机会。",
    photo: "https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=800&h=600&fit=crop",
    owner: { id: "6", username: "缅因猫奴", nickname: "猫奴2号", avatar: null },
  },
]

export default function PetDetailPage() {
  const params = useParams()
  const router = useRouter()
  const petId = params.id as string
  const [isLiked, setIsLiked] = useState(false)

  const pet = demoPets.find((p) => p.id === petId)

  const handleLike = () => {
    if (!isLiked) {
      setIsLiked(true)
    }
  }

  const handleShare = async () => {
    if (pet && navigator.share) {
      try {
        await navigator.share({
          title: `${pet.name} - PawPal`,
          text: `来看看这只可爱的${pet.species === "cat" ? "猫咪" : "狗狗"} ${pet.name}！`,
          url: window.location.href,
        })
      } catch {
        // 用户取消分享
      }
    } else if (pet) {
      navigator.clipboard.writeText(window.location.href)
      alert("链接已复制到剪贴板")
    }
  }

  if (!pet) {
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
  const personalityTags = pet.personality.split(",").map((t) => t.trim()).filter(Boolean)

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
        <img
          src={pet.photo}
          alt={pet.name}
          className="w-full h-full object-cover"
        />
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
              <p className="font-semibold text-sm">{pet.health}</p>
            </div>
          </div>

          {personalityTags.length > 0 && (
            <div className="mb-4">
              <p className="text-sm text-gray-500 mb-2">性格特点</p>
              <div className="flex flex-wrap gap-2">
                {personalityTags.map((tag, i) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm"
                  >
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
            isLiked
              ? "bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
              : "bg-gradient-to-r from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500"
          } text-white shadow-md`}
          onClick={handleLike}
          disabled={isLiked}
        >
          <Heart className={`h-5 w-5 mr-2 ${isLiked ? "fill-white" : ""}`} />
          {isLiked ? "已心动" : "心动"}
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
