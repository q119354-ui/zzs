"use client"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import { ArrowLeft, Cat } from "lucide-react"

const catData = {
  lihua: {
    name: "狸花猫",
    catImg: "/cat_game/Segment_20260510_155936491.png",
    pawImg: "/cat_game/1778400022915_edit_123074301493153.png",
  },
  buou: {
    name: "布偶猫",
    catImg: "/cat_game/Segment_20260510_155852804.png",
    pawImg: "/cat_game/1778400025770_edit_123088942966793.png",
  },
}

type CatType = keyof typeof catData

export default function CatBattlePage() {
  const [gamePhase, setGamePhase] = useState<"selection" | "playing" | "gameover">("selection")
  const [p1Choice, setP1Choice] = useState<CatType | null>(null)
  const [p2Choice, setP2Choice] = useState<CatType | null>(null)
  const [hp1, setHp1] = useState(100)
  const [hp2, setHp2] = useState(100)
  const [isAnimating1, setIsAnimating1] = useState(false)
  const [isAnimating2, setIsAnimating2] = useState(false)
  const [winner, setWinner] = useState<string | null>(null)

  const resetGame = useCallback(() => {
    setHp1(100)
    setHp2(100)
    setWinner(null)
    setGamePhase("gameover")
  }, [])

  const returnToSelection = () => {
    setGamePhase("selection")
    setP1Choice(null)
    setP2Choice(null)
    setHp1(100)
    setHp2(100)
    setWinner(null)
  }

  const selectCat = (player: 1 | 2, type: CatType) => {
    if (player === 1) setP1Choice(type)
    else setP2Choice(type)
  }

  const startGame = () => {
    if (!p1Choice || !p2Choice) return
    setGamePhase("playing")
    setHp1(100)
    setHp2(100)
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gamePhase !== "playing" || winner) return

      const key = e.key.toLowerCase()
      if (key === "a" && !isAnimating1) {
        setIsAnimating1(true)
        setHp2((prev) => Math.max(0, prev - 10))
        setTimeout(() => setIsAnimating1(false), 500)
      } else if (key === "d" && !isAnimating2) {
        setIsAnimating2(true)
        setHp1((prev) => Math.max(0, prev - 10))
        setTimeout(() => setIsAnimating2(false), 500)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [gamePhase, winner, isAnimating1, isAnimating2])

  useEffect(() => {
    if (gamePhase === "playing") {
      if (hp1 <= 0 || hp2 <= 0) {
        setWinner(hp1 <= 0 && hp2 <= 0 ? "平局" : hp1 <= 0 ? "右边玩家获胜" : "左边玩家获胜")
        setGamePhase("gameover")
      }
    }
  }, [hp1, hp2, gamePhase])

  const getHealthColor = (hp: number) => {
    if (hp > 50) return "bg-green-500"
    if (hp > 20) return "bg-yellow-500"
    return "bg-red-500"
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-teal-400 to-cyan-500 p-4">
      <div className="w-full max-w-3xl">
        {/* Header */}
        <div className="text-center mb-6">
          <h1 
            className="text-3xl md:text-4xl font-bold text-white mb-2"
            style={{ fontFamily: "'Fredoka One', cursive", textShadow: "2px 2px 8px rgba(0,0,0,0.2)" }}
          >
            🐱 小猫小猫挠挠挠
          </h1>
          <p className="text-white/80">按键 A 攻击左边 | 按键 D 攻击右边</p>
        </div>

        {/* Selection Screen */}
        {gamePhase === "selection" && (
          <div className="bg-white/95 backdrop-blur rounded-3xl p-6 shadow-2xl animate-scaleIn">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">选择你的猫咪</h2>
            <div className="flex flex-col md:flex-row gap-6 justify-center mb-6">
              {/* Player 1 */}
              <div className="flex-1 bg-blue-50 rounded-2xl p-5 text-center">
                <h3 className="text-lg font-semibold text-blue-600 mb-4">左边玩家 (按 A 攻击)</h3>
                <div className="flex justify-center gap-4">
                  {(Object.keys(catData) as CatType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => selectCat(1, type)}
                      className={`p-3 rounded-xl border-4 transition-all duration-200 ${
                        p1Choice === type
                          ? "border-red-500 bg-red-50 scale-105"
                          : "border-transparent hover:border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <img src={catData[type].catImg} alt={catData[type].name} className="w-20 h-20 object-contain mb-1" />
                      <span className="font-semibold text-gray-700">{catData[type].name}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-sm font-medium" style={{ color: p1Choice ? "#ef4444" : "#9ca3af" }}>
                  {p1Choice ? `已选择: ${catData[p1Choice].name}` : "等待选择..."}
                </p>
              </div>

              {/* Player 2 */}
              <div className="flex-1 bg-pink-50 rounded-2xl p-5 text-center">
                <h3 className="text-lg font-semibold text-pink-600 mb-4">右边玩家 (按 D 攻击)</h3>
                <div className="flex justify-center gap-4">
                  {(Object.keys(catData) as CatType[]).map((type) => (
                    <button
                      key={type}
                      onClick={() => selectCat(2, type)}
                      className={`p-3 rounded-xl border-4 transition-all duration-200 ${
                        p2Choice === type
                          ? "border-red-500 bg-red-50 scale-105"
                          : "border-transparent hover:border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <img src={catData[type].catImg} alt={catData[type].name} className="w-20 h-20 object-contain mb-1" />
                      <span className="font-semibold text-gray-700">{catData[type].name}</span>
                    </button>
                  ))}
                </div>
                <p className="mt-3 text-sm font-medium" style={{ color: p2Choice ? "#ef4444" : "#9ca3af" }}>
                  {p2Choice ? `已选择: ${catData[p2Choice].name}` : "等待选择..."}
                </p>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={startGame}
                disabled={!p1Choice || !p2Choice}
                className={`px-12 py-4 text-xl font-bold rounded-full transition-all duration-300 ${
                  p1Choice && p2Choice
                    ? "bg-green-500 text-white hover:bg-green-600 hover:scale-105 shadow-lg shadow-green-500/40"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                开始游戏
              </button>
            </div>
          </div>
        )}

        {/* Playing Screen */}
        {gamePhase === "playing" && (
          <div className="bg-white/95 backdrop-blur rounded-3xl p-6 shadow-2xl animate-scaleIn">
            <div className="flex justify-between items-end gap-4">
              {/* Player 1 */}
              <div className="flex-1 text-center">
                <div className="mb-3">
                  <span className="text-4xl">左边</span>
                  <span className="text-sm text-gray-500 ml-2">A 键攻击</span>
                </div>
                {/* HP Bar */}
                <div className="w-full h-6 bg-gray-300 rounded-full overflow-hidden mb-2 shadow-inner">
                  <div
                    className={`h-full transition-all duration-300 ${getHealthColor(hp1)}`}
                    style={{ width: `${hp1}%` }}
                  />
                </div>
                <p className="text-sm font-bold text-white drop-shadow">{hp1} / 100</p>
                {/* Character */}
                <div className="relative h-40 flex items-center justify-center">
                  {p1Choice && (
                    <img src={catData[p1Choice].catImg} alt={catData[p1Choice].name} className="w-32 h-32 object-contain" />
                  )}
                  <span
                    className={`absolute right-0 top-8 text-5xl transition-transform duration-200 ${
                      isAnimating1 ? "scale-150 translate-x-4" : "scale-100 translate-x-0"
                    }`}
                  >
                    {p1Choice && <img src={catData[p1Choice].pawImg} alt="paw" className="w-12 h-12 object-contain" />}
                  </span>
                </div>
              </div>

              {/* VS */}
              <div className="text-4xl font-bold text-gray-400">VS</div>

              {/* Player 2 */}
              <div className="flex-1 text-center">
                <div className="mb-3">
                  <span className="text-4xl">右边</span>
                  <span className="text-sm text-gray-500 ml-2">D 键攻击</span>
                </div>
                {/* HP Bar */}
                <div className="w-full h-6 bg-gray-300 rounded-full overflow-hidden mb-2 shadow-inner">
                  <div
                    className={`h-full transition-all duration-300 ${getHealthColor(hp2)}`}
                    style={{ width: `${hp2}%` }}
                  />
                </div>
                <p className="text-sm font-bold text-white drop-shadow">{hp2} / 100</p>
                {/* Character */}
                <div className="relative h-40 flex items-center justify-center">
                  {p2Choice && (
                    <img src={catData[p2Choice].catImg} alt={catData[p2Choice].name} className="w-32 h-32 object-contain scale-x-[-1]" />
                  )}
                  <span
                    className={`absolute left-0 top-8 text-5xl transition-transform duration-200 ${
                      isAnimating2 ? "scale-150 -translate-x-4" : "scale-100 translate-x-0"
                    }`}
                  >
                    {p2Choice && <img src={catData[p2Choice].pawImg} alt="paw" className="w-12 h-12 object-contain scale-x-[-1]" />}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Screen */}
        {gamePhase === "gameover" && (
          <div className="bg-white/95 backdrop-blur rounded-3xl p-8 shadow-2xl text-center animate-scaleIn">
            <h2 className="text-4xl font-bold text-red-500 mb-6">{winner}</h2>
            <div className="flex justify-center gap-4">
              <button
                onClick={returnToSelection}
                className="px-8 py-3 bg-blue-500 text-white font-bold rounded-full hover:bg-blue-600 transition-all"
              >
                重新选角
              </button>
              <button
                onClick={resetGame}
                className="px-8 py-3 bg-green-500 text-white font-bold rounded-full hover:bg-green-600 transition-all"
              >
                再来一局
              </button>
            </div>
          </div>
        )}

        {/* Back button */}
        <div className="text-center mt-6">
          <Link
            href="/games"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white/30 hover:bg-white/40 backdrop-blur-sm rounded-xl text-white font-medium transition-all"
          >
            <ArrowLeft className="h-5 w-5" />
            返回游戏中心
          </Link>
        </div>
      </div>

      <style jsx>{`
        @keyframes scaleIn {
          0% { opacity: 0; transform: scale(0.9); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-scaleIn {
          animation: scaleIn 0.4s ease-out;
        }
      `}</style>
    </div>
  )
}
