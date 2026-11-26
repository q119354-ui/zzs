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

    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, username: true, nickname: true, avatar: true } },
        _count: { select: { comments: true, likes: true } },
      },
    })

    if (!post) {
      return NextResponse.json({ error: "动态不存在" }, { status: 404 })
    }

    const liked = payload
      ? Boolean(
          await prisma.like.findFirst({ where: { userId: payload.userId, postId: id } })
        )
      : false

    return NextResponse.json({ ...post, liked })
  } catch (error) {
    console.error("Get post error:", error)
    return NextResponse.json({ error: "获取动态失败" }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

    if (!payload) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 })
    }

    const post = await prisma.post.findUnique({ where: { id } })
    if (!post) {
      return NextResponse.json({ error: "动态不存在" }, { status: 404 })
    }
    if (post.authorId !== payload.userId) {
      return NextResponse.json({ error: "只能删除自己的动态" }, { status: 403 })
    }

    await prisma.post.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Delete post error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}
