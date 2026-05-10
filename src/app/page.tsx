"use client"

import Link from "next/link"
import { PawPrint, Users, Gamepad2, Heart, Map, Route as RouteIcon } from "lucide-react"
import { AISearchBar } from "@/components/ai-chat"
import { useState } from "react"

export default function HomePage() {
  const [showWelcome, setShowWelcome] = useState(true)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-white to-stone-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-orange-100/30 to-rose-100/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-amber-100/30 to-orange-100/30 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-12">
        {/* Logo */}
        <div className="text-center mb-10 animate-fadeIn">
          <div className="inline-flex items-center gap-3 mb-6">
            <span className="text-5xl animate-bounce-slow">🐾</span>
            <h1 
              className="text-5xl md:text-6xl text-amber-800 tracking-wide"
              style={{ fontFamily: "'Fredoka One', cursive", textShadow: "2px 2px 4px rgba(139,69,19,0.15)" }}
            >
              PawPal
            </h1>
            <span className="text-5xl animate-bounce-slow" style={{ animationDelay: "0.3s" }}>🐾</span>
          </div>
        </div>

        {/* AI Search */}
        <div className="mb-10 animate-fadeIn" style={{ animationDelay: "0.2s" }}>
          <AISearchBar />
        </div>

        {/* Feature buttons - matching demo layout */}
        <div className="flex flex-wrap justify-center gap-6 mb-10 animate-fadeIn" style={{ animationDelay: "0.3s" }}>
          <Link href="/match">
            <button className="flex flex-col items-center gap-3 px-8 py-6 bg-white border-2 border-stone-200 rounded-2xl shadow-md hover:border-orange-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 min-w-[140px]">
              <Heart className="h-10 w-10 text-pink-500" />
              <span className="text-base font-semibold text-gray-700">宠物相亲</span>
              <span className="text-xs text-gray-400">遇见心仪伴侣</span>
            </button>
          </Link>
          
          <Link href="/walk">
            <button className="flex flex-col items-center gap-3 px-8 py-6 bg-white border-2 border-stone-200 rounded-2xl shadow-md hover:border-orange-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 min-w-[140px]">
              <Map className="h-10 w-10 text-orange-500" />
              <span className="text-base font-semibold text-gray-700">遛宠社交</span>
              <span className="text-xs text-gray-400">发现附近宠友</span>
            </button>
          </Link>
          
          <Link href="/walk/routes">
            <button className="flex flex-col items-center gap-3 px-8 py-6 bg-white border-2 border-stone-200 rounded-2xl shadow-md hover:border-orange-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 min-w-[140px]">
              <RouteIcon className="h-10 w-10 text-green-500" />
              <span className="text-base font-semibold text-gray-700">遛宠路线</span>
              <span className="text-xs text-gray-400">探索精彩路线</span>
            </button>
          </Link>
          
          <Link href="/games">
            <button className="flex flex-col items-center gap-3 px-8 py-6 bg-white border-2 border-stone-200 rounded-2xl shadow-md hover:border-orange-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 min-w-[140px]">
              <Gamepad2 className="h-10 w-10 text-rose-500" />
              <span className="text-base font-semibold text-gray-700">游戏竞技</span>
              <span className="text-xs text-gray-400">猫狗大作战</span>
            </button>
          </Link>
        </div>

        {/* Welcome box */}
        <div 
          className="bg-white border-4 border-orange-400 rounded-3xl shadow-lg p-6 text-center animate-fadeIn"
          style={{ animationDelay: "0.4s", boxShadow: "0 6px 20px rgba(255, 153, 51, 0.3)" }}
        >
          <h2 
            className="text-2xl font-bold text-amber-800 mb-4"
            style={{ fontFamily: "'Fredoka One', cursive" }}
          >
            欢迎来到 PawPal
          </h2>
          <p className="text-gray-600 leading-relaxed mb-3">
            为猫狗主人打造的温馨社交平台，发现有趣的宠物内容，<br />
            认识志同道合的宠友，一起分享养宠的快乐时光。
          </p>
          <p className="text-orange-500 font-medium">
            让每一只毛孩子都能找到自己的小伙伴！
          </p>
        </div>

        {/* Bottom paw prints */}
        <div className="mt-8 flex justify-center gap-2 text-orange-300 animate-fadeIn" style={{ animationDelay: "0.5s" }}>
          <PawPrint className="h-5 w-5" />
          <PawPrint className="h-5 w-5" />
          <PawPrint className="h-5 w-5" />
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          0% { opacity: 0; transform: translateY(-20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out both;
        }
        .animate-bounce-slow {
          animation: bounce-slow 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  )
}
