import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")
    const limit = Math.min(parseInt(searchParams.get("limit") || "20") || 20, 100)

    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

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

    let likedIds = new Set<string>()
    if (payload) {
      const likes = await prisma.like.findMany({
        where: { userId: payload.userId, postId: { in: posts.map((p) => p.id) } },
        select: { postId: true },
      })
      likedIds = new Set(likes.map((l) => l.postId).filter((id): id is string => Boolean(id)))
    }

    return NextResponse.json(posts.map((post) => ({ ...post, liked: likedIds.has(post.id) })))
  } catch (error) {
    console.error("Get posts error:", error)
    return NextResponse.json({ error: "获取动态失败" }, { status: 500 })
  }
}
