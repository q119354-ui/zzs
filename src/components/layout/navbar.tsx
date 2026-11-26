"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { PawPrint, Home, Heart, Map, Route, User, Menu, X, MessageSquare, Gamepad2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { useAuthStore } from "@/stores/auth"
import { clearTokenCookie } from "@/lib/api"
import { Button } from "@/components/ui/button"

const navItems = [
  { href: "/", label: "首页", icon: Home },
  { href: "/match", label: "相亲", icon: Heart },
  { href: "/walk", label: "遛宠", icon: Map },
  { href: "/walk/routes", label: "路线", icon: Route },
  { href: "/posts", label: "动态", icon: MessageSquare },
  { href: "/games", label: "游戏", icon: Gamepad2 },
]

export function Navbar() {
  const pathname = usePathname()
  const router = useRouter()
  const { user, logout, setAuth } = useAuthStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    clearTokenCookie()
    logout()
    router.push("/")
    router.refresh()
    setIsMobileMenuOpen(false)
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  // 刷新页面后如果 store 为空但 cookie 仍有效，向服务端确认登录状态
  useEffect(() => {
    if (user) return
    let cancelled = false
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then((me) => {
        if (!cancelled && me?.id) setAuth(me, "")
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [user, setAuth])

  return (
    <>
      <nav className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur border-b-2 border-orange-100 shadow-sm">
        <div className="container mx-auto flex h-14 items-center justify-between px-4">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-orange-400 to-rose-400 flex items-center justify-center shadow-md shadow-orange-200">
              <PawPrint className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-orange-500 to-rose-500 bg-clip-text text-transparent">
              PawPal
            </span>
          </Link>

          {/* 桌面端导航 - md 及以上显示 */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Link key={item.href} href={item.href}>
                  <Button
                    variant={isActive ? "default" : "ghost"}
                    size="sm"
                    className={cn(
                      "gap-2 rounded-xl transition-all duration-200",
                      isActive 
                        ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md shadow-orange-200 hover:from-orange-600 hover:to-rose-600" 
                        : "hover:bg-orange-50 hover:text-orange-600"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              )
            })}
          </div>

          {/* 桌面端用户区域 - md 及以上显示 */}
          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link href="/profile">
                  <Button variant="ghost" size="sm" className="gap-2 rounded-xl hover:bg-orange-50">
                    <User className="h-4 w-4" />
                    <span className="hidden sm:inline">{user.nickname || user.username}</span>
                  </Button>
                </Link>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleLogout}
                  className="rounded-xl border-orange-200 hover:bg-orange-50 hover:text-orange-600 hover:border-orange-300"
                >
                  退出
                </Button>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="rounded-xl hover:bg-orange-50">登录</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 shadow-md shadow-orange-200">
                    注册
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* 移动端汉堡菜单按钮 - 小于 md 显示 */}
          <button
            className="md:hidden p-2 -mr-2 rounded-xl hover:bg-orange-50 transition-colors"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-label="打开菜单"
          >
            <Menu className="h-6 w-6 text-gray-600" />
          </button>
        </div>
      </nav>

      {/* 移动端菜单抽屉 */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[9999] md:hidden">
          {/* 背景遮罩 */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={closeMobileMenu}
          />
          
          {/* 菜单面板 */}
          <div className="absolute right-0 top-0 h-full w-72 max-w-[80vw] bg-white shadow-xl animate-slide-in">
            {/* 菜单头部 */}
            <div className="flex items-center justify-between p-4 border-b border-orange-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-rose-400 flex items-center justify-center">
                  <PawPrint className="h-4 w-4 text-white" />
                </div>
                <span className="font-bold text-orange-600">PawPal</span>
              </div>
              <button
                className="p-2 rounded-xl hover:bg-orange-50 transition-colors"
                onClick={closeMobileMenu}
                aria-label="关闭菜单"
              >
                <X className="h-5 w-5 text-gray-600" />
              </button>
            </div>

            {/* 导航项 */}
            <div className="p-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href
                return (
                  <Link key={item.href} href={item.href} onClick={closeMobileMenu}>
                    <div
                      className={cn(
                        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200",
                        isActive 
                          ? "bg-gradient-to-r from-orange-500 to-rose-500 text-white shadow-md" 
                          : "hover:bg-orange-50 text-gray-700"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                  </Link>
                )
              })}
            </div>

            {/* 分隔线 */}
            <div className="mx-4 border-t border-orange-100" />

            {/* 用户区域 */}
            <div className="p-4">
              {user ? (
                <div className="space-y-3">
                  <Link href="/profile" onClick={closeMobileMenu}>
                    <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-orange-50 transition-colors">
                      <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                        <User className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{user.nickname || user.username}</p>
                        <p className="text-xs text-gray-500">查看个人资料</p>
                      </div>
                    </div>
                  </Link>
                  <Button 
                    variant="outline" 
                    className="w-full rounded-xl border-orange-200 hover:bg-orange-50 hover:text-orange-600"
                    onClick={handleLogout}
                  >
                    退出登录
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <Link href="/login" onClick={closeMobileMenu}>
                    <Button variant="outline" className="w-full rounded-xl border-orange-200 hover:bg-orange-50">
                      登录
                    </Button>
                  </Link>
                  <Link href="/register" onClick={closeMobileMenu}>
                    <Button className="w-full rounded-xl bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600">
                      注册
                    </Button>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes slide-in {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        .animate-slide-in {
          animation: slide-in 0.2s ease-out;
        }
      `}</style>
    </>
  )
}
