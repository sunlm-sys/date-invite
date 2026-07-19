import { motion } from "framer-motion";
import { Check, MapPin, ArrowLeft } from "lucide-react";
import { useDateStore, STEPS } from "@/store/dateStore";
import { locationOptions } from "@/data/dateConfig";

/**
 * 地点选择页
 */
export default function LocationPage() {
  const { selectedLocation, setLocation, nextStep, goToStep, prevStep } = useDateStore();

  const handleSelect = (id: string) => {
    setLocation(id);
  };

  const handleOther = () => {
    // 选"其他"直接跳转到自定义输入页
    setLocation("other");
    goToStep(STEPS.LOCATION_OTHER);
  };

  const handleNext = () => {
    if (selectedLocation && selectedLocation !== "other") nextStep();
  };

  const handleBack = () => {
    prevStep();
  };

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

      {/* 装饰 */}
      <div
        className="absolute right-6 top-32 gentle-wiggle text-3xl"
        style={{ animationDelay: "0.5s" }}
      >
        🦋
      </div>
      <div
        className="absolute left-6 top-48 float-heart text-2xl"
        style={{ animationDelay: "0.3s" }}
      >
        💖
      </div>

      {/* 标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="mb-2 text-center"
      >
        <h1 className="text-[26px] font-semibold text-gray-800">
          想去哪里见面？
        </h1>
        <p className="mt-2 text-sm text-gray-400">选一个你喜欢的地方。</p>
      </motion.div>

      {/* 九宫格选项 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-5 grid grid-cols-3 gap-3"
      >
        {locationOptions.slice(0, 8).map((loc, index) => {
          const isSelected = selectedLocation === loc.id;
          return (
            <motion.button
              key={loc.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35 + index * 0.05, duration: 0.4 }}
              onClick={() => handleSelect(loc.id)}
              className={`option-card relative flex aspect-square flex-col items-center justify-center rounded-2xl border-2 bg-white ${
                isSelected
                  ? "selected border-pink-400"
                  : "border-transparent shadow-sm"
              }`}
            >
              <span className="text-4xl">{loc.emoji}</span>
              <span className="mt-2 text-sm font-medium text-gray-700">
                {loc.name}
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

      {/* 其他选项 */}
      <motion.button
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.4 }}
        onClick={handleOther}
        className={`option-card mt-3 flex w-full items-center justify-center gap-3 rounded-2xl border-2 py-4 ${
          selectedLocation === "other"
            ? "selected border-pink-400"
            : "border-transparent bg-white shadow-sm"
        }`}
      >
        <MapPin className="h-7 w-7 text-pink-400" />
        <span className="text-base font-medium text-gray-700">其他</span>
      </motion.button>

      {/* 底部占位 + 下一步按钮 */}
      <div className="mt-auto pt-4">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.95, duration: 0.5 }}
          onClick={handleNext}
          disabled={!selectedLocation || selectedLocation === "other"}
          className={`pixel-btn w-full py-4 text-lg font-medium text-white ${
            selectedLocation && selectedLocation !== "other"
              ? "bg-gradient-to-b from-pink-400 to-pink-500"
              : "cursor-not-allowed bg-gray-200 opacity-60"
          }`}
        >
          下一步 →
        </motion.button>
      </div>

      {/* 底部装饰 */}
      <div className="bottom-decor justify-start">
        <span>🎀</span>
      </div>
    </motion.div>
  );
}
