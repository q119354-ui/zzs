import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const limit = Math.min(parseInt(searchParams.get("limit") || "30") || 30, 100)

    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

    const pets = await prisma.pet.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      where: payload ? { ownerId: { not: payload.userId } } : {},
      include: {
        owner: {
          select: { id: true, username: true, nickname: true, avatar: true, location: true },
        },
      },
    })

    let likedIds = new Set<string>()
    if (payload) {
      const likes = await prisma.match.findMany({
        where: { userId: payload.userId },
        select: { targetPetId: true },
      })
      likedIds = new Set(likes.map((l) => l.targetPetId))
    }

    return NextResponse.json(
      pets.map((pet) => ({ ...pet, liked: likedIds.has(pet.id) }))
    )
  } catch (error) {
    console.error("Get matches error:", error)
    return NextResponse.json({ error: "获取数据失败" }, { status: 500 })
  }
}
