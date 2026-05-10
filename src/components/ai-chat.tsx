"use client"

import { useState, useRef, useEffect } from "react"
import { Search, X, Sparkles, TrendingUp, Send, ChevronDown } from "lucide-react"
import ReactMarkdown from "react-markdown"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface Message {
  id: string
  role: "user" | "assistant"
  content: string
}

const HOT_SEARCHES = [
  "如何训练狗狗定点上厕所",
  "猫咪驱虫多久一次比较好",
  "狗粮和猫粮可以混着吃吗",
  "猫咪为什么喜欢蹭人",
  "如何带宠物坐飞机",
  "老年宠物护理注意事项",
]

const SEARCH_SUGGESTIONS = [
  { keyword: "疫苗接种", suggestions: ["狗狗疫苗接种时间表", "猫咪疫苗多少钱", "疫苗前后注意事项"] },
  { keyword: "饮食", suggestions: ["宠物不能吃的食物", "自制狗粮食谱", "猫粮推荐品牌"] },
  { keyword: "训练", suggestions: ["如何教猫咪握手", "狗狗定点上厕所训练", "纠正狗狗咬人"] },
  { keyword: "健康", suggestions: ["宠物常见疾病", "如何判断宠物发烧", "定期体检项目"] },
  { keyword: "美容", suggestions: ["给猫咪洗澡技巧", "狗狗多久洗一次澡", "宠物指甲修剪方法"] },
  { keyword: "行为", suggestions: ["猫咪乱叫怎么办", "狗狗分离焦虑", "猫咪磨爪原因"] },
]

function getSuggestions(query: string) {
  if (!query.trim()) return []
  const lowerQuery = query.toLowerCase()
  const suggestions: string[] = []

  SEARCH_SUGGESTIONS.forEach(group => {
    if (group.keyword.includes(lowerQuery) || lowerQuery.includes(group.keyword)) {
      suggestions.push(...group.suggestions.slice(0, 2))
    } else {
      group.suggestions.forEach(suggestion => {
        if (suggestion.includes(query) || suggestion.toLowerCase().includes(lowerQuery)) {
          suggestions.push(suggestion)
        }
      })
    }
  })

  return [...new Set(suggestions)].slice(0, 5)
}

export function AISearchBar() {
  const [query, setQuery] = useState("")
  const [messages, setMessages] = useState<Message[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [suggestions, setSuggestions] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const chatContainerRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    if (messages.length > 0) {
      scrollToBottom()
    }
  }, [messages])

  useEffect(() => {
    setSuggestions(getSuggestions(query))
  }, [query])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleSuggestionClick = (text: string) => {
    setQuery(text)
    setShowSuggestions(false)
    inputRef.current?.focus()
  }

  const handleHotSearchClick = (text: string) => {
    setQuery(text)
    handleSubmit({ preventDefault: () => {} } as React.FormEvent)
  }

  const openChat = () => {
    setIsOpen(true)
    setTimeout(() => {
      scrollToBottom()
    }, 100)
  }

  const closeChat = () => {
    setIsOpen(false)
    setMessages([])
    setQuery("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!query.trim() || isLoading) return

    setShowSuggestions(false)
    openChat()

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: query.trim(),
    }

    setMessages((prev) => [...prev, userMessage])
    setQuery("")
    setIsLoading(true)

    try {
      const response = await fetch("http://127.0.0.1:8000/api/consult", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          species: "auto",
          concern_type: "auto",
          message: query.trim(),
          context: "",
        }),
      })

      const data = await response.json()

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.markdown || data.summary || "抱歉，暂时无法回答这个问题。",
      }

      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: "抱歉，无法连接到宠物顾问服务。请确保 agent 服务正在运行（`cd agent && uvicorn app.main:app --reload`）。",
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto mb-6">
        <div className="relative z-[60]">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
          <Input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setShowSuggestions(true)}
            placeholder="问问 AI 助手..."
            className="w-full pl-12 pr-24 h-11 text-base rounded-2xl border-gray-200 focus:border-orange-400 focus:ring-orange-400 shadow-sm bg-white"
            disabled={isLoading}
          />
          <Button
            type="submit"
            size="sm"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-4 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600"
            disabled={!query.trim() || isLoading}
          >
            问问 AI
          </Button>

          {showSuggestions && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden z-50">
              {suggestions.length > 0 && (
                <div className="p-3 border-b border-gray-100">
                  <p className="text-xs text-gray-400 mb-2 font-medium">搜索补全</p>
                  {suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-lg transition-colors text-left"
                    >
                      <Search className="h-3.5 w-3.5 text-gray-400" />
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              <div className="p-3">
                <p className="text-xs text-gray-400 mb-2 font-medium flex items-center gap-1">
                  <TrendingUp className="h-3.5 w-3.5" />
                  热门问题
                </p>
                <div className="flex flex-wrap gap-2">
                  {HOT_SEARCHES.map((hot, index) => (
                    <button
                      key={index}
                      onClick={() => handleHotSearchClick(hot)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 bg-gray-50 hover:bg-orange-50 hover:text-orange-600 rounded-full transition-colors"
                    >
                      <span className="text-xs font-medium text-gray-400">{index + 1}</span>
                      <span className="truncate max-w-[120px]">{hot}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </form>

      {/* AI 对话面板 - 移动端全屏底部弹出 */}
      {isOpen && (
        <div className="fixed inset-0 z-50 bg-gradient-to-b from-amber-50 to-orange-50 flex flex-col md:flex md:items-center md:justify-center">
          {/* 头部 */}
          <div className="w-full max-w-2xl bg-white/95 backdrop-blur border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-rose-400 flex items-center justify-center shadow-lg shadow-orange-200">
                <Sparkles className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">AI 助手</h3>
                <p className="text-xs text-gray-500">随时为你解答宠物问题</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-full"
              onClick={closeChat}
            >
              <ChevronDown className="h-5 w-5" />
            </Button>
          </div>

          {/* 消息区域 */}
          <div
            ref={chatContainerRef}
            className="flex-1 w-full max-w-2xl overflow-y-auto px-4 py-4 space-y-4"
          >
            {messages.length === 0 && (
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center rounded-full bg-gradient-to-br from-orange-100 to-rose-100 p-4 mb-4">
                  <Sparkles className="h-8 w-8 text-orange-500" />
                </div>
                <p className="text-gray-600 mb-4">你好！有什么关于宠物的问题吗？</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {HOT_SEARCHES.slice(0, 3).map((hot, index) => (
                    <button
                      key={index}
                      onClick={() => handleHotSearchClick(hot)}
                      className="px-3 py-1.5 text-sm text-orange-600 bg-orange-50 hover:bg-orange-100 rounded-full transition-colors"
                    >
                      {hot.length > 15 ? hot.slice(0, 15) + "..." : hot}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-2 ${message.role === "user" ? "flex-row-reverse" : ""}`}
              >
                {message.role === "assistant" && (
                  <Avatar className="h-8 w-8 mt-1">
                    <AvatarFallback className="bg-gradient-to-br from-orange-400 to-rose-400 text-white text-xs">
                      AI
                    </AvatarFallback>
                  </Avatar>
                )}
                <div
                  className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
                    message.role === "user"
                      ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white rounded-tr-md"
                      : "bg-white text-gray-800 rounded-tl-md border border-gray-100"
                  }`}
                >
                  {message.role === "assistant" ? (
                    <div className="text-sm leading-relaxed prose prose-sm max-w-none prose-p:my-1 prose-headers:my-2 prose-headers:text-gray-900 prose-p:text-gray-700 prose-li:text-gray-700 prose-strong:text-gray-900 prose-ul:my-1">
                      <ReactMarkdown>{message.content}</ReactMarkdown>
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  )}
                </div>
                {message.role === "user" && (
                  <Avatar className="h-8 w-8 mt-1">
                    <AvatarFallback className="bg-gray-200 text-xs">我</AvatarFallback>
                  </Avatar>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-gradient-to-br from-orange-400 to-rose-400 text-white text-xs">
                    AI
                  </AvatarFallback>
                </Avatar>
                <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-md px-4 py-3 shadow-sm">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                    <div className="w-2 h-2 bg-orange-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* 输入区域 */}
          <div className="w-full max-w-2xl bg-white border-t border-gray-100 px-4 py-3">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <Input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="输入你的问题..."
                className="flex-1 h-11 rounded-xl border-gray-200 focus:border-orange-400 focus:ring-orange-400 bg-gray-50"
                disabled={isLoading}
              />
              <Button
                type="submit"
                size="icon"
                className="h-11 w-11 rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 shrink-0"
                disabled={!query.trim() || isLoading}
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
