import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const limit = parseInt(searchParams.get("limit") || "20")

    const matches = await prisma.pet.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { owner: true },
    })

    return NextResponse.json(matches)
  } catch (error) {
    console.error("Get matches error:", error)
    return NextResponse.json({ error: "获取数据失败" }, { status: 500 })
  }
}
