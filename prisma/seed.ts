import { PrismaClient } from "@prisma/client"
import { hash } from "bcryptjs"

const prisma = new PrismaClient()

async function main() {
  console.log("Start seeding...")

  // Create demo users
  const hashedPassword = await hash("password123", 10)

  const users = await Promise.all([
    prisma.user.upsert({
      where: { username: "alice" },
      update: {},
      create: {
        username: "alice",
        password: hashedPassword,
        nickname: "爱宠小王",
        bio: "资深铲屎官，养猫5年",
        location: "北京",
      },
    }),
    prisma.user.upsert({
      where: { username: "bob" },
      update: {},
      create: {
        username: "bob",
        password: hashedPassword,
        nickname: "汪星人阿福",
        bio: "金毛铲屎官，每天遛狗2小时",
        location: "上海",
      },
    }),
    prisma.user.upsert({
      where: { username: "carol" },
      update: {},
      create: {
        username: "carol",
        password: hashedPassword,
        nickname: "猫咪爱好者",
        bio: "家里有3只猫主子",
        location: "广州",
      },
    }),
    prisma.user.upsert({
      where: { username: "david" },
      update: {},
      create: {
        username: "david",
        password: hashedPassword,
        nickname: "宠物达人",
        bio: "养宠经验丰富",
        location: "深圳",
      },
    }),
    prisma.user.upsert({
      where: { username: "demo" },
      update: {},
      create: {
        username: "demo",
        password: hashedPassword,
        nickname: "演示用户",
        bio: "演示账号",
        location: "北京",
      },
    }),
  ])

  console.log(`Created ${users.length} users`)

  // Create pets
  const pets = await Promise.all([
    prisma.pet.create({
      data: {
        ownerId: users[0].id,
        name: "小橘",
        species: "cat",
        breed: "中华田园猫",
        age: 2,
        gender: "female",
        personality: "活泼,粘人,好奇",
        photo: "/pets/cat1.svg",
        description: "可爱的小橘猫，喜欢晒太阳",
      },
    }),
    prisma.pet.create({
      data: {
        ownerId: users[1].id,
        name: "旺财",
        species: "dog",
        breed: "金毛",
        age: 3,
        gender: "male",
        personality: "友善,聪明,活泼",
        photo: "/pets/dog1.svg",
        description: "金毛寻回犬，性格温顺",
      },
    }),
    prisma.pet.create({
      data: {
        ownerId: users[2].id,
        name: "布丁",
        species: "cat",
        breed: "英短",
        age: 1,
        gender: "male",
        personality: "安静,胆小,贪吃",
        photo: "/pets/cat2.svg",
        description: "英短蓝猫，圆滚滚的",
      },
    }),
    prisma.pet.create({
      data: {
        ownerId: users[3].id,
        name: "豆豆",
        species: "dog",
        breed: "柯基",
        age: 2,
        gender: "female",
        personality: "调皮,勇敢,精力旺盛",
        photo: "/pets/dog2.svg",
        description: "短腿柯基，走路屁股一扭一扭的",
      },
    }),
    prisma.pet.create({
      data: {
        ownerId: users[0].id,
        name: "咪咪",
        species: "cat",
        breed: "布偶",
        age: 1,
        gender: "female",
        personality: "温柔,优雅,粘人",
        photo: "/pets/cat3.svg",
        description: "布偶猫，蓝色眼睛超美",
      },
    }),
    prisma.pet.create({
      data: {
        ownerId: users[1].id,
        name: "哈利",
        species: "dog",
        breed: "哈士奇",
        age: 4,
        gender: "male",
        personality: "二哈,拆家,搞笑",
        photo: "/pets/dog3.svg",
        description: "纯正二哈，每天都在犯傻",
      },
    }),
    prisma.pet.create({
      data: {
        ownerId: users[2].id,
        name: "小白",
        species: "cat",
        breed: "波斯猫",
        age: 3,
        gender: "female",
        personality: "高贵,安静,傲娇",
        photo: "/pets/cat4.svg",
        description: "白色波斯猫，长毛飘飘",
      },
    }),
    prisma.pet.create({
      data: {
        ownerId: users[3].id,
        name: "黑豆",
        species: "dog",
        breed: "柴犬",
        age: 2,
        gender: "male",
        personality: "倔强,忠诚,呆萌",
        photo: "/pets/dog4.svg",
        description: "柴犬，笑起来超治愈",
      },
    }),
  ])

  console.log(`Created ${pets.length} pets`)

  // Create posts
  const posts = await Promise.all([
    prisma.post.create({
      data: {
        authorId: users[0].id,
        content: "今天带小橘去打了疫苗，表现得很乖！医生都夸它听话呢~ 回家奖励了罐头！",
        likesCount: 42,
      },
    }),
    prisma.post.create({
      data: {
        authorId: users[1].id,
        content: "旺财今天学会了一个新技能——握手！用了十分钟就学会了，我家狗子也太聪明了吧！",
        likesCount: 89,
      },
    }),
    prisma.post.create({
      data: {
        authorId: users[2].id,
        content: "布丁最近好像有点不开心，是不是该给它找个小伙伴？大家有什么建议吗？",
        likesCount: 35,
      },
    }),
    prisma.post.create({
      data: {
        authorId: users[3].id,
        content: "豆豆今天在公园认识了一只萨摩耶，两个小家伙玩得可开心了！",
        likesCount: 67,
      },
    }),
    prisma.post.create({
      data: {
        authorId: users[0].id,
        content: "强烈推荐这款猫粮！我家猫咪吃了之后毛发光亮了很多，肠胃也好了很多。",
        likesCount: 123,
      },
    }),
  ])

  console.log(`Created ${posts.length} posts`)

  // Create questions with AI answers
  const questions = await Promise.all([
    prisma.question.create({
      data: {
        authorId: users[2].id,
        title: "猫咪一直打喷嚏是怎么回事？",
        content: "我家布丁最近一直打喷嚏，但精神很好，食欲也正常。需要去医院吗？",
        category: "health",
        views: 234,
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[3].id,
        title: "狗狗多大可以开始训练？",
        content: "我家柯基3个月了，可以开始教它上厕所了吗？还是等大一点？",
        category: "behavior",
        views: 456,
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[0].id,
        title: "猫粮应该怎么选择？",
        content: "市面上的猫粮太多了，有什么推荐的吗？希望性价比高的。",
        category: "nutrition",
        views: 678,
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[1].id,
        title: "金毛掉毛严重怎么办？",
        content: "我家旺财掉毛太厉害了，每天扫地都是一堆毛，有什么解决办法吗？",
        category: "grooming",
        views: 345,
      },
    }),
    prisma.question.create({
      data: {
        authorId: users[2].id,
        title: "猫咪便秘怎么处理？",
        content: "布丁好像有点便秘，两天没便便了，有什么办法可以帮到它吗？",
        category: "health",
        views: 189,
      },
    }),
  ])

  console.log(`Created ${questions.length} questions`)

  // Create AI answers
  const aiAnswers = [
    {
      questionId: questions[0].id,
      content: `你好！猫咪打喷嚏可能有以下几种原因：

1. **普通感冒**：如果只是偶尔打喷嚏，没有其他症状，可能是轻微感冒，注意保暖就好。

2. **过敏**：有些猫咪对花粉、尘螨过敏，也会打喷嚏。

3. **病毒感染**：如果是连续打喷嚏伴有眼泪或鼻涕，可能是猫疱疹病毒或猫杯状病毒，需要及时就医。

**建议**：先观察2-3天，如果症状持续或加重，最好带去宠物医院检查一下。

平时可以给猫咪补充一些赖氨酸，增强免疫力。`,
      isAIBot: true,
    },
    {
      questionId: questions[1].id,
      content: `3个月的柯基完全可以开始基础训练啦！这个年龄段是学习的黄金期。

**建议的训练顺序**：
1. 先教会在指定地点上厕所（最重要）
2. 基础指令：坐、等、来
3. 笼内训练
4. 牵绳行走

**注意事项**：
- 每次训练时间控制在5-10分钟
- 用零食奖励效果最好
- 保持耐心，不要惩罚
- 一家人训练口令要统一

柯基很聪明，学东西很快的！加油~`,
      isAIBot: true,
    },
    {
      questionId: questions[2].id,
      content: `选择猫粮主要看以下几点：

**看配料表**：
- 第一位必须是肉类（鲜肉 > 肉粉 > 谷物）
- 谷物越少越好
- 避免人工防腐剂和色素

**推荐品牌**（性价比高的）：
- 皇家室内成猫粮：品质稳定
- 渴望六种鱼：动物蛋白含量高
- 网易严选：国产中不错选择

**喂食建议**：
- 成猫每天50-70g
- 分为2-3次喂
- 保持饮水充足

不要频繁换粮，会导致猫咪肠胃不适哦！`,
      isAIBot: true,
    },
    {
      questionId: questions[3].id,
      content: `金毛掉毛是正常现象，尤其是换季时。给你几个建议：

**日常护理**：
1. 每天梳毛1-2次，用针梳或褪毛梳
2. 洗完澡后彻底吹干
3. 定期清理家中毛发

**饮食调节**：
1. 补充Omega-3脂肪酸（鱼油）
2. 适当喂些蛋黄（美毛）
3. 选择含深海鱼油的狗粮

**注意区分**：
- 季节性掉毛：正常，多梳毛
- 局部秃毛+红肿：可能是皮肤病，要就医

希望对你有帮助！`,
      isAIBot: true,
    },
    {
      questionId: questions[4].id,
      content: `猫咪便秘可以尝试以下方法：

**轻微便秘**：
1. 多喂水（罐头骗水）
2. 喂化毛膏（含有通便成分）
3. 吃点南瓜泥（蒸熟不加调料）

**促进排便**：
1. 轻轻按摩肚子（顺时针）
2. 增加运动量
3. 喂益生菌

**严重情况**：
如果超过3天没排便，或者猫咪表现出不适，建议立即就医，可能需要通便处理。

平时预防：多吃湿粮、保证饮水充足、适当运动。`,
      isAIBot: true,
    },
  ]

  for (const answer of aiAnswers) {
    await prisma.answer.create({
      data: {
        ...answer,
        authorId: users[4].id, // Use demo user as AI bot
      },
    })
  }

  console.log(`Created ${aiAnswers.length} AI answers`)

  // Create walk routes
  const walkRoutes = await Promise.all([
    prisma.walkRoute.create({
      data: {
        authorId: users[0].id,
        title: "朝阳公园遛宠区",
        cover: "/covers/walk1.svg",
        distance: "3.2km",
        duration: "45分钟",
        difficulty: "轻松",
        location: "北京市朝阳区朝阳公园",
        latitude: 39.9214,
        longitude: 116.4885,
        description: "公园内有专门的宠物活动区，周末很多宠友在这里聚会。",
      },
    }),
    prisma.walkRoute.create({
      data: {
        authorId: users[1].id,
        title: "滨江宠物乐园",
        cover: "/covers/walk2.svg",
        distance: "5km",
        duration: "1小时15分钟",
        difficulty: "中等",
        location: "上海市浦东新区滨江绿地",
        latitude: 31.2304,
        longitude: 121.4737,
        description: "沿江边有大片草坪，适合狗狗奔跑玩耍。",
      },
    }),
    prisma.walkRoute.create({
      data: {
        authorId: users[2].id,
        title: "宠物友好咖啡厅",
        cover: "/covers/walk3.svg",
        distance: "1.5km",
        duration: "25分钟",
        difficulty: "轻松",
        location: "广州市天河区太古汇",
        latitude: 23.1291,
        longitude: 113.3214,
        description: "可以带宠物进入的咖啡厅，还有宠物专属菜单。",
      },
    }),
    prisma.walkRoute.create({
      data: {
        authorId: users[3].id,
        title: "社区宠物花园",
        cover: "/covers/walk4.svg",
        distance: "2km",
        duration: "30分钟",
        difficulty: "中等",
        location: "深圳市南山区深圳湾社区",
        latitude: 22.5014,
        longitude: 113.9314,
        description: "小区内的宠物专属花园，有饮水点和便便处理设施。",
      },
    }),
  ])

  console.log(`Created ${walkRoutes.length} walk routes`)

  console.log("Seeding completed!")
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
