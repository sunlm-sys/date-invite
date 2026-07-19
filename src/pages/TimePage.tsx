import { motion } from "framer-motion";
import { Check, ArrowLeft, Calendar, Clock } from "lucide-react";
import { useDateStore, STEPS } from "@/store/dateStore";
import { timeOptions } from "@/data/dateConfig";

/** 将 store 中的日期字段拼成 <input type="date"> 需要的 YYYY-MM-DD */
function toDateInputValue(dt: {
  year: string;
  month: string;
  day: string;
}): string {
  if (!dt.year || !dt.month || !dt.day) return "";
  const m = String(dt.month).padStart(2, "0");
  const d = String(dt.day).padStart(2, "0");
  return `${dt.year}-${m}-${d}`;
}

/** 将 store 中的 hour 字段拼成 <input type="time"> 需要的 HH:MM */
function toTimeInputValue(dt: { hour: string }): string {
  if (dt.hour === "") return "";
  return `${String(dt.hour).padStart(2, "0")}:00`;
}

export default function TimePage() {
  const {
    selectedTime,
    setTime,
    nextStep,
    goToStep,
    customDateTime,
    setCustomDateTime,
  } = useDateStore();

  const handleSelect = (id: string) => {
    setTime(id);
  };

  const handleNext = () => {
    if (selectedTime) nextStep();
  };

  const handleBack = () => {
    goToStep(STEPS.ACCEPT);
  };

  // 当前日期时间（从 store 取，避免本地状态与 store 不同步）
  const dt = customDateTime || { year: "", month: "", day: "", hour: "" };

  /** 日期改变：解析 YYYY-MM-DD */
  const handleDateChange = (value: string) => {
    if (!value) {
      setCustomDateTime({ ...dt, year: "", month: "", day: "" });
      return;
    }
    const [y, m, d] = value.split("-");
    setCustomDateTime({
      ...dt,
      year: y,
      month: String(Number(m)),
      day: String(Number(d)),
    });
  };

  /** 时间改变：解析 HH:MM */
  const handleTimeChange = (value: string) => {
    if (!value) {
      setCustomDateTime({ ...dt, hour: "" });
      return;
    }
    const [h] = value.split(":");
    setCustomDateTime({ ...dt, hour: String(Number(h)) });
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.4 }}
      className="flex min-h-screen flex-col px-5 pt-24 pb-12"
    >
      <div
        className="absolute right-4 top-28 twinkle-star text-xl"
        style={{ animationDelay: "0.3s" }}
      >
        ⏰
      </div>
      <div
        className="absolute left-8 top-40 float-heart text-2xl"
        style={{ animationDelay: "0.8s" }}
      >
        💗
      </div>

      <button
        onClick={handleBack}
        className="relative z-40 mb-4 flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-pink-500"
      >
        <ArrowLeft className="h-4 w-4" />
        返回
      </button>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="mb-2 text-center"
      >
        <div className="mb-3 text-5xl">🕐</div>
        <h1 className="text-[26px] font-semibold text-gray-800">
          什么时候见？
        </h1>
        <p className="mt-2 text-sm text-gray-400">挑一个我们的约会时间</p>
      </motion.div>

      {/* 时段快速选择 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-5 grid grid-cols-2 gap-3"
      >
        {timeOptions.map((time, index) => {
          const isSelected = selectedTime === time.id;
          return (
            <motion.button
              key={time.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 + index * 0.06, duration: 0.4 }}
              onClick={() => handleSelect(time.id)}
              className={`option-card relative flex items-center gap-3 rounded-2xl border-2 bg-white px-4 py-4 ${
                isSelected
                  ? "selected border-pink-400"
                  : "border-transparent shadow-sm"
              }`}
            >
              <span className="text-3xl">{time.emoji}</span>
              <span className="text-base font-medium text-gray-700">
                {time.name}
              </span>
              {isSelected && (
                <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-pink-500 text-white">
                  <Check className="h-3 w-3" />
                </span>
              )}
            </motion.button>
          );
        })}
      </motion.div>

      {/* 具体日期时间选择 - 系统日历控件 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.5 }}
        className="mt-6 rounded-2xl border-2 border-dashed border-pink-200 bg-white/70 p-4"
      >
        <div className="mb-3 flex items-center gap-2">
          <Calendar className="h-4 w-4 text-pink-400" />
          <span className="text-sm font-medium text-gray-600">
            选个具体日期吧
          </span>
          <span className="ml-auto text-xs text-gray-400">可选</span>
        </div>
        <div className="space-y-2">
          {/* 日期 */}
          <label className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
            <Calendar className="h-4 w-4 shrink-0 text-gray-400" />
            <input
              type="date"
              value={toDateInputValue(dt)}
              onChange={(e) => handleDateChange(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-700 outline-none"
            />
          </label>
          {/* 时间 */}
          <label className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
            <Clock className="h-4 w-4 shrink-0 text-gray-400" />
            <input
              type="time"
              value={toTimeInputValue(dt)}
              onChange={(e) => handleTimeChange(e.target.value)}
              className="w-full bg-transparent text-sm text-gray-700 outline-none"
            />
          </label>
        </div>
      </motion.div>

      <div className="mt-auto pt-4">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.5 }}
          onClick={handleNext}
          disabled={!selectedTime}
          className={`pixel-btn w-full py-4 text-lg font-medium text-white ${
            selectedTime
              ? "bg-gradient-to-b from-pink-400 to-pink-500"
              : "cursor-not-allowed bg-gray-200 opacity-60"
          }`}
        >
          下一步 →
        </motion.button>
      </div>

      <div className="bottom-decor">🌸</div>
    </motion.div>
  );
}
