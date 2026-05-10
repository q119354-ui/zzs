import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { hashPassword, generateToken } from "@/lib/auth"

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()

    if (!username || !password) {
      return NextResponse.json({ error: "用户名和密码不能为空" }, { status: 400 })
    }

    if (username.length < 3) {
      return NextResponse.json({ error: "用户名至少3个字符" }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "密码至少6个字符" }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { username } })
    if (existing) {
      return NextResponse.json({ error: "用户名已存在" }, { status: 400 })
    }

    const hashedPassword = await hashPassword(password)
    const user = await prisma.user.create({
      data: { username, password: hashedPassword },
    })

    const token = generateToken({ userId: user.id, username: user.username })

    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json({ user: userWithoutPassword, token })
  } catch (error) {
    console.error("Register error:", error)
    return NextResponse.json({ error: "注册失败" }, { status: 500 })
  }
}
