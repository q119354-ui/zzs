import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

    if (!payload) {
      return NextResponse.json(null)
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, username: true, nickname: true, avatar: true },
    })

    return NextResponse.json(user)
  } catch (error) {
    console.error("Get me error:", error)
    return NextResponse.json(null)
  }
}
