import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")
    const limit = parseInt(searchParams.get("limit") || "20")

    const where = userId ? { authorId: userId } : {}

    const posts = await prisma.post.findMany({
      where,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, username: true, nickname: true, avatar: true } },
        _count: { select: { comments: true, likes: true } },
      },
    })

    return NextResponse.json(posts)
  } catch (error) {
    console.error("Get posts error:", error)
    return NextResponse.json({ error: "获取动态失败" }, { status: 500 })
  }
}
