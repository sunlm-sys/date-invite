import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useDateStore, STEPS } from "@/store/dateStore";
import { dateConfig } from "@/data/dateConfig";

/**
 * 引导页1：来自一个很在意你的人
 */
export default function IntroPage() {
  const nextStep = useDateStore((s) => s.nextStep);
  const goToStep = useDateStore((s) => s.goToStep);

  const handleBack = () => {
    goToStep(STEPS.COVER);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.4 }}
      className="flex min-h-screen flex-col items-center justify-center px-6 pt-20 pb-12"
    >
      {/* 返回按钮 */}
      <button
        onClick={handleBack}
        className="absolute left-5 top-20 z-40 flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-pink-500"
      >
        <ArrowLeft className="h-4 w-4" />
        返回
      </button>

      {/* 装饰 */}
      <div className="absolute left-6 top-36 float-heart text-3xl">
        🎟️
      </div>
      <div
        className="absolute right-8 top-48 gentle-wiggle text-3xl"
        style={{ animationDelay: "0.5s" }}
      >
        🦋
      </div>
      <div
        className="absolute left-10 bottom-40 twinkle-star text-xl"
        style={{ animationDelay: "0.2s" }}
      >
        ✨
      </div>

      {/* 顶部小字 */}
      <motion.p
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5 }}
        className="mb-6 text-sm tracking-[0.3em] text-pink-400"
        style={{ letterSpacing: "0.35em" }}
      >
        A LITTLE SOMETHING
      </motion.p>

      {/* 主标题 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35, duration: 0.6 }}
        className="mb-2 text-center"
      >
        <h1 className="text-[30px] font-semibold leading-tight text-gray-800">
          来自一个
          <br />
          <span className="text-pink-500">很在意你的人。</span>
        </h1>
        <p className="mt-4 text-base text-gray-400">
          TA 想认真约你吃一顿好吃的。
        </p>
      </motion.div>

      {/* 对话框像素风图标 */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.55, duration: 0.6, type: "spring" }}
        className="my-8"
      >
        <div
          className="relative flex h-40 w-52 items-center justify-center rounded-2xl"
          style={{
            background:
              "linear-gradient(145deg, #ffe5ec 0%, #ffc9d6 50%, #ffb3c6 100%)",
            boxShadow:
              "0 12px 32px rgba(255, 150, 180, 0.35), inset 0 2px 4px rgba(255,255,255,0.5)",
          }}
        >
          {/* 对话框小尾巴 */}
          <div
            className="absolute -bottom-3 left-8 h-6 w-6 -rotate-45"
            style={{
              background: "linear-gradient(135deg, #ffc9d6 0%, #ffb3c6 100%)",
              borderRadius: "0 0 0 8px",
            }}
          />
          <div className="relative z-10 text-5xl heart-beat">💗</div>
        </div>
      </motion.div>

      {/* 继续按钮 - 紫色 */}
      <motion.button
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85, duration: 0.6 }}
        onClick={nextStep}
        className="pixel-btn mt-2 flex items-center gap-2 bg-gradient-to-b from-purple-400 to-purple-500 px-12 py-4 text-lg font-medium text-white"
        style={{
          boxShadow:
            "0 6px 0 rgba(0, 0, 0, 0.1), 0 8px 20px rgba(180, 140, 220, 0.4)",
        }}
      >
        继续
        <span>→</span>
      </motion.button>

      {/* 底部装饰 */}
      <div className="bottom-decor justify-start">
        <span>🎀</span>
      </div>
    </motion.div>
  );
}
