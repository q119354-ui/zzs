import { NextResponse } from "next/server"
import { verifyToken } from "@/lib/auth"

export async function GET() {
  const authHeader = process.env.NEXT_PUBLIC_AUTH_HEADER || "x-user-id"

  return NextResponse.json({
    message: "PawPal API is running",
    version: "1.0.0",
    endpoints: {
      auth: {
        register: "POST /api/auth/register",
        login: "POST /api/auth/login",
      },
      posts: {
        list: "GET /api/posts",
        create: "POST /api/posts",
      },
      questions: {
        list: "GET /api/questions",
        create: "POST /api/questions",
      },
    },
  })
}
