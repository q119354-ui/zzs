"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import Link from "next/link"
import { ArrowLeft, Dog, Mic } from "lucide-react"

const dogAvatars = [
  { id: "demu", name: "德牧", img: "/dog_game/images/demu.png" },
  { id: "jinmao", name: "金毛", img: "/dog_game/images/jinmao.png" },
  { id: "chaiquan", name: "柴犬", img: "/dog_game/images/chaiquan.png" },
  { id: "labuladuo", name: "拉布拉多", img: "/dog_game/images/labuladuo.png" },
]

type GamePhase = "setup" | "countdown" | "playing" | "result"

export default function DogBattlePage() {
  const [gamePhase, setGamePhase] = useState<GamePhase>("setup")
  const [p1Avatar, setP1Avatar] = useState("demu")
  const [p2Avatar, setP2Avatar] = useState("jinmao")
  const [p1Hp, setP1Hp] = useState(100)
  const [p2Hp, setP2Hp] = useState(100)
  const [p1Volume, setP1Volume] = useState(0)
  const [p2Volume, setP2Volume] = useState(0)
  const [winner, setWinner] = useState<string | null>(null)
  const [micDevices, setMicDevices] = useState<MediaDeviceInfo[]>([])
  const [p1Mic, setP1Mic] = useState("")
  const [p2Mic, setP2Mic] = useState("")
  const [countdown, setCountdown] = useState(3)
  const [hitPlayer, setHitPlayer] = useState<1 | 2 | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [p1Raw, setP1Raw] = useState(0)
  const [p2Raw, setP2Raw] = useState(0)

  const audioCtxRef = useRef<AudioContext | null>(null)
  const p1AnalyserRef = useRef<AnalyserNode | null>(null)
  const p2AnalyserRef = useRef<AnalyserNode | null>(null)
  const p1StreamRef = useRef<MediaStream | null>(null)
  const p2StreamRef = useRef<MediaStream | null>(null)
  const gameLoopRef = useRef<number | null>(null)
  const drawLoopRef = useRef<number | null>(null)
  const debugFrameCountRef = useRef(0)
  // Refs for real-time state inside RAF/setTimeout callbacks (avoids stale closure issue)
  const gamePhaseRef = useRef(gamePhase)
  const p1VolumeRef = useRef(0)
  const p2VolumeRef = useRef(0)

  // Get microphone devices
  useEffect(() => {
    async function getDevices() {
      try {
        await navigator.mediaDevices.getUserMedia({ audio: true })
        const devices = await navigator.mediaDevices.enumerateDevices()
        const audioInputs = devices.filter((d) => d.kind === "audioinput")
        setMicDevices(audioInputs)
        if (audioInputs.length >= 2) {
          setP1Mic(audioInputs[0].deviceId)
          setP2Mic(audioInputs[1].deviceId)
        } else if (audioInputs.length === 1) {
          setP1Mic(audioInputs[0].deviceId)
          setP2Mic(audioInputs[0].deviceId)
        }
        // Pre-create AudioContext so it's ready before game starts
        if (!audioCtxRef.current) {
          audioCtxRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
        }
      } catch (err) {
        setError("无法获取麦克风权限，请检查浏览器设置")
      }
    }
    getDevices()
  }, [])

  const initAudio = useCallback(async (deviceId: string, isPlayer1: boolean) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: deviceId
          ? {
              deviceId: { exact: deviceId },
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
            }
          : {
              echoCancellation: false,
              noiseSuppression: false,
              autoGainControl: false,
            },
      })

      console.log(`[Audio] P${isPlayer1 ? 1 : 2}] stream created, tracks:`, stream.getAudioTracks().length)

      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
        console.log("[Audio] AudioContext created, state:", audioCtxRef.current.state)
      }

      // Ensure AudioContext is running (some browsers suspend it by default)
      await audioCtxRef.current.resume()
      console.log("[Audio] AudioContext state after resume:", audioCtxRef.current.state)

      const source = audioCtxRef.current.createMediaStreamSource(stream)
      const analyser = audioCtxRef.current.createAnalyser()
      analyser.fftSize = 256
      analyser.smoothingTimeConstant = 0
      source.connect(analyser)

      console.log(`[Audio] P${isPlayer1 ? 1 : 2}] analyser connected, fftSize:`, analyser.fftSize, "freqBinCount:", analyser.frequencyBinCount)

      if (isPlayer1) {
        if (p1StreamRef.current) p1StreamRef.current.getTracks().forEach((t) => t.stop())
        p1StreamRef.current = stream
        p1AnalyserRef.current = analyser
      } else {
        if (p2StreamRef.current) p2StreamRef.current.getTracks().forEach((t) => t.stop())
        p2StreamRef.current = stream
        p2AnalyserRef.current = analyser
      }
    } catch (err) {
      console.error("[Audio] initAudio error:", err)
      throw new Error("无法连接麦克风")
    }
  }, [])

  const getVolume = useCallback((analyser: AnalyserNode | null): number => {
    if (!analyser) return 0
    const timeData = new Uint8Array(analyser.fftSize)
    analyser.getByteTimeDomainData(timeData)

    let sumSquares = 0
    let min = 255, max = 0
    for (let i = 0; i < timeData.length; i++) {
      const val = (timeData[i] - 128) / 128
      sumSquares += val * val
      if (timeData[i] < min) min = timeData[i]
      if (timeData[i] > max) max = timeData[i]
    }
    const rms = Math.sqrt(sumSquares / timeData.length)
    console.log(`[Volume] min=${min} max=${max} range=${max-min} rms=${rms.toFixed(4)}`)
    return Math.min(100, rms * 400)
  }, [])

  const drawLoop = useCallback(() => {
    // Schedule RAF first so the loop keeps running even if phase isn't "playing" yet.
    // The phase check happens inside the callback so gamePhaseRef has time to sync.
    drawLoopRef.current = requestAnimationFrame(drawLoop)

    if (gamePhaseRef.current !== "playing") return

    debugFrameCountRef.current++
    if (debugFrameCountRef.current % 60 === 0) {
      console.log("[drawLoop] P1 analyser:", !!p1AnalyserRef.current, "P2 analyser:", !!p2AnalyserRef.current)
    }

    const v1 = getVolume(p1AnalyserRef.current)
    const v2 = getVolume(p2AnalyserRef.current)

    p1VolumeRef.current = v1
    p2VolumeRef.current = v2
    setP1Volume(v1)
    setP2Volume(v2)
    setP1Raw(v1)
    setP2Raw(v2)
  }, [getVolume])

  const endGame = useCallback(() => {
    setGamePhase("result")
    if (gameLoopRef.current) clearTimeout(gameLoopRef.current)
    if (drawLoopRef.current) cancelAnimationFrame(drawLoopRef.current)
    if (p1StreamRef.current) p1StreamRef.current.getTracks().forEach((t) => t.stop())
    if (p2StreamRef.current) p2StreamRef.current.getTracks().forEach((t) => t.stop())

    if (p1Hp <= 0 && p2Hp <= 0) setWinner("平局")
    else if (p1Hp <= 0) setWinner("玩家 2 获胜")
    else setWinner("玩家 1 获胜")
  }, [p1Hp, p2Hp])

  const battleLoop = useCallback(() => {
    if (gamePhaseRef.current !== "playing") {
      gameLoopRef.current = setTimeout(battleLoop, 500) as unknown as number
      return
    }

    const threshold = 5
    const v1 = p1VolumeRef.current
    const v2 = p2VolumeRef.current

    if (v1 < threshold && v2 < threshold) {
      gameLoopRef.current = setTimeout(battleLoop, 500) as unknown as number
      return
    }

    if (v1 > v2) {
      setP2Hp((prev) => {
        const newHp = Math.max(0, prev - 10)
        if (newHp <= 0) endGame()
        return newHp
      })
      setHitPlayer(2)
      setTimeout(() => setHitPlayer(null), 200)
    } else if (v2 > v1) {
      setP1Hp((prev) => {
        const newHp = Math.max(0, prev - 10)
        if (newHp <= 0) endGame()
        return newHp
      })
      setHitPlayer(1)
      setTimeout(() => setHitPlayer(null), 200)
    }

    gameLoopRef.current = setTimeout(battleLoop, 500) as unknown as number
  }, [endGame])

  const startGame = async () => {
    setError(null)
    try {
      await initAudio(p1Mic, true)
      await initAudio(p2Mic, false)

      setP1Hp(100)
      setP2Hp(100)
      setGamePhase("countdown")
      setCountdown(3)

      await new Promise((r) => setTimeout(r, 1000))
      setCountdown(2)
      await new Promise((r) => setTimeout(r, 1000))
      setCountdown(1)
      await new Promise((r) => setTimeout(r, 1000))
      setCountdown(0)
      await new Promise((r) => setTimeout(r, 500))

      setGamePhase("playing")
      drawLoop()
      battleLoop()
    } catch (err) {
      setError("无法连接麦克风，请检查权限并确保选择了麦克风设备")
    }
  }

  const restartGame = () => {
    setGamePhase("setup")
    setP1Hp(100)
    setP2Hp(100)
    setWinner(null)
    setP1Volume(0)
    setP2Volume(0)
  }

  // Keep gamePhaseRef in sync with state (prevents stale closures in RAF/setTimeout)
  useEffect(() => {
    gamePhaseRef.current = gamePhase
  }, [gamePhase])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (gameLoopRef.current) clearTimeout(gameLoopRef.current)
      if (drawLoopRef.current) cancelAnimationFrame(drawLoopRef.current)
      if (p1StreamRef.current) p1StreamRef.current.getTracks().forEach((t) => t.stop())
      if (p2StreamRef.current) p2StreamRef.current.getTracks().forEach((t) => t.stop())
    }
  }, [])

  const getHpColor = (hp: number) => (hp < 30 ? "bg-red-500" : "bg-green-500")

  const p1Dog = dogAvatars.find((d) => d.id === p1Avatar)
  const p2Dog = dogAvatars.find((d) => d.id === p2Avatar)

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-rose-400 to-orange-400 p-4">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-6">
          <h1
            className="text-3xl md:text-4xl font-bold text-white mb-2"
            style={{ fontFamily: "'Fredoka One', cursive", textShadow: "2px 2px 8px rgba(0,0,0,0.2)" }}
          >
            🐕 大狗大狗叫叫叫
          </h1>
          <p className="text-white/80 flex items-center justify-center gap-2">
            <Mic className="h-4 w-4" />
            声控对战，比比谁的音量更大！
          </p>
        </div>

        {/* Setup Screen */}
        {gamePhase === "setup" && (
          <div className="bg-white/95 backdrop-blur rounded-3xl p-6 shadow-2xl animate-scaleIn">
            <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">游戏设置</h2>

            {error && (
              <div className="mb-4 p-4 bg-red-100 border border-red-300 rounded-xl text-red-600 text-center">
                {error}
              </div>
            )}

            <div className="flex flex-col md:flex-row gap-6 justify-center mb-6">
              {/* Player 1 */}
              <div className="flex-1 bg-blue-50 rounded-2xl p-5">
                <h3 className="text-lg font-semibold text-blue-600 mb-4 text-center">玩家 1 (左边)</h3>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-600 mb-2">选择角色</label>
                  <div className="flex flex-wrap justify-center gap-2">
                    {dogAvatars.map((dog) => (
                      <button
                        key={dog.id}
                        onClick={() => setP1Avatar(dog.id)}
                        className={`px-3 py-2 rounded-lg border-2 transition-all ${
                          p1Avatar === dog.id
                            ? "border-blue-500 bg-blue-100"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <span className="text-sm font-medium">{dog.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">选择麦克风</label>
                  <select
                    value={p1Mic}
                    onChange={(e) => setP1Mic(e.target.value)}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 outline-none"
                  >
                    {micDevices.map((device, i) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `麦克风 ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Player 2 */}
              <div className="flex-1 bg-pink-50 rounded-2xl p-5">
                <h3 className="text-lg font-semibold text-pink-600 mb-4 text-center">玩家 2 (右边)</h3>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-600 mb-2">选择角色</label>
                  <div className="flex flex-wrap justify-center gap-2">
                    {dogAvatars.map((dog) => (
                      <button
                        key={dog.id}
                        onClick={() => setP2Avatar(dog.id)}
                        className={`px-3 py-2 rounded-lg border-2 transition-all ${
                          p2Avatar === dog.id
                            ? "border-pink-500 bg-pink-100"
                            : "border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        <span className="text-sm font-medium">{dog.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">选择麦克风</label>
                  <select
                    value={p2Mic}
                    onChange={(e) => setP2Mic(e.target.value)}
                    className="w-full p-3 border-2 border-gray-200 rounded-lg focus:border-pink-500 outline-none"
                  >
                    {micDevices.map((device, i) => (
                      <option key={device.deviceId} value={device.deviceId}>
                        {device.label || `麦克风 ${i + 1}`}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="text-center">
              <button
                onClick={startGame}
                className="px-12 py-4 text-xl font-bold bg-green-500 text-white rounded-full hover:bg-green-600 hover:scale-105 transition-all shadow-lg shadow-green-500/40"
              >
                开始对战
              </button>
              <p className="mt-3 text-sm text-gray-500">提示：建议两名玩家使用不同的麦克风设备</p>
            </div>
          </div>
        )}

        {/* Countdown */}
        {gamePhase === "countdown" && (
          <div className="bg-white/95 backdrop-blur rounded-3xl p-12 shadow-2xl text-center animate-scaleIn">
            <div className="text-8xl font-bold text-orange-500" style={{ fontFamily: "'Fredoka One', cursive" }}>
              {countdown === 0 ? "GO!" : countdown}
            </div>
          </div>
        )}

        {/* Playing Screen */}
        {gamePhase === "playing" && (
          <div className="bg-white/95 backdrop-blur rounded-3xl p-6 shadow-2xl animate-scaleIn">
            {/* HUD */}
            <div className="flex justify-between items-center mb-4">
              {/* Player 1 Stats */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-bold text-blue-600">HP</span>
                  <span className="font-bold">{p1Hp}</span>
                </div>
                <div className="w-48 h-4 bg-gray-300 rounded-full overflow-hidden">
                  <div className={`h-full transition-all duration-300 ${getHpColor(p1Hp)}`} style={{ width: `${p1Hp}%` }} />
                </div>
                <div className="flex items-center gap-2 mt-2">
                  <Mic className="h-4 w-4 text-gray-500" />
                  <span className="text-sm text-gray-500">音量</span>
                  <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 transition-all duration-100" style={{ width: `${p1Volume}%` }} />
                  </div>
                  <span className="text-xs text-gray-400 font-mono">RMS: {p1Raw.toFixed(1)}</span>
                </div>
              </div>

              {/* VS */}
              <div className="text-3xl font-bold text-gray-400 px-4">VS</div>

              {/* Player 2 Stats */}
              <div className="flex-1 text-right">
                <div className="flex items-center justify-end gap-2 mb-2">
                  <span className="font-bold">{p2Hp}</span>
                  <span className="font-bold text-pink-600">HP</span>
                </div>
                <div className="w-48 h-4 bg-gray-300 rounded-full overflow-hidden ml-auto">
                  <div className={`h-full transition-all duration-300 ${getHpColor(p2Hp)}`} style={{ width: `${p2Hp}%` }} />
                </div>
                <div className="flex items-center justify-end gap-2 mt-2">
                  <span className="text-xs text-gray-400 font-mono">RMS: {p2Raw.toFixed(1)}</span>
                  <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-pink-500 transition-all duration-100" style={{ width: `${p2Volume}%` }} />
                  </div>
                  <span className="text-sm text-gray-500">音量</span>
                  <Mic className="h-4 w-4 text-gray-500" />
                </div>
              </div>
            </div>

            {/* Battle Arena */}
            <div className="relative h-80 bg-gradient-to-b from-amber-100 to-amber-50 rounded-2xl overflow-hidden flex items-center justify-center gap-8">
              {/* Debug RMS bars */}
              <div className="absolute top-2 left-4 right-4 flex items-center gap-4 text-xs font-mono text-gray-500">
                <span className="text-blue-600">P1 RMS: {p1Raw.toFixed(2)}</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500" style={{ width: `${Math.min(100, p1Raw * 5)}%` }} />
                </div>
                <span className="text-pink-600">P2 RMS: {p2Raw.toFixed(2)}</span>
                <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-pink-500" style={{ width: `${Math.min(100, p2Raw * 5)}%` }} />
                </div>
              </div>

              {/* Player 1 Dog */}
              <div
                className={`relative transition-transform duration-100 ${hitPlayer === 1 ? "scale-90" : ""}`}
                style={{ transform: `scale(${1 + p1Volume / 200})` }}
              >
                <img src={p1Dog?.img} alt="玩家1" className="w-40 h-40 object-contain scale-x-[-1]" />
                {hitPlayer === 1 && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-4xl font-bold text-red-500 animate-bounce">
                    -10
                  </span>
                )}
              </div>

              {/* Player 2 Dog */}
              <div
                className={`relative transition-transform duration-100 ${hitPlayer === 2 ? "scale-90" : ""}`}
                style={{ transform: `scale(${1 + p2Volume / 200})` }}
              >
                <img src={p2Dog?.img} alt="玩家2" className="w-40 h-40 object-contain" />
                {hitPlayer === 2 && (
                  <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-4xl font-bold text-red-500 animate-bounce">
                    -10
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Result Screen */}
        {gamePhase === "result" && (
          <div className="bg-white/95 backdrop-blur rounded-3xl p-8 shadow-2xl text-center animate-scaleIn">
            <h2 className="text-4xl font-bold text-orange-500 mb-6" style={{ fontFamily: "'Fredoka One', cursive" }}>
              {winner}
            </h2>
            <button
              onClick={restartGame}
              className="px-8 py-4 bg-green-500 text-white font-bold rounded-full hover:bg-green-600 transition-all shadow-lg"
            >
              重新开始
            </button>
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
