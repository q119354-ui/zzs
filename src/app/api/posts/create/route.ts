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

    const { content, images } = await req.json()

    if (!content?.trim()) {
      return NextResponse.json({ error: "内容不能为空" }, { status: 400 })
    }

    const post = await prisma.post.create({
      data: {
        authorId: payload.userId,
        content: content.trim(),
        images: images || null,
      },
      include: {
        author: { select: { id: true, username: true, nickname: true, avatar: true } },
        _count: { select: { comments: true, likes: true } },
      },
    })

    return NextResponse.json(post, { status: 201 })
  } catch (error) {
    console.error("Create post error:", error)
    return NextResponse.json({ error: "发布失败" }, { status: 500 })
  }
}
