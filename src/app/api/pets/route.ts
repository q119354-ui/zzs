import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ error: "缺少用户ID" }, { status: 400 })
    }

    const pets = await prisma.pet.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json(pets)
  } catch (error) {
    console.error("Get pets error:", error)
    return NextResponse.json({ error: "获取宠物失败" }, { status: 500 })
  }
}
