import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const limit = Math.min(parseInt(searchParams.get("limit") || "30") || 30, 100)

    const routes = await prisma.walkRoute.findMany({
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        author: { select: { id: true, username: true, nickname: true, avatar: true } },
      },
    })

    return NextResponse.json(routes)
  } catch (error) {
    console.error("Get walk routes error:", error)
    return NextResponse.json({ error: "获取路线失败" }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

    if (!payload) {
      return NextResponse.json({ error: "请先登录" }, { status: 401 })
    }

    const body = await req.json()
    const title = typeof body.title === "string" ? body.title.trim() : ""
    const location = typeof body.location === "string" ? body.location.trim() : ""

    if (!title || !location) {
      return NextResponse.json({ error: "路线名称和地址不能为空" }, { status: 400 })
    }

    const route = await prisma.walkRoute.create({
      data: {
        authorId: payload.userId,
        title,
        location,
        description: typeof body.description === "string" ? body.description.trim() || null : null,
        difficulty: body.difficulty || null,
        distance: body.distance || null,
        duration: body.duration || null,
        cover: body.cover || null,
        latitude: typeof body.latitude === "number" ? body.latitude : null,
        longitude: typeof body.longitude === "number" ? body.longitude : null,
      },
      include: {
        author: { select: { id: true, username: true, nickname: true, avatar: true } },
      },
    })

    return NextResponse.json(route, { status: 201 })
  } catch (error) {
    console.error("Create walk route error:", error)
    return NextResponse.json({ error: "创建路线失败" }, { status: 500 })
  }
}
