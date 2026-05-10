import Link from "next/link"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { PawPrint, Heart, Map, Route as RouteIcon } from "lucide-react"
import { AISearchBar } from "@/components/ai-chat"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 via-orange-50 to-rose-50">
      <div className="container mx-auto py-6 sm:py-8 px-4">
        {/* 欢迎区域 */}
        <section className="mb-8 sm:mb-10 text-center relative">
          {/* 装饰元素 */}
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-48 sm:w-64 h-48 sm:h-64 bg-gradient-to-br from-orange-200/30 to-rose-200/30 rounded-full blur-3xl -z-10" />

          <div className="inline-flex items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-rose-400 p-3 sm:p-5 mb-4 sm:mb-6 shadow-lg shadow-orange-200/50">
            <PawPrint className="h-10 w-10 sm:h-14 sm:w-14 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-2 sm:mb-3 bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-transparent">
            欢迎来到 PawPal
          </h1>
          <p className="text-sm sm:text-base md:text-lg text-gray-600 max-w-2xl mx-auto px-2">
            为猫狗主人打造的温馨社交平台，发现有趣的宠物内容，认识志同道合的宠友。
          </p>
        </section>

        <AISearchBar />

        {/* 功能卡片 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 lg:gap-6 max-w-4xl mx-auto">
          <Link href="/match">
            <Card className="hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full border-2 border-transparent hover:border-pink-200 bg-gradient-to-br from-white to-pink-50">
              <CardHeader>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-400 flex items-center justify-center mb-2 sm:mb-3 shadow-lg shadow-pink-200">
                  <Heart className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <CardTitle className="text-base sm:text-lg">宠物相亲</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>为你的毛孩子寻找心仪的伴侣</CardDescription>
              </CardContent>
            </Card>
          </Link>
          <Link href="/walk">
            <Card className="hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full border-2 border-transparent hover:border-orange-200 bg-gradient-to-br from-white to-orange-50">
              <CardHeader>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-amber-400 flex items-center justify-center mb-2 sm:mb-3 shadow-lg shadow-orange-200">
                  <Map className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <CardTitle className="text-base sm:text-lg">遛宠社交</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>发现附近的遛宠地点，参加线下聚会</CardDescription>
              </CardContent>
            </Card>
          </Link>
          <Link href="/walk/routes">
            <Card className="hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer h-full border-2 border-transparent hover:border-green-200 bg-gradient-to-br from-white to-green-50 sm:col-span-2 lg:col-span-1">
              <CardHeader>
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-400 flex items-center justify-center mb-2 sm:mb-3 shadow-lg shadow-green-200">
                  <RouteIcon className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                </div>
                <CardTitle className="text-base sm:text-lg">遛宠路线</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription>探索精彩遛宠路线，分享你的遛宠足迹</CardDescription>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* 底部装饰 */}
        <div className="mt-8 sm:mt-12 flex justify-center gap-2 sm:gap-3 text-orange-300">
          <PawPrint className="h-4 w-4 sm:h-5 sm:w-5" />
          <PawPrint className="h-4 w-4 sm:h-5 sm:w-5" />
          <PawPrint className="h-4 w-4 sm:h-5 sm:w-5" />
        </div>
      </div>
    </div>
  )
}
