"use client"

import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MapPin, Clock, Users, ArrowLeft, PawPrint, Share2, Map } from "lucide-react"

const walkRoutes = [
  {
    id: "1",
    title: "朝阳公园遛宠路线",
    description: "绕湖一周，全程约3公里，风景优美，是狗狗们的天堂。沿途有多个休息区和水源补给点，非常适合中大型犬只活动。春季时湖畔樱花盛开，是拍照打卡的好去处。",
    author: { id: "1", name: "铲屎官小王", avatar: null },
    distance: "3.2km",
    duration: "45分钟",
    difficulty: "轻松",
    petsCount: 8,
    cover: "https://picsum.photos/seed/walk1/800/400"
  },
  {
    id: "2",
    title: "滨江步道宠物友好路线",
    description: "沿着滨江散步，欣赏江景，途中有多个宠物饮水点。步道全程铺设塑胶跑道，对宠物爪子友好。傍晚时分可以看到绝美日落，是主人和宠物共度美好时光的绝佳选择。",
    author: { id: "2", name: "遛狗达人", avatar: null },
    distance: "5km",
    duration: "1小时15分钟",
    difficulty: "中等",
    petsCount: 12,
    cover: "https://picsum.photos/seed/walk2/800/400"
  },
  {
    id: "3",
    title: "社区宠物乐园环线",
    description: "专为小型犬设计的路线，途中有多个休息区和宠物游乐设施。乐园内设有专门的宠物社交区，是让狗狗结识新朋友的好地方。路线安全舒适，非常适合初次外出遛宠的宠物和主人。",
    author: { id: "3", name: "萌宠日记", avatar: null },
    distance: "2km",
    duration: "30分钟",
    difficulty: "轻松",
    petsCount: 15,
    cover: "https://picsum.photos/seed/walk3/800/400"
  },
  {
    id: "4",
    title: "森林公园探险路线",
    description: "穿越森林小径，适合活泼好动的大型犬，探索自然的绝佳选择。林间空气清新，有丰富的植被和野生动物，让宠物体验真正的户外探险。路线有一定坡度，建议体力充沛的宠物参与。",
    author: { id: "4", name: "户外爱好者", avatar: null },
    distance: "6.5km",
    duration: "1小时30分钟",
    difficulty: "挑战",
    petsCount: 5,
    cover: "https://picsum.photos/seed/walk4/800/400"
  }
]

export default function RouteDetailPage() {
  const params = useParams()
  const router = useRouter()
  const routeId = params.id as string

  const route = walkRoutes.find((r) => r.id === routeId)

  const handleShare = async () => {
    if (route && navigator.share) {
      try {
        await navigator.share({
          title: route.title,
          text: `${route.title} - 距离 ${route.distance}，${route.duration}`,
          url: window.location.href,
        })
      } catch {
        // 用户取消分享
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert("链接已复制到剪贴板")
    }
  }

  if (!route) {
    return (
      <div className="container mx-auto py-6 sm:py-8 px-4 max-w-4xl">
        <Card>
          <CardContent className="p-8 sm:p-12 text-center">
            <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">路线不存在或已被删除</p>
            <Button onClick={() => router.push("/walk/routes")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回路线列表
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const difficultyColor = {
    "轻松": "bg-green-100 text-green-600",
    "中等": "bg-yellow-100 text-yellow-600",
    "挑战": "bg-red-100 text-red-600",
  }[route.difficulty]

  return (
    <div className="container mx-auto py-6 sm:py-8 px-4 max-w-4xl">
      {/* 返回按钮 */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => router.back()}
        className="mb-4 -ml-2"
      >
        <ArrowLeft className="h-4 w-4 mr-1" />
        返回
      </Button>

      {/* 封面图 */}
      <div className="aspect-video rounded-2xl overflow-hidden bg-gray-100 mb-6 shadow-lg">
        <img
          src={route.cover}
          alt={route.title}
          className="w-full h-full object-cover"
        />
      </div>

      {/* 标题和难度 */}
      <div className="flex items-start justify-between gap-4 mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold">{route.title}</h1>
        <span className={`px-3 py-1 rounded-full text-sm font-medium shrink-0 ${difficultyColor}`}>
          {route.difficulty}
        </span>
      </div>

      {/* 路线信息卡片 */}
      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="text-center p-3 bg-orange-50 rounded-xl">
              <MapPin className="h-5 w-5 mx-auto mb-1 text-orange-500" />
              <p className="text-xs sm:text-sm text-gray-500">距离</p>
              <p className="font-semibold text-orange-600">{route.distance}</p>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-xl">
              <Clock className="h-5 w-5 mx-auto mb-1 text-blue-500" />
              <p className="text-xs sm:text-sm text-gray-500">时长</p>
              <p className="font-semibold text-blue-600">{route.duration}</p>
            </div>
            <div className="text-center p-3 bg-pink-50 rounded-xl">
              <PawPrint className="h-5 w-5 mx-auto mb-1 text-pink-500" />
              <p className="text-xs sm:text-sm text-gray-500">宠物数</p>
              <p className="font-semibold text-pink-600">{route.petsCount}只</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 路线描述 */}
      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <Map className="h-5 w-5 text-orange-500" />
            路线介绍
          </h2>
          <p className="text-gray-700 leading-relaxed">{route.description}</p>
        </CardContent>
      </Card>

      {/* 发布者信息 */}
      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <Link href={`/profile/${route.author.id}`}>
            <div className="flex items-center gap-4 hover:bg-gray-50 -mx-2 px-2 py-2 rounded-xl transition-colors">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="text-lg bg-orange-100 text-orange-600">
                  {route.author.name[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{route.author.name}</p>
                <p className="text-sm text-gray-500">路线发布者</p>
              </div>
              <Button variant="outline" size="sm">
                查看主页
              </Button>
            </div>
          </Link>
        </CardContent>
      </Card>

      {/* 操作按钮 */}
      <div className="flex gap-3">
        <Button
          className="flex-1 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-md"
          onClick={() => router.push("/walk")}
        >
          <Map className="h-5 w-5 mr-2" />
          查看地图
        </Button>
        <Button
          variant="outline"
          className="flex-1 rounded-xl border-2 border-gray-200"
          onClick={handleShare}
        >
          <Share2 className="h-5 w-5 mr-2" />
          分享路线
        </Button>
      </div>
    </div>
  )
}
