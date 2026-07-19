import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Clock, MapPin, Utensils, Sparkles, Navigation, ArrowLeft, Send, Check, LogOut, RefreshCw, X } from "lucide-react";
import { useDateStore } from "@/store/dateStore";
import { useAuthStore, authHeaders } from "@/store/authStore";
import { dateConfig, foodOptions, locationOptions, timeOptions } from "@/data/dateConfig";

/**
 * 最终详情页：约会汇总
 */
export default function DetailsPage() {
  const {
    selectedTime,
    selectedFood,
    selectedLocation,
    customFoodText,
    customLocationText,
    mapLocation,
    customDateTime,
    foodImage,
    prevStep,
  } = useDateStore();

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const logout = useAuthStore((s) => s.logout);
  const updateUser = useAuthStore((s) => s.updateUser);
  const username = useAuthStore((s) => s.user?.username || "");

  // 更换绑定相关状态
  const [showRebind, setShowRebind] = useState(false);
  const [newInviteCode, setNewInviteCode] = useState("");
  const [rebindLoading, setRebindLoading] = useState(false);
  const [rebindError, setRebindError] = useState("");
  const [rebindSuccess, setRebindSuccess] = useState("");

  const handleBack = () => {
    prevStep();
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          selectedTime,
          selectedFood,
          selectedLocation,
          customFoodText,
          customLocationText,
          mapLocation,
          customDateTime,
          foodImage,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSubmitted(true);
      } else {
        throw new Error(data.error || "提交失败");
      }
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "提交失败");
    } finally {
      setSubmitting(false);
    }
  };

  /** 更换绑定：通过新邀请码重新绑定到其他二级账号 */
  const handleRebind = async () => {
    if (!newInviteCode.trim()) {
      setRebindError("请输入邀请码");
      return;
    }
    setRebindLoading(true);
    setRebindError("");
    setRebindSuccess("");
    try {
      const res = await fetch("/api/bind/withCode", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ inviteCode: newInviteCode.trim().toUpperCase() }),
      });
      const data = await res.json();
      if (data.success) {
        updateUser({ boundAdminId: data.admin.id });
        setRebindSuccess(`已成功绑定到「${data.admin.username}」`);
        setNewInviteCode("");
        setTimeout(() => {
          setShowRebind(false);
          setRebindSuccess("");
        }, 1800);
      } else {
        setRebindError(data.error || "绑定失败");
      }
    } catch {
      setRebindError("网络错误，请重试");
    } finally {
      setRebindLoading(false);
    }
  };

  // 时间：获取选中的时间名称
  const timeOption = timeOptions.find((t) => t.id === selectedTime);
  const timeName = timeOption?.name || dateConfig.time;
  const timeEmoji = timeOption?.emoji || "⏰";

  // 具体日期时间：若完整选择则格式化显示
  const hasFullDateTime =
    customDateTime &&
    customDateTime.year &&
    customDateTime.month &&
    customDateTime.day &&
    customDateTime.hour !== "";
  const dateTimeText = hasFullDateTime
    ? `${customDateTime!.year}年${Number(customDateTime!.month)}月${Number(
        customDateTime!.day,
      )}日 ${String(customDateTime!.hour).padStart(2, "0")}:00`
    : "";
  // 最终展示：有具体日期时间则「具体日期 + 时段」，否则只显示时段
  const finalTimeValue = hasFullDateTime
    ? `${dateTimeText}\n（${timeName}）`
    : timeName;

  // 美食：选了"其他"用自定义文本，否则用预设名称
  const isFoodOther = selectedFood === "other";
  const foodName = isFoodOther
    ? customFoodText || dateConfig.customFood
    : foodOptions.find((f) => f.id === selectedFood)?.name ||
      dateConfig.customFood;
  const foodEmoji = isFoodOther
    ? "📝"
    : foodOptions.find((f) => f.id === selectedFood)?.emoji || "🍱";

  // 地点：选了"其他"用自定义文本，否则用预设名称
  const isLocationOther = selectedLocation === "other";
  const locationName = isLocationOther
    ? customLocationText || dateConfig.customLocation
    : locationOptions.find((l) => l.id === selectedLocation)?.name ||
      dateConfig.customLocation;
  const locationEmoji = isLocationOther
    ? "📝"
    : locationOptions.find((l) => l.id === selectedLocation)?.emoji || "📍";

  /** 打开高德地图导航 */
  const handleNavigate = () => {
    let amapUrl = "";
    if (mapLocation) {
      const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
      if (isMobile) {
        amapUrl = `https://uri.amap.com/navigation?to=${mapLocation.lng},${mapLocation.lat},${encodeURIComponent(mapLocation.address)}&mode=driving&coordinate=gaode&callnative=1`;
      } else {
        amapUrl = `https://ditu.amap.com/dir?type=car&to%5Blnglat%5D=${mapLocation.lng},${mapLocation.lat}&to%5Bname%5D=${encodeURIComponent(mapLocation.address)}`;
      }
    } else {
      amapUrl = `https://uri.amap.com/search?keyword=${encodeURIComponent(locationName)}&src=mypage`;
    }
    const a = document.createElement("a");
    a.href = amapUrl;
    a.target = "_blank";
    a.click();
  };

  const details = [
    {
      icon: Clock,
      label: "约会时间",
      value: finalTimeValue,
      emoji: timeEmoji,
      delay: 0.2,
    },
    {
      icon: Utensils,
      label: "吃什么",
      value: foodName,
      emoji: foodEmoji,
      delay: 0.35,
    },
    {
      icon: MapPin,
      label: "在哪里",
      value: locationName,
      emoji: locationEmoji,
      delay: 0.5,
    },
    {
      icon: Sparkles,
      label: "约会内容",
      value: dateConfig.content,
      emoji: "✨",
      delay: 0.65,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.4 }}
      className="flex min-h-screen flex-col px-5 pt-24 pb-12"
    >
      {/* 返回按钮 */}
      <button
        onClick={handleBack}
        className="relative z-40 mb-4 flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-pink-500"
      >
        <ArrowLeft className="h-4 w-4" />
        返回
      </button>

      {/* 顶部大标题 + 庆祝 */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.6 }}
        className="text-center"
      >
        <div className="inline-flex items-center gap-2 rounded-full bg-pink-100/80 px-4 py-1.5 text-sm text-pink-500">
          <Heart className="h-4 w-4 fill-pink-500" />
          已接受你的邀请
        </div>
        <h1 className="mt-5 text-[26px] font-semibold text-gray-800">
          太棒啦！
          <br />
          <span className="text-pink-500">我们的约会就这么定了</span>
        </h1>
      </motion.div>

      {/* 详情卡片列表 */}
      <div className="mt-6 space-y-3">
        {details.map((item) => {
          const Icon = item.icon;
          const isLocation = item.label === "在哪里";
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: item.delay, duration: 0.5 }}
              className="flex items-center gap-4 rounded-2xl bg-white/90 p-4 shadow-sm backdrop-blur-sm"
            >
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                style={{
                  background:
                    "linear-gradient(145deg, #ffe5ec 0%, #ffd1dc 100%)",
                }}
              >
                <span className="text-2xl">{item.emoji}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs text-gray-400">{item.label}</p>
                <p className="mt-0.5 whitespace-pre-line break-words text-base font-medium text-gray-800">
                  {item.value}
                </p>
                {item.label === "吃什么" && foodImage && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="mt-2 rounded-xl overflow-hidden"
                  >
                    <img
                      src={foodImage}
                      alt="美食图片"
                      className="h-28 w-full object-cover"
                    />
                  </motion.div>
                )}
                {isLocation && (
                  <button
                    onClick={handleNavigate}
                    className="mt-2 inline-flex items-center gap-1 rounded-full bg-pink-100 px-3 py-1 text-xs text-pink-500 transition-colors hover:bg-pink-200"
                  >
                    <Navigation className="h-3 w-3" />
                    导航前往
                  </button>
                )}
              </div>
              <Icon className="h-5 w-5 shrink-0 text-pink-300" />
            </motion.div>
          );
        })}
      </div>

      {/* 底部期待语 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.6 }}
        className="mt-6 rounded-3xl bg-gradient-to-br from-pink-50 to-orange-50 p-6 text-center"
      >
        <Heart className="mx-auto h-8 w-8 heart-beat fill-pink-400 text-pink-400" />
        <p className="mt-3 text-base font-medium text-gray-700">
          {dateConfig.closingMessage}
        </p>
        <p className="mt-2 text-xs text-gray-400">— {dateConfig.signature} —</p>
      </motion.div>

      {/* 提交按钮 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.3, duration: 0.5 }}
        className="mt-6"
      >
        {submitted ? (
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2 rounded-full bg-green-100 px-5 py-3 text-green-600">
              <Check className="h-5 w-5" />
              <span className="text-sm font-medium">已发送，TA 会收到通知的～</span>
            </div>
          </div>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className={`pixel-btn flex w-full items-center justify-center gap-2 py-4 text-lg font-medium text-white ${
              submitting
                ? "cursor-wait bg-gray-300"
                : "bg-gradient-to-b from-pink-400 to-pink-500"
            }`}
          >
            {submitting ? (
              "发送中..."
            ) : (
              <>
                发送给TA
                <Send className="h-4 w-4" />
              </>
            )}
          </button>
        )}
        {submitError && (
          <p className="mt-2 text-center text-xs text-red-400">
            {submitError}
          </p>
        )}
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4, duration: 0.6 }}
        className="mt-4 mb-2 text-center text-sm text-gray-400"
      >
        ❤ 期待与你相见 ❤
      </motion.p>

      {/* 退出登录 + 更换绑定 */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-3 text-xs text-gray-400">
        <span>当前账号：{username}</span>
        <button
          onClick={() => setShowRebind(true)}
          className="inline-flex items-center gap-1 text-gray-400 transition-colors hover:text-orange-400"
        >
          <RefreshCw className="h-3 w-3" />
          更换绑定
        </button>
        <button
          onClick={logout}
          className="inline-flex items-center gap-1 text-gray-400 transition-colors hover:text-pink-500"
        >
          <LogOut className="h-3 w-3" />
          退出登录
        </button>
      </div>

      {/* 更换绑定弹窗 */}
      <AnimatePresence>
        {showRebind && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-6"
            onClick={() => setShowRebind(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-base font-semibold text-gray-800">更换绑定</h3>
                <button
                  onClick={() => setShowRebind(false)}
                  className="text-gray-300 hover:text-gray-500"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mb-4 text-xs leading-relaxed text-gray-400">
                输入新的邀请码即可切换到其他二级账号。切换后，你提交的数据将只发送给新绑定的账号，原绑定账号将无法再收到你的数据。
              </p>
              <input
                type="text"
                value={newInviteCode}
                onChange={(e) => setNewInviteCode(e.target.value.toUpperCase())}
                placeholder="6位邀请码"
                maxLength={6}
                className="mb-3 w-full rounded-xl border border-gray-100 bg-pink-50/50 px-4 py-3 text-center text-sm tracking-[0.3em] text-gray-700 outline-none focus:border-pink-300 focus:bg-white"
              />
              {rebindError && (
                <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-center text-xs text-red-400">
                  {rebindError}
                </p>
              )}
              {rebindSuccess && (
                <p className="mb-3 rounded-lg bg-green-50 px-3 py-2 text-center text-xs text-green-500">
                  {rebindSuccess}
                </p>
              )}
              <button
                onClick={handleRebind}
                disabled={rebindLoading}
                className={`pixel-btn flex w-full items-center justify-center gap-2 py-3 text-sm font-medium text-white ${
                  rebindLoading ? "cursor-wait bg-gray-300" : "bg-gradient-to-b from-orange-400 to-orange-500"
                }`}
              >
                {rebindLoading ? "处理中..." : "确认更换"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
