import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, User, Lock, KeyRound, ArrowLeft, Sparkles } from "lucide-react";
import { useAuthStore } from "@/store/authStore";

type Mode = "login" | "register";

export default function AuthPage() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const [mode, setMode] = useState<Mode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [inviteCode, setInviteCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const url =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const body =
        mode === "login"
          ? { username, password }
          : { username, password, role: "user", inviteCode: inviteCode || undefined };
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setAuth(data.token, data.user);
      } else {
        setError(data.error || "操作失败");
      }
    } catch {
      setError("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex min-h-screen flex-col items-center justify-center px-6 pt-20 pb-12"
    >
      {/* 装饰 */}
      <div className="absolute left-6 top-32 float-heart text-4xl" style={{ animationDelay: "0s" }}>💌</div>
      <div className="absolute right-8 top-44 gentle-wiggle text-3xl" style={{ animationDelay: "0.5s" }}>
        🦋
      </div>
      <div className="absolute left-12 bottom-44 twinkle-star text-2xl" style={{ animationDelay: "0.2s" }}>
        ✨
      </div>
      <div className="absolute right-16 top-72 twinkle-star text-xl" style={{ animationDelay: "0.8s" }}>
        💫
      </div>
      <div className="absolute left-20 top-64 gentle-wiggle text-2xl" style={{ animationDelay: "1s" }}>
        🦋
      </div>

      {/* 标题 */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
        className="mb-10 text-center"
      >
        <div className="mb-6 flex justify-center">
          <div className="relative">
            <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-pink-400 via-rose-400 to-orange-300 opacity-50 blur-lg animate-pulse" />
            <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-pink-400 via-rose-400 to-orange-300 shadow-2xl heart-beat">
              <Heart className="h-12 w-12 fill-white text-white" />
            </div>
          </div>
        </div>
        <h1 className="text-4xl font-bold gradient-text">
          {mode === "login" ? "欢迎回来" : "开启浪漫之旅"}
        </h1>
        <p className="mt-4 text-lg text-gray-400">
          {mode === "login" ? "登录后继续你的约会邀请 💕" : "注册账号接收专属约会邀请 💝"}
        </p>
      </motion.div>

      {/* 表单卡片 */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.35, duration: 0.6, ease: [0.34, 1.56, 0.64, 1] }}
        className="relative w-full max-w-md"
      >
        {/* 卡片外发光 */}
        <div className="absolute -inset-1 rounded-[2rem] bg-gradient-to-r from-pink-400 via-rose-400 to-orange-300 opacity-30 blur-xl" />
        
        <div className="relative rounded-[2rem] bg-white/80 p-10 shadow-2xl backdrop-blur-2xl border border-white/60">
          {/* 卡片顶部装饰 */}
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <div className="flex gap-1.5">
              <div className="h-2 w-2 rounded-full bg-pink-400" />
              <div className="h-2 w-2 rounded-full bg-rose-400" />
              <div className="h-2 w-2 rounded-full bg-orange-300" />
            </div>
          </div>

          {/* 模式切换 */}
          <div className="mb-8 relative">
            <div className="flex rounded-full bg-gradient-to-r from-pink-50 via-rose-50 to-orange-50 p-1.5 shadow-inner">
              <button
                type="button"
                onClick={() => { setMode("login"); setError(""); }}
                className={`flex-1 rounded-full py-3.5 text-base font-semibold transition-all duration-300 ${
                  mode === "login" 
                    ? "bg-white text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-rose-500 shadow-lg scale-105" 
                    : "text-gray-400 hover:text-gray-500"
                }`}
              >
                登录
              </button>
              <button
                type="button"
                onClick={() => { setMode("register"); setError(""); }}
                className={`flex-1 rounded-full py-3.5 text-base font-semibold transition-all duration-300 ${
                  mode === "register" 
                    ? "bg-white text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-orange-400 shadow-lg scale-105" 
                    : "text-gray-400 hover:text-gray-500"
                }`}
              >
                注册
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 用户名 */}
            <div className="group">
              <label className="mb-2.5 block text-sm font-medium text-gray-500 flex items-center gap-2">
                <User className="h-4 w-4 text-pink-400" />
                用户名
              </label>
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-pink-200 to-rose-200 opacity-0 group-focus-within:opacity-50 blur transition-opacity duration-300" />
                <div className="relative">
                  <User className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-pink-400 group-focus-within:text-rose-500 transition-colors" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="请输入用户名"
                    className="w-full rounded-2xl border-2 border-pink-100 bg-white/80 py-4 pl-14 pr-5 text-base text-gray-700 outline-none transition-all duration-300 placeholder:text-gray-300 focus:border-rose-300 focus:bg-white focus:shadow-lg focus:shadow-rose-100/50"
                    required
                  />
                </div>
              </div>
            </div>

            {/* 密码 */}
            <div className="group">
              <label className="mb-2.5 block text-sm font-medium text-gray-500 flex items-center gap-2">
                <Lock className="h-4 w-4 text-pink-400" />
                密码
              </label>
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-pink-200 to-rose-200 opacity-0 group-focus-within:opacity-50 blur transition-opacity duration-300" />
                <div className="relative">
                  <Lock className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-pink-400 group-focus-within:text-rose-500 transition-colors" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="请输入密码"
                    className="w-full rounded-2xl border-2 border-pink-100 bg-white/80 py-4 pl-14 pr-5 text-base text-gray-700 outline-none transition-all duration-300 placeholder:text-gray-300 focus:border-rose-300 focus:bg-white focus:shadow-lg focus:shadow-rose-100/50"
                    required
                  />
                </div>
              </div>
            </div>

            {/* 邀请码（仅注册时显示） */}
            {mode === "register" && (
              <motion.div
                initial={{ opacity: 0, height: 0, y: -10 }}
                animate={{ opacity: 1, height: "auto", y: 0 }}
                exit={{ opacity: 0, height: 0, y: -10 }}
                transition={{ duration: 0.3, ease: [0.34, 1.56, 0.64, 1] }}
                className="group"
              >
                <label className="mb-2.5 block text-sm font-medium text-gray-500 flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-rose-400" />
                  邀请码 <span className="text-gray-300 font-normal">（TA给你的专属码）</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-rose-200 to-orange-200 opacity-0 group-focus-within:opacity-50 blur transition-opacity duration-300" />
                  <div className="relative">
                    <KeyRound className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-rose-400 group-focus-within:text-orange-500 transition-colors" />
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      placeholder="6位邀请码"
                      maxLength={6}
                      className="w-full rounded-2xl border-2 border-rose-100 bg-white/80 py-4 pl-14 pr-5 text-base tracking-[0.4em] text-gray-700 outline-none transition-all duration-300 placeholder:text-gray-300 placeholder:tracking-normal focus:border-orange-300 focus:bg-white focus:shadow-lg focus:shadow-orange-100/50 font-semibold"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* 错误提示 */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="rounded-2xl bg-gradient-to-r from-red-50 to-pink-50 border border-red-100 px-5 py-4 text-center"
              >
                <p className="text-sm text-red-500 font-medium">{error}</p>
              </motion.div>
            )}

            {/* 提交按钮 */}
            <button
              type="submit"
              disabled={loading}
              className={`pixel-btn relative w-full py-4.5 text-lg font-bold text-white overflow-hidden ${
                loading 
                  ? "cursor-wait bg-gray-300" 
                  : "bg-gradient-to-r from-pink-500 via-rose-400 to-orange-400 bg-size-200 bg-pos-0 hover:bg-pos-100 transition-all duration-500"
              }`}
              style={{ backgroundSize: "200% 200%" }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="animate-spin">⏳</span>
                  处理中...
                </span>
              ) : (
                <span className="flex items-center justify-center gap-2.5">
                  <Sparkles className="h-5 w-5" />
                  {mode === "login" ? "立即登录" : "立即注册"}
                  <span className="text-xl">✨</span>
                </span>
              )}
            </button>
          </form>
        </div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        className="mt-10 text-center text-base text-gray-400"
      >
        <span className="text-pink-400">❤</span> 登录后即可查看TA的约会邀请 <span className="text-rose-400">❤</span>
      </motion.p>
    </motion.div>
  );
}
