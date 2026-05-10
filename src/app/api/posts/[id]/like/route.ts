import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

    if (!payload) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 })
    }

    const { id } = await params

    const existing = await prisma.like.findFirst({
      where: { userId: payload.userId, postId: id },
    })

    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } })
      await prisma.post.update({
        where: { id },
        data: { likesCount: { decrement: 1 } },
      })
      return NextResponse.json({ liked: false })
    } else {
      await prisma.like.create({
        data: { userId: payload.userId, postId: id },
      })
      await prisma.post.update({
        where: { id },
        data: { likesCount: { increment: 1 } },
      })
      return NextResponse.json({ liked: true })
    }
  } catch (error) {
    console.error("Like post error:", error)
    return NextResponse.json({ error: "操作失败" }, { status: 500 })
  }
}
