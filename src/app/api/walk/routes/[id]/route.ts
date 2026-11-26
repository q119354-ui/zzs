import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    const route = await prisma.walkRoute.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, username: true, nickname: true, avatar: true } },
      },
    })

    if (!route) {
      return NextResponse.json({ error: "路线不存在" }, { status: 404 })
    }

    return NextResponse.json(route)
  } catch (error) {
    console.error("Get walk route error:", error)
    return NextResponse.json({ error: "获取路线失败" }, { status: 500 })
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

    const route = await prisma.walkRoute.findUnique({ where: { id } })
    if (!route) {
      return NextResponse.json({ error: "路线不存在" }, { status: 404 })
    }
    if (route.authorId !== payload.userId) {
      return NextResponse.json({ error: "只能删除自己的路线" }, { status: 403 })
    }

    await prisma.walkRoute.delete({ where: { id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error("Delete walk route error:", error)
    return NextResponse.json({ error: "删除失败" }, { status: 500 })
  }
}
