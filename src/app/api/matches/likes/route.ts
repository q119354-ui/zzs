import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "缺少用户ID" }, { status: 400 })
    }

    const matches = await prisma.match.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        targetPet: {
          select: { id: true, name: true, photo: true, breed: true },
        },
      },
    })

    return NextResponse.json(matches)
  } catch (error) {
    console.error("Get likes error:", error)
    return NextResponse.json({ error: "获取收藏失败" }, { status: 500 })
  }
}
