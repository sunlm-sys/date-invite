import { useRef, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { Heart, ArrowLeft } from "lucide-react";
import { useDateStore, STEPS } from "@/store/dateStore";
import { rejectMessages } from "@/data/dateConfig";

/**
 * 接受/拒绝页：可爱云朵角色 + 跳动的拒绝按钮
 */
export default function AcceptPage() {
  const nextStep = useDateStore((s) => s.nextStep);
  const setAccepted = useDateStore((s) => s.setAccepted);
  const goToStep = useDateStore((s) => s.goToStep);

  const handleBack = () => {
    goToStep(STEPS.INTRO);
  };

  const containerRef = useRef<HTMLDivElement>(null);
  const rejectBtnRef = useRef<HTMLButtonElement>(null);

  const [rejectPos, setRejectPos] = useState({ x: 0, y: 0, rotate: 0 });
  const [rejectCount, setRejectCount] = useState(0);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [bubbleMessage, setBubbleMessage] = useState(rejectMessages[0]);
  const [bubbleKey, setBubbleKey] = useState(0);

  /** 拒绝按钮跳动躲避 */
  const dodgeReject = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const btn = rejectBtnRef.current;
    if (!btn) return;

    const containerRect = container.getBoundingClientRect();
    const btnRect = btn.getBoundingClientRect();

    const currentLeft = btnRect.left - containerRect.left;
    const currentTop = btnRect.top - containerRect.top;

    const maxX = containerRect.width - btnRect.width;
    const maxY = containerRect.height - btnRect.height - 10;

    // 生成一个明显远离当前位置的随机点
    let newX = Math.random() * Math.max(maxX, 10);
    let newY = Math.random() * Math.max(maxY, 10);
    let attempts = 0;
    while (
      Math.abs(newX - currentLeft) < 90 &&
      Math.abs(newY - currentTop) < 50 &&
      attempts < 20
    ) {
      newX = Math.random() * Math.max(maxX, 10);
      newY = Math.random() * Math.max(maxY, 10);
      attempts++;
    }

    const newRotate = (Math.random() - 0.5) * 25;

    setRejectPos({
      x: newX - currentLeft,
      y: newY - currentTop,
      rotate: newRotate,
    });

    // 更新提示
    const nextCount = rejectCount + 1;
    setRejectCount(nextCount);
    setBubbleMessage(
      rejectMessages[Math.min(nextCount - 1, rejectMessages.length - 1)],
    );
    setBubbleKey((k) => k + 1);
    setBubbleVisible(true);

    window.clearTimeout((dodgeReject as unknown as { _t?: number })._t);
    (dodgeReject as unknown as { _t?: number })._t = window.setTimeout(() => {
      setBubbleVisible(false);
    }, 1800);
  }, [rejectCount]);

  /** 接受邀请 */
  const handleAccept = useCallback(() => {
    setAccepted(true);
    setTimeout(() => {
      nextStep();
    }, 400);
  }, [nextStep, setAccepted]);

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
      <div
        className="absolute left-6 top-36 twinkle-star text-2xl"
        style={{ animationDelay: "0s" }}
      >
        ⭐
      </div>
      <div
        className="absolute right-8 top-44 float-heart text-3xl"
        style={{ animationDelay: "0.6s" }}
      >
        💗
      </div>

      {/* 云朵角色卡片 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-3"
      >
        <div
          className="relative flex h-36 w-44 items-center justify-center rounded-[2rem]"
          style={{
            background:
              "linear-gradient(160deg, #e8d8f5 0%, #d4bde8 50%, #c8a8dd 100%)",
            boxShadow:
              "0 10px 30px rgba(180, 140, 220, 0.4), inset 0 2px 6px rgba(255,255,255,0.5)",
          }}
        >
          {/* 云朵形状 */}
          <div className="cloud-bounce text-center">
            <div className="text-5xl">☁️</div>
            {/* 可爱小脸 */}
            <div className="mt-1 flex items-center justify-center gap-3 text-base">
              <span className="h-2 w-2 rounded-full bg-gray-800" />
              <span className="h-2 w-2 rounded-full bg-gray-800" />
            </div>
            <div className="mt-1 text-xs text-pink-400">▾  ▾</div>
            {/* 吊坠心形 */}
            <div className="mt-1 flex justify-center gap-1 text-sm">
              <span>💜</span>
              <span>💜</span>
              <span>💜</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* 标题 */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
        className="mb-2 text-center"
      >
        <h1 className="text-[28px] font-semibold leading-tight text-gray-800">
          可以一起去
          <br />
          吃顿饭嘛？！
        </h1>
        <p className="mt-3 text-sm text-gray-400">
          系统检测到：对方已经紧张到开始写网页了。
        </p>
      </motion.div>

      {/* 按钮区域 - 拒绝按钮跳动容器 */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.65, duration: 0.6 }}
        className="relative mt-6 w-full"
      >
        <div
          ref={containerRef}
          className="relative h-36 w-full"
        >
          {/* 愿意按钮（固定在左侧） */}
          <button
            onClick={handleAccept}
            className="absolute left-4 top-2 pixel-btn flex items-center gap-2 bg-gradient-to-b from-pink-400 to-pink-500 px-10 py-4 text-lg font-medium text-white"
          >
            愿意
            <Heart className="h-4 w-4 fill-white" />
          </button>

          {/* 拒绝按钮（跳动躲避） */}
          <button
            ref={rejectBtnRef}
            onClick={dodgeReject}
            onMouseEnter={dodgeReject}
            onTouchStart={dodgeReject}
            className="absolute right-4 top-2 rounded-full bg-gray-100 px-8 py-4 text-lg font-medium text-gray-400 shadow-sm transition-transform"
            style={{
              transform: `translate(${rejectPos.x}px, ${rejectPos.y}px) rotate(${rejectPos.rotate}deg)`,
              transition:
                "transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)",
            }}
          >
            再想想嘛
          </button>

          {/* 拒绝提示气泡 */}
          {bubbleVisible && (
            <div
              key={bubbleKey}
              className="bubble-pop absolute left-1/2 top-0 z-20 whitespace-nowrap rounded-2xl bg-white px-4 py-2 text-sm text-pink-500 shadow-md"
              style={{ transform: "translateX(-50%)" }}
            >
              {bubbleMessage}
              <span className="absolute left-1/2 top-full -translate-x-1/2 -translate-y-1 rotate-45 border-b border-r border-gray-100 bg-white" style={{ width: 10, height: 10 }} />
            </div>
          )}
        </div>

        {rejectCount > 0 && (
          <p className="mt-1 text-center text-xs text-gray-400">
            已拒绝 {rejectCount} 次 · 但答案只有一个 ❤
          </p>
        )}
      </motion.div>

      {/* 底部装饰 */}
      <div className="bottom-decor">🌸</div>
    </motion.div>
  );
}
