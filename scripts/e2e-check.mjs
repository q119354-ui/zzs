const base = "http://127.0.0.1:3000"
let cookie = ""
let pass = 0
let fail = 0

function check(name, cond, extra = "") {
  if (cond) {
    pass++
    console.log("  ok  " + name)
  } else {
    fail++
    console.log("  FAIL " + name, extra)
  }
}

async function req(path, options = {}) {
  const res = await fetch(base + path, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(cookie ? { cookie } : {}),
      ...(options.headers || {}),
    },
  })
  const text = await res.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = text
  }
  return { status: res.status, data }
}

async function main() {
  const username = "tester" + Date.now().toString().slice(-6)

  console.log("1) 注册 / 登录")
  let r = await req("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, password: "test123456" }),
  })
  check("register 200", r.status === 200, JSON.stringify(r.data))
  check("注册返回 token", Boolean(r.data?.token))
  cookie = "token=" + r.data.token

  r = await req("/api/auth/me")
  check("me 返回本人", r.data?.username === username, JSON.stringify(r.data))

  console.log("2) 动态发布 / 点赞 / 评论")
  r = await req("/api/posts/create", {
    method: "POST",
    body: JSON.stringify({ content: "端到端测试：我家猫咪今天很乖" }),
  })
  check("create post 201", r.status === 201, JSON.stringify(r.data))
  const post = r.data
  check("动态带作者信息", post?.author?.username === username)

  r = await req("/api/posts?limit=5")
  check("列表包含新动态", Array.isArray(r.data) && r.data.some((p) => p.id === post.id))
  check("列表 liked 字段存在", r.data[0] && typeof r.data[0].liked === "boolean")

  r = await req(`/api/posts/${post.id}/like`, { method: "POST" })
  check("点赞返回 liked=true", r.data?.liked === true, JSON.stringify(r.data))

  r = await req(`/api/posts/${post.id}`)
  check("详情 liked=true", r.data?.liked === true)
  check("详情点赞数 1", r.data?.likesCount === 1, String(r.data?.likesCount))

  r = await req(`/api/posts/${post.id}/comments`, {
    method: "POST",
    body: JSON.stringify({ content: "测试评论" }),
  })
  check("评论 200", r.status === 200, JSON.stringify(r.data))
  check("评论作者正确", r.data?.author?.username === username)

  r = await req(`/api/posts/${post.id}/comments`)
  check("评论列表非空", Array.isArray(r.data) && r.data.length >= 1)

  r = await req(`/api/posts/${post.id}/like`, { method: "POST" })
  check("再次点击取消点赞", r.data?.liked === false)

  console.log("3) 宠物收藏")
  r = await req("/api/matches?limit=10")
  check("宠物列表 200", r.status === 200 && Array.isArray(r.data))
  check("宠物列表不泄露密码", r.data.every((p) => p.owner && p.owner.password === undefined))
  const pet = r.data.find((p) => p.owner.username !== username)
  r = await req("/api/matches/create", { method: "POST", body: JSON.stringify({ petId: pet.id }) })
  check("收藏宠物 201", r.status === 201 && r.data.liked === true, JSON.stringify(r.data))

  r = await req(`/api/pets/${pet.id}`)
  check("宠物详情 liked=true", r.data?.liked === true)

  r = await req("/api/matches/create", { method: "POST", body: JSON.stringify({ petId: pet.id }) })
  check("再点取消收藏", r.data?.liked === false)

  console.log("4) 用户主页聚合")
  r = await req("/api/auth/me")
  r = await req(`/api/users/${r.data.id}`)
  check("主页 200", r.status === 200, JSON.stringify(r.data).slice(0, 120))
  check("主页含自己的动态", r.data?.posts?.some((p) => p.id === post.id))
  check("主页 isSelf", r.data?.isSelf === true)

  console.log("5) 遛宠路线")
  r = await req("/api/walk/routes")
  check("路线列表 200", r.status === 200 && Array.isArray(r.data))
  check("种子路线 >=4", r.data.length >= 4, String(r.data.length))
  check("种子路线有封面", r.data.filter((x) => Boolean(x.cover)).length >= 4)
  check("种子路线有距离/时长", r.data.filter((x) => x.distance && x.duration).length >= 4)

  r = await req("/api/walk/routes", {
    method: "POST",
    body: JSON.stringify({
      title: "测试路线",
      location: "测试公园",
      distance: "1km",
      duration: "15分钟",
      difficulty: "轻松",
      description: "自动化测试创建",
    }),
  })
  check("创建路线 201", r.status === 201, JSON.stringify(r.data))
  const routeId = r.data?.id

  r = await req(`/api/walk/routes/${routeId}`)
  check("路线详情 200", r.status === 200 && r.data?.title === "测试路线")
  check("路线作者正确", r.data?.author?.username === username)

  console.log("6) 未登录权限")
  const saved = cookie
  cookie = ""
  r = await req("/api/posts/create", { method: "POST", body: JSON.stringify({ content: "x" }) })
  check("未登录发动态 401", r.status === 401)
  r = await req("/api/matches/create", { method: "POST", body: JSON.stringify({ petId: pet.id }) })
  check("未登录收藏 401", r.status === 401)
  cookie = saved

  console.log("7) AI 助手兜底")
  r = await req("/api/chat", { method: "POST", body: JSON.stringify({ message: "猫咪打喷嚏怎么办" }) })
  check("chat 200", r.status === 200)
  check("chat 有回答文本", typeof r.data?.response === "string" && r.data.response.length > 10)

  console.log("8) 页面渲染")
  for (const [path, needle] of [
    ["/", "PawPal"],
    ["/posts", "社区动态"],
    ["/match", "宠物相亲"],
    ["/walk", "遛宠地点"],
    ["/walk/routes", "遛宠路线"],
    ["/games", "游戏竞技场"],
    ["/login", "演示账号"],
    ["/register", "创建账号"],
    ["/profile", "加载中"],
  ]) {
    const res = await fetch(base + path)
    const html = await res.text()
    check(`GET ${path} 200 且含「${needle}」`, res.status === 200 && html.includes(needle))
  }

  console.log(`\n结果：通过 ${pass} 项，失败 ${fail} 项`)
  process.exit(fail === 0 ? 0 : 1)
}

main().catch((e) => {
  console.error("测试脚本异常", e)
  process.exit(1)
})
