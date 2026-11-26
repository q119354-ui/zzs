import { NextRequest, NextResponse } from "next/server"
import OpenAI from "openai"

const SYSTEM_PROMPT = `你是 PawPal 的 AI 宠物助手，专门为猫狗主人提供帮助。你需要：

1. 回答关于宠物护理、喂养、训练、健康等方面的问题
2. 用温暖、友好的语气与用户交流，像一个贴心的宠物专家朋友
3. 回答要专业但易于理解，适合普通宠物主人理解
4. 如果问题超出宠物相关范围，可以礼貌地引导回到宠物话题
5. 可以适当添加一些可爱的小表情或emoji来增加亲切感
6. 回答控制在合理长度内，不要过于冗长

记住：你是一个专为宠物主人服务的 AI 助手，名字叫"毛毛"。`

const FALLBACK = `抱歉，AI 助手暂时没有接入大模型（未配置 OPENAI_API_KEY）。\n\n不过我可以先给你一些建议：\n\n🐾 狗狗训练：建议使用正向激励法，用零食奖励好行为\n🐱 猫咪护理：定期梳毛可以帮助减少毛球\n\n在 .env 里配置 OPENAI_API_KEY（可选 OPENAI_BASE_URL / OPENAI_MODEL）即可开启真实对话。`

export async function POST(request: NextRequest) {
  try {
    const { message } = await request.json()

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "请提供有效的问题" }, { status: 400 })
    }

    // 未配置 Key 时返回内置建议，而不是直接报错
    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json({ response: FALLBACK })
    }

    // 运行时才初始化，避免构建/未配置时报错
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
    })

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: message },
      ],
      max_tokens: 1000,
      temperature: 0.8,
    })

    const response = completion.choices[0]?.message?.content || "抱歉，我现在无法回答这个问题。"

    return NextResponse.json({ response })
  } catch (error) {
    console.error("Chat API Error:", error)

    if (error instanceof OpenAI.APIError) {
      return NextResponse.json({ error: "AI 服务暂时不可用，请稍后再试" }, { status: 500 })
    }

    return NextResponse.json({ error: "发生了一些问题，请稍后再试" }, { status: 500 })
  }
}
