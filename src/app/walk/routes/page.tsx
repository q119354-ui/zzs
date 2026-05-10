"use client"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MapPin, Plus, Clock, PawPrint } from "lucide-react"

const walkRoutes = [
  {
    id: "1",
    title: "朝阳公园遛宠路线",
    description: "绕湖一周，全程约3公里，风景优美，是狗狗们的天堂",
    author: { name: "铲屎官小王", avatar: null },
    distance: "3.2km",
    duration: "45分钟",
    difficulty: "轻松",
    petsCount: 8,
    cover: "https://picsum.photos/seed/walk1/600/400"
  },
  {
    id: "2",
    title: "滨江步道宠物友好路线",
    description: "沿着滨江散步，欣赏江景，途中有多个宠物饮水点",
    author: { name: "遛狗达人", avatar: null },
    distance: "5km",
    duration: "1小时15分钟",
    difficulty: "中等",
    petsCount: 12,
    cover: "https://picsum.photos/seed/walk2/600/400"
  },
  {
    id: "3",
    title: "社区宠物乐园环线",
    description: "专为小型犬设计的路线，途中有多个休息区和宠物游乐设施",
    author: { name: "萌宠日记", avatar: null },
    distance: "2km",
    duration: "30分钟",
    difficulty: "轻松",
    petsCount: 15,
    cover: "https://picsum.photos/seed/walk3/600/400"
  },
  {
    id: "4",
    title: "森林公园探险路线",
    description: "穿越森林小径，适合活泼好动的大型犬，探索自然的绝佳选择",
    author: { name: "户外爱好者", avatar: null },
    distance: "6.5km",
    duration: "1小时30分钟",
    difficulty: "挑战",
    petsCount: 5,
    cover: "https://picsum.photos/seed/walk4/600/400"
  }
]

export default function WalkRoutesPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">遛宠路线</h1>
          <p className="text-gray-600">发现精彩遛宠路线，分享你的遛宠足迹</p>
        </div>
        <Button asChild>
          <Link href="/walk/routes/create">
            <Plus className="h-4 w-4 mr-2" />
            创建路线
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {walkRoutes.map((route) => (
          <Link key={route.id} href={`/walk/routes/${route.id}`}>
            <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer h-full border-2 border-transparent hover:border-orange-200 bg-gradient-to-br from-white to-orange-50/50">
              <div className="aspect-video relative bg-gray-100">
                <img
                  src={route.cover}
                  alt={route.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-xs px-2 py-1 rounded-lg">
                  <span className={`font-medium ${
                    route.difficulty === '轻松' ? 'text-green-600' :
                    route.difficulty === '中等' ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {route.difficulty}
                  </span>
                </div>
              </div>
              <CardContent className="p-4">
                <h3 className="font-semibold text-lg mb-2">{route.title}</h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">{route.description}</p>

                <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {route.distance}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    {route.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <PawPrint className="h-4 w-4" />
                    {route.petsCount}只
                  </span>
                </div>

                <div className="flex items-center justify-between pt-3 border-t">
                  <div className="flex items-center gap-2">
                    <Avatar className="h-6 w-6">
                      <AvatarFallback className="text-xs">
                        {route.author.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-sm text-gray-600">{route.author.name}</span>
                  </div>
                  <Button size="sm" variant="ghost" className="text-orange-500">查看详情</Button>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {walkRoutes.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">暂无遛宠路线</p>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              创建第一条路线
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
