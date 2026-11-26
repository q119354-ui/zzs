// 清理端到端测试写入的数据：tester* 账号会级联删除其动态/评论/点赞/收藏/路线
import { PrismaClient } from "@prisma/client"

const prisma = new PrismaClient()

async function main() {
  const users = await prisma.user.findMany({
    where: { username: { startsWith: "tester" } },
    select: { id: true, username: true },
  })

  if (users.length === 0) {
    console.log("没有测试账号需要清理")
  }

  for (const user of users) {
    await prisma.user.delete({ where: { id: user.id } })
    console.log("已删除测试账号", user.username)
  }

  const extraRoutes = await prisma.walkRoute.deleteMany({
    where: { description: "自动化测试创建" },
  })
  if (extraRoutes.count > 0) console.log("已删除测试路线", extraRoutes.count, "条")

  const [usersCount, postsCount, petsCount, routesCount] = await Promise.all([
    prisma.user.count(),
    prisma.post.count(),
    prisma.pet.count(),
    prisma.walkRoute.count(),
  ])
  console.log({ usersCount, postsCount, petsCount, routesCount })
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(() => prisma.$disconnect())
