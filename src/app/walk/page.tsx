"use client"

import dynamic from "next/dynamic"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { MapPin, Users } from "lucide-react"

const MapComponent = dynamic(() => import("@/components/map/map"), {
  ssr: false,
  loading: () => (
    <div className="h-[300px] sm:h-[400px] lg:h-[500px] bg-gray-100 rounded-lg flex items-center justify-center">
      <p className="text-gray-500">地图加载中...</p>
    </div>
  ),
})

export default function WalkPage() {
  return (
    <div className="container mx-auto py-6 sm:py-8 px-4">
      <div className="flex items-center justify-between mb-6 sm:mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-1 sm:mb-2">遛宠地点</h1>
          <p className="text-sm sm:text-base text-gray-600">发现附近的遛宠地点，与其他宠物主人相遇</p>
        </div>
      </div>

      {/* 移动端优先：先显示地图，再显示列表 */}
      <div className="space-y-4 lg:grid lg:grid-cols-3 lg:gap-6 lg:space-y-0">
        {/* 地图 - 全宽或侧边 */}
        <div className="lg:col-span-2 order-1 lg:order-1">
          <div className="h-[300px] sm:h-[400px] lg:h-[500px] rounded-2xl overflow-hidden border-2 border-orange-100 shadow-lg [&_.leaflet-container]:z-[1]">
            <MapComponent />
          </div>
        </div>

        {/* 地点列表 */}
        <div className="order-2 lg:order-2">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base sm:text-lg">热门遛宠地点</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 sm:space-y-3">
              {[
                { name: "朝阳公园", pets: 23, distance: "1.2km" },
                { name: "宠物主题咖啡厅", pets: 15, distance: "2.5km" },
                { name: "滨江绿地", pets: 31, distance: "3.1km" },
                { name: "社区宠物乐园", pets: 18, distance: "0.8km" },
              ].map((place, i) => (
                <div key={i} className="flex items-center justify-between p-2 sm:p-3 rounded-xl hover:bg-orange-50 cursor-pointer transition-colors">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                      <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" />
                    </div>
                    <div>
                      <p className="font-medium text-sm sm:text-base">{place.name}</p>
                      <p className="text-xs text-gray-500">{place.distance}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 text-xs sm:text-sm text-gray-500">
                    <Users className="h-3 w-3" />
                    {place.pets}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
