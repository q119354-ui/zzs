"use client"

import { useCallback, useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MapPin, Clock, ArrowLeft, PawPrint, Share2, Map, Loader2 } from "lucide-react"
import { api, formatDate } from "@/lib/api"

interface RouteDetail {
  id: string
  title: string
  location: string
  description: string | null
  distance: string | null
  duration: string | null
  difficulty: string | null
  cover: string | null
  latitude: number | null
  longitude: number | null
  createdAt: string
  author: { id: string; username: string; nickname: string | null; avatar: string | null }
}

const difficultyStyle: Record<string, string> = {
  轻松: "bg-green-100 text-green-600",
  中等: "bg-yellow-100 text-yellow-600",
  挑战: "bg-red-100 text-red-600",
}

export default function RouteDetailPage() {
  const params = useParams()
  const router = useRouter()
  const routeId = params.id as string

  const [route, setRoute] = useState<RouteDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api<RouteDetail>(`/api/walk/routes/${routeId}`)
      setRoute(data)
    } catch {
      setNotFound(true)
    } finally {
      setLoading(false)
    }
  }, [routeId])

  useEffect(() => {
    load()
  }, [load])

  const handleShare = async () => {
    if (!route) return
    if (navigator.share) {
      try {
        await navigator.share({
          title: route.title,
          text: `${route.title} - 距离 ${route.distance || "未知"}，${route.duration || "未知"}`,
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

  if (notFound || !route) {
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

  const difficultyColor =
    difficultyStyle[route.difficulty || ""] || "bg-gray-100 text-gray-600"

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

      <div className="aspect-video rounded-2xl overflow-hidden bg-gradient-to-br from-orange-100 to-rose-100 mb-6 shadow-lg">
        {route.cover ? (
          <img src={route.cover} alt={route.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">🐾</div>
        )}
      </div>

      <div className="flex items-start justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">{route.title}</h1>
          <p className="text-gray-500 text-sm mt-1 flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            {route.location}
          </p>
        </div>
        {route.difficulty && (
          <span className={`px-3 py-1 rounded-full text-sm font-medium shrink-0 ${difficultyColor}`}>
            {route.difficulty}
          </span>
        )}
      </div>

      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="text-center p-3 bg-orange-50 rounded-xl">
              <MapPin className="h-5 w-5 mx-auto mb-1 text-orange-500" />
              <p className="text-xs sm:text-sm text-gray-500">距离</p>
              <p className="font-semibold text-orange-600">{route.distance || "—"}</p>
            </div>
            <div className="text-center p-3 bg-blue-50 rounded-xl">
              <Clock className="h-5 w-5 mx-auto mb-1 text-blue-500" />
              <p className="text-xs sm:text-sm text-gray-500">时长</p>
              <p className="font-semibold text-blue-600">{route.duration || "—"}</p>
            </div>
            <div className="text-center p-3 bg-pink-50 rounded-xl">
              <PawPrint className="h-5 w-5 mx-auto mb-1 text-pink-500" />
              <p className="text-xs sm:text-sm text-gray-500">发布</p>
              <p className="font-semibold text-pink-600 text-sm">{formatDate(route.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <h2 className="font-semibold mb-3 flex items-center gap-2">
            <Map className="h-5 w-5 text-orange-500" />
            路线介绍
          </h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {route.description || "这条路线还没有详细描述。"}
          </p>
        </CardContent>
      </Card>

      <Card className="mb-4">
        <CardContent className="p-4 sm:p-6">
          <Link href={`/profile/${route.author.id}`}>
            <div className="flex items-center gap-4 hover:bg-gray-50 -mx-2 px-2 py-2 rounded-xl transition-colors">
              <Avatar className="h-12 w-12">
                <AvatarFallback className="text-lg bg-orange-100 text-orange-600">
                  {(route.author.nickname || route.author.username)[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="font-semibold">{route.author.nickname || route.author.username}</p>
                <p className="text-sm text-gray-500">路线发布者</p>
              </div>
              <Button variant="outline" size="sm">查看主页</Button>
            </div>
          </Link>
        </CardContent>
      </Card>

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
