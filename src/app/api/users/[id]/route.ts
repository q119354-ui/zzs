import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { verifyToken } from "@/lib/auth"

// 用户主页聚合数据：资料 + 动态 + 宠物 + 收藏的宠物
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const token = req.cookies.get("token")?.value
    const payload = token ? verifyToken(token) : null

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        username: true,
        nickname: true,
        avatar: true,
        bio: true,
        location: true,
        createdAt: true,
        _count: { select: { posts: true, pets: true, followers: true, following: true } },
      },
    })

    if (!user) {
      return NextResponse.json({ error: "用户不存在" }, { status: 404 })
    }

    const [posts, pets, likes] = await Promise.all([
      prisma.post.findMany({
        where: { authorId: id },
        orderBy: { createdAt: "desc" },
        take: 50,
        include: { _count: { select: { comments: true, likes: true } } },
      }),
      prisma.pet.findMany({ where: { ownerId: id }, orderBy: { createdAt: "desc" } }),
      prisma.match.findMany({
        where: { userId: id },
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          targetPet: {
            select: { id: true, name: true, photo: true, breed: true, species: true },
          },
        },
      }),
    ])

    return NextResponse.json({
      user,
      posts,
      pets,
      likedPets: likes,
      isSelf: payload?.userId === id,
    })
  } catch (error) {
    console.error("Get user profile error:", error)
    return NextResponse.json({ error: "获取用户失败" }, { status: 500 })
  }
}
