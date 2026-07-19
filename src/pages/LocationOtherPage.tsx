import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, MapPin, Check } from "lucide-react";
import { useDateStore, STEPS } from "@/store/dateStore";
import MapView from "@/components/MapView";

/**
 * 地点自定义输入页
 * 当用户在地点页点击"其他"时跳转至此
 * 支持文本输入 + 地图选点
 */
export default function LocationOtherPage() {
  const {
    customLocationText,
    setCustomLocationText,
    mapLocation,
    setMapLocation,
    nextStep,
    goToStep,
  } = useDateStore();

  const [text, setText] = useState(customLocationText);
  const [useMapMode, setUseMapMode] = useState(false);

  // 当通过地图选点变化时，自动同步到输入框
  useEffect(() => {
    if (mapLocation?.address) {
      setText(mapLocation.address);
    }
  }, [mapLocation]);

  const handleConfirm = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCustomLocationText(trimmed);
    nextStep();
  };

  const handleBack = () => {
    goToStep(STEPS.LOCATION);
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.4 }}
      className="flex min-h-screen flex-col px-5 pt-24 pb-12"
    >
      {/* 装饰 */}
      <div
        className="absolute right-6 top-32 gentle-wiggle text-3xl"
        style={{ animationDelay: "0.5s" }}
      >
        🦋
      </div>
      <div
        className="absolute left-8 top-44 float-heart text-2xl"
        style={{ animationDelay: "0.3s" }}
      >
        💖
      </div>

      {/* 返回按钮 */}
      <button
        onClick={handleBack}
        className="relative z-40 mb-4 flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-pink-500"
      >
        <ArrowLeft className="h-4 w-4" />
        返回选择
      </button>

      {/* 标题 */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="mb-3 text-center"
      >
        <div className="mb-3 text-5xl">📍</div>
        <h1 className="text-[26px] font-semibold text-gray-800">
          想去特别的地方？
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          告诉我你想去哪，我来安排～
        </p>
      </motion.div>

      {/* 模式切换 */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.4 }}
        className="mb-4 flex items-center justify-center gap-2"
      >
        <button
          onClick={() => setUseMapMode(false)}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            !useMapMode
              ? "bg-pink-400 text-white shadow-sm"
              : "bg-white text-gray-400 shadow-sm"
          }`}
        >
          <span>✍️</span> 手动输入
        </button>
        <button
          onClick={() => setUseMapMode(true)}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors ${
            useMapMode
              ? "bg-pink-400 text-white shadow-sm"
              : "bg-white text-gray-400 shadow-sm"
          }`}
        >
          <MapPin className="h-4 w-4" /> 地图选点
        </button>
      </motion.div>

      {/* 内容区：手动输入 / 地图选点 */}
      {useMapMode ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <MapView
            location={mapLocation}
            onLocationChange={(loc) => setMapLocation(loc)}
            height={260}
          />
          {/* 同步提示 */}
          <p className="mt-2 text-center text-xs text-gray-400">
            选好地点后，地址会自动填入下方，可直接确认
          </p>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
        >
          <label className="mb-2 block text-sm font-medium text-gray-500">
            想去的地点
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="例如：城西的咖啡馆、大学城旁的书店、江边的栈道..."
            rows={4}
            maxLength={60}
            autoFocus
            className="w-full resize-none rounded-2xl border-2 border-pink-200 bg-white/90 p-4 text-base text-gray-800 shadow-sm outline-none transition-colors placeholder:text-gray-300 focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
          />
          <div className="mt-2 flex justify-end">
            <span className="text-xs text-gray-300">{text.length}/60</span>
          </div>

          {/* 快捷提示标签 */}
          <div className="mt-4">
            <p className="mb-2 text-xs text-gray-400">也许你想去：</p>
            <div className="flex flex-wrap gap-2">
              {[
                "城西咖啡馆",
                "大学城书店",
                "江边栈道",
                "山顶观景台",
                "老街夜市",
                "湖畔餐厅",
              ].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setText(tag)}
                  className="rounded-full bg-white px-3 py-1.5 text-sm text-gray-500 shadow-sm transition-colors hover:bg-pink-50 hover:text-pink-500"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* 当处于地图模式且选了位置，显示当前选中的地址，可编辑 */}
      {useMapMode && mapLocation && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="mt-4"
        >
          <label className="mb-2 block text-sm font-medium text-gray-500">
            地址（可修改）
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={2}
            maxLength={60}
            className="w-full resize-none rounded-2xl border-2 border-pink-200 bg-white/90 p-3 text-sm text-gray-800 shadow-sm outline-none transition-colors focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
          />
        </motion.div>
      )}

      {/* 确认按钮 */}
      <div className="mt-auto pt-6">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          onClick={handleConfirm}
          disabled={!text.trim()}
          className={`pixel-btn flex w-full items-center justify-center gap-2 py-4 text-lg font-medium text-white ${
            text.trim()
              ? "bg-gradient-to-b from-pink-400 to-pink-500"
              : "cursor-not-allowed bg-gray-200 opacity-60"
          }`}
        >
          确认
          <Check className="h-4 w-4" />
        </motion.button>
      </div>

      {/* 底部装饰 */}
      <div className="bottom-decor justify-start">
        <span>🎀</span>
      </div>
    </motion.div>
  );
}
