"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { ArrowLeft, MapPin, Clock, PawPrint, Check } from "lucide-react"
import { useAuthStore } from "@/stores/auth"
import { api } from "@/lib/api"

const difficulties = [
  { value: "easy", label: "轻松", description: "适合散步遛宠，路线平坦" },
  { value: "medium", label: "中等", description: "有一定运动量，需要一定体力" },
  { value: "hard", label: "挑战", description: "需要较强体力和耐力" },
]

export default function CreateRoutePage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [title, setTitle] = useState("")
  const [location, setLocation] = useState("")
  const [description, setDescription] = useState("")
  const [difficulty, setDifficulty] = useState("")
  const [distance, setDistance] = useState("")
  const [duration, setDuration] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) {
      router.push("/login")
      return
    }

    if (!title.trim() || !location.trim() || !difficulty) {
      alert("请填写完整信息")
      return
    }

    setIsSubmitting(true)

    try {
      const item = await api<{ id: string }>("/api/walk/routes", {
        method: "POST",
        body: JSON.stringify({
          title: title.trim(),
          location: location.trim(),
          description: description.trim() || null,
          difficulty: difficulties.find((d) => d.value === difficulty)?.label || null,
          distance: distance.trim() || null,
          duration: duration.trim() || null,
        }),
      })
      router.push(`/walk/routes/${item.id}`)
      router.refresh()
    } catch (err) {
      alert(err instanceof Error ? err.message : "创建失败")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="container mx-auto py-6 sm:py-8 px-4 max-w-2xl">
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

      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2">创建遛宠路线</h1>
        <p className="text-gray-600">分享你发现的精彩遛宠路线</p>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="mb-4">
          <CardContent className="p-4 sm:p-6 space-y-5">
            {/* 标题 */}
            <div>
              <Label htmlFor="title" className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-orange-500" />
                路线名称
              </Label>
              <Input
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例如：朝阳公园遛宠路线"
                required
              />
            </div>

            {/* 地点 */}
            <div>
              <Label htmlFor="location" className="flex items-center gap-2 mb-2">
                <MapPin className="h-4 w-4 text-blue-500" />
                详细地址
              </Label>
              <Input
                id="location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="例如：北京市朝阳区朝阳公园"
                required
              />
            </div>

            {/* 难度选择 */}
            <div>
              <Label className="flex items-center gap-2 mb-3">
                <PawPrint className="h-4 w-4 text-pink-500" />
                难度等级
              </Label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {difficulties.map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setDifficulty(item.value)}
                    className={`p-4 rounded-xl border-2 transition-all text-left ${
                      difficulty === item.value
                        ? "border-orange-500 bg-orange-50"
                        : "border-gray-200 hover:border-orange-200"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold">{item.label}</span>
                      {difficulty === item.value && (
                        <Check className="h-5 w-5 text-orange-500" />
                      )}
                    </div>
                    <p className="text-xs text-gray-500">{item.description}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* 距离与时长 */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="distance" className="flex items-center gap-2 mb-2">
                  <MapPin className="h-4 w-4 text-purple-500" />
                  路线长度
                </Label>
                <Input
                  id="distance"
                  value={distance}
                  onChange={(e) => setDistance(e.target.value)}
                  placeholder="例如：3.2km"
                />
              </div>
              <div>
                <Label htmlFor="duration" className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-amber-500" />
                  预计时长
                </Label>
                <Input
                  id="duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="例如：45分钟"
                />
              </div>
            </div>

            {/* 路线描述 */}
            <div>
              <Label htmlFor="description" className="flex items-center gap-2 mb-2">
                <Clock className="h-4 w-4 text-green-500" />
                路线介绍
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="描述这条路线的特点、沿途风景、注意事项等..."
                rows={5}
                className="resize-none"
              />
            </div>
          </CardContent>
        </Card>

        {/* 提交按钮 */}
        <Button
          type="submit"
          className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white shadow-md py-6 text-lg font-medium"
          disabled={isSubmitting || !title.trim() || !location.trim() || !difficulty}
        >
          {isSubmitting ? (
            "创建中..."
          ) : (
            <>
              <MapPin className="h-5 w-5 mr-2" />
              创建路线
            </>
          )}
        </Button>
      </form>
    </div>
  )
}
