import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

    if (!payload) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 })
    }

    const { petId } = await req.json()

    if (!petId) {
      return NextResponse.json({ error: "缺少宠物ID" }, { status: 400 })
    }

    const pet = await prisma.pet.findUnique({ where: { id: petId } })
    if (!pet) {
      return NextResponse.json({ error: "宠物不存在" }, { status: 404 })
    }

    if (pet.ownerId === payload.userId) {
      return NextResponse.json({ error: "不能收藏自己的宠物" }, { status: 400 })
    }

    const existing = await prisma.match.findFirst({
      where: {
        userId: payload.userId,
        petId: pet.ownerId,
        targetPetId: petId,
      },
    })

    if (existing) {
      return NextResponse.json({ error: "已经收藏过了" }, { status: 400 })
    }

    const match = await prisma.match.create({
      data: {
        userId: payload.userId,
        petId: pet.ownerId,
        targetPetId: petId,
        status: "liked",
      },
    })

    return NextResponse.json(match, { status: 201 })
  } catch (error) {
    console.error("Create match error:", error)
    return NextResponse.json({ error: "收藏失败" }, { status: 500 })
  }
}
