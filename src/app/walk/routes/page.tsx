"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { MapPin, Plus, Clock, PawPrint, Loader2 } from "lucide-react"
import { api } from "@/lib/api"

interface RouteItem {
  id: string
  title: string
  location: string
  description: string | null
  distance: string | null
  duration: string | null
  difficulty: string | null
  cover: string | null
  createdAt: string
  author: { id: string; username: string; nickname: string | null; avatar: string | null }
}

export default function WalkRoutesPage() {
  const [routes, setRoutes] = useState<RouteItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await api<RouteItem[]>("/api/walk/routes?limit=50")
        if (!cancelled) setRoutes(data)
      } catch {
        if (!cancelled) setRoutes([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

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

      {loading ? (
        <div className="flex items-center justify-center py-20 text-gray-500 gap-2">
          <Loader2 className="h-5 w-5 animate-spin" />
          加载中...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {routes.map((route) => (
            <Link key={route.id} href={`/walk/routes/${route.id}`}>
              <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer h-full border-2 border-transparent hover:border-orange-200 bg-gradient-to-br from-white to-orange-50/50">
                <div className="aspect-video relative bg-gradient-to-br from-orange-100 to-rose-100">
                  {route.cover ? (
                    <img src={route.cover} alt={route.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-5xl">🐾</div>
                  )}
                  {route.difficulty && (
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm text-xs px-2 py-1 rounded-lg">
                      <span className={`font-medium ${
                        route.difficulty === "轻松" ? "text-green-600" :
                        route.difficulty === "中等" ? "text-yellow-600" :
                        "text-red-600"
                      }`}>
                        {route.difficulty}
                      </span>
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg mb-2">{route.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                    {route.description || route.location}
                  </p>

                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {route.distance || "—"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {route.duration || "—"}
                    </span>
                    <span className="flex items-center gap-1 truncate">
                      <PawPrint className="h-4 w-4 shrink-0" />
                      <span className="truncate">{route.location}</span>
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="text-xs">
                          {(route.author.nickname || route.author.username)[0]}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm text-gray-600">
                        {route.author.nickname || route.author.username}
                      </span>
                    </div>
                    <Button size="sm" variant="ghost" className="text-orange-500">查看详情</Button>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {!loading && routes.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <MapPin className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">暂无遛宠路线</p>
            <Button asChild>
              <Link href="/walk/routes/create">
                <Plus className="h-4 w-4 mr-2" />
                创建第一条路线
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
