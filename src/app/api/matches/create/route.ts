import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

// 收藏 / 取消收藏一只宠物（再次点击即取消）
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
      where: { userId: payload.userId, targetPetId: petId },
    })

    if (existing) {
      await prisma.match.delete({ where: { id: existing.id } })
      return NextResponse.json({ liked: false })
    }

    // petId 表示发起人自己的宠物（可为空），这里取用户名下第一只宠物
    const myPet = await prisma.pet.findFirst({
      where: { ownerId: payload.userId },
      orderBy: { createdAt: "asc" },
    })

    await prisma.match.create({
      data: {
        userId: payload.userId,
        petId: myPet?.id ?? null,
        targetPetId: petId,
        status: "liked",
      },
    })

    return NextResponse.json({ liked: true }, { status: 201 })
  } catch (error) {
    console.error("Create match error:", error)
    return NextResponse.json({ error: "收藏失败" }, { status: 500 })
  }
}
