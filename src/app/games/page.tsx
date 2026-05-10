"use client"

import Link from "next/link"
import { Gamepad2, Cat, Dog } from "lucide-react"

export default function GamesPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-orange-400 via-rose-400 to-teal-400 flex items-center justify-center p-4">
      {/* Content */}
      <div className="max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-10 animate-fadeIn">
          <div className="inline-flex items-center justify-center rounded-full bg-white/90 p-4 mb-4 shadow-lg">
            <Gamepad2 className="h-12 w-12 text-orange-500" />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 drop-shadow-lg" style={{ fontFamily: "'Fredoka One', cursive" }}>
            游戏竞技场
          </h1>
          <p className="text-white/90 text-lg">选择你的游戏，开始对战！</p>
        </div>

        {/* Game cards */}
        <div className="space-y-4 mb-10">
          {/* Cat Battle */}
          <Link href="/games/cat-battle">
            <div
              className="flex items-center gap-5 p-6 bg-white/95 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer group"
              style={{ borderLeft: "6px solid #4ecdc4" }}
            >
              <div className="text-5xl group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Cat className="h-12 w-12 text-teal-500" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-1">小猫小猫挠挠挠</h3>
                <p className="text-gray-500 text-sm">双人对战，按键攻击，猫咪的挠人大战！</p>
              </div>
              <div className="text-3xl font-bold text-teal-500 opacity-60 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300">
                →
              </div>
            </div>
          </Link>

          {/* Dog Battle */}
          <Link href="/games/dog-battle">
            <div
              className="flex items-center gap-5 p-6 bg-white/95 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] cursor-pointer group"
              style={{ borderLeft: "6px solid #ff6b6b" }}
            >
              <div className="text-5xl group-hover:scale-110 group-hover:rotate-6 transition-transform duration-300">
                <Dog className="h-12 w-12 text-rose-500" />
              </div>
              <div className="flex-1">
                <h3 className="text-xl font-semibold text-gray-800 mb-1">大狗大狗叫叫叫</h3>
                <p className="text-gray-500 text-sm">声控对战，比比谁的音量更大！</p>
              </div>
              <div className="text-3xl font-bold text-rose-500 opacity-60 group-hover:opacity-100 group-hover:translate-x-2 transition-all duration-300">
                →
              </div>
            </div>
          </Link>
        </div>
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          0% { opacity: 0; transform: translateY(-20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.6s ease-out;
        }
      `}</style>
    </div>
  )
}
