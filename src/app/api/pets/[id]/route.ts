import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

    const pet = await prisma.pet.findUnique({
      where: { id },
      include: {
        owner: {
          select: { id: true, username: true, nickname: true, avatar: true, location: true, bio: true },
        },
      },
    })

    if (!pet) {
      return NextResponse.json({ error: "宠物不存在" }, { status: 404 })
    }

    const liked = payload
      ? Boolean(
          await prisma.match.findFirst({ where: { userId: payload.userId, targetPetId: id } })
        )
      : false

    return NextResponse.json({ ...pet, liked })
  } catch (error) {
    console.error("Get pet error:", error)
    return NextResponse.json({ error: "获取宠物失败" }, { status: 500 })
  }
}
