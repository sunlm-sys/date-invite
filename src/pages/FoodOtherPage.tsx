import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Heart, Camera, Image, X } from "lucide-react";
import { useDateStore, STEPS } from "@/store/dateStore";

export default function FoodOtherPage() {
  const {
    customFoodText,
    setCustomFoodText,
    foodImage,
    setFoodImage,
    nextStep,
    goToStep,
  } = useDateStore();
  const [text, setText] = useState(customFoodText);
  const [showImageModal, setShowImageModal] = useState(false);
  const [localImage, setLocalImage] = useState(foodImage);

  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const handleConfirm = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setCustomFoodText(trimmed);
    setFoodImage(localImage);
    nextStep();
  };

  const handleBack = () => {
    goToStep(STEPS.FOOD);
  };

  const handleImageSelect = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setLocalImage(result);
      setShowImageModal(false);
    };
    reader.readAsDataURL(file);
  };

  const handleCameraClick = () => {
    cameraInputRef.current?.click();
  };

  const handleGalleryClick = () => {
    galleryInputRef.current?.click();
  };

  const handleRemoveImage = () => {
    setLocalImage(null);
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
        className="absolute right-6 top-32 float-heart text-2xl"
        style={{ animationDelay: "0.4s" }}
      >
        💗
      </div>
      <div
        className="absolute left-8 top-44 twinkle-star text-xl"
        style={{ animationDelay: "0.2s" }}
      >
        ✨
      </div>

      <button
        onClick={handleBack}
        className="relative z-40 mb-4 flex items-center gap-1 text-sm text-gray-400 transition-colors hover:text-pink-500"
      >
        <ArrowLeft className="h-4 w-4" />
        返回选择
      </button>

      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5 }}
        className="mb-2 text-center"
      >
        <div className="mb-3 text-5xl">🍽️</div>
        <h1 className="text-[26px] font-semibold text-gray-800">
          想吃点特别的？
        </h1>
        <p className="mt-2 text-sm text-gray-400">
          告诉我你想吃什么，我都依你～
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="mt-8"
      >
        <label className="mb-2 block text-sm font-medium text-gray-500">
          想吃的东西
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="例如：日式拉面、韩式炸鸡、泰式咖喱..."
          rows={4}
          maxLength={60}
          autoFocus
          className="w-full resize-none rounded-2xl border-2 border-pink-200 bg-white/90 p-4 text-base text-gray-800 shadow-sm outline-none transition-colors placeholder:text-gray-300 focus:border-pink-400 focus:ring-4 focus:ring-pink-100"
        />
        <div className="mt-2 flex justify-end">
          <span className="text-xs text-gray-300">{text.length}/60</span>
        </div>

        {localImage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mt-3 relative rounded-2xl overflow-hidden"
          >
            <img
              src={localImage}
              alt="美食图片"
              className="h-48 w-full object-cover"
            />
            <button
              onClick={handleRemoveImage}
              className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-black/50 text-white transition-colors hover:bg-black/70"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        className="mt-4"
      >
        <p className="mb-2 text-xs text-gray-400">也许你想试试：</p>
        <div className="flex flex-wrap gap-2">
          {["日式拉面", "韩式炸鸡", "泰式咖喱", "意大利面", "墨西哥卷", "越南河粉"].map(
            (tag) => (
              <button
                key={tag}
                onClick={() => setText(tag)}
                className="rounded-full bg-white px-3 py-1.5 text-sm text-gray-500 shadow-sm transition-colors hover:bg-pink-50 hover:text-pink-500"
              >
                {tag}
              </button>
            ),
          )}
        </div>
      </motion.div>

      <div className="mt-auto pt-6">
        <motion.button
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.5 }}
          onClick={handleConfirm}
          disabled={!text.trim()}
          className={`pixel-btn flex w-full items-center justify-center gap-2 py-4 text-lg font-medium text-white ${
            text.trim()
              ? "bg-gradient-to-b from-pink-400 to-pink-500"
              : "cursor-not-allowed bg-gray-200 opacity-60"
          }`}
        >
          确认
          <Heart className="h-4 w-4 fill-white" />
        </motion.button>
      </div>

      <button
        onClick={() => setShowImageModal(true)}
        className="fixed right-5 bottom-20 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-b from-pink-400 to-pink-500 text-white shadow-lg transition-transform hover:scale-110"
      >
        <Camera className="h-5 w-5" />
      </button>

      <div className="bottom-decor">🌸</div>

      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImageSelect(file);
        }}
      />

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleImageSelect(file);
        }}
      />

      <AnimatePresence>
        {showImageModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={() => setShowImageModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ duration: 0.3 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-2xl bg-white p-5 shadow-xl"
            >
              <h3 className="mb-4 text-center text-lg font-medium text-gray-800">
                添加图片
              </h3>
              <div className="space-y-3">
                <button
                  onClick={handleCameraClick}
                  className="flex w-full items-center gap-3 rounded-xl bg-white border border-gray-200 px-4 py-3 text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <Camera className="h-5 w-5 text-pink-400" />
                  <span className="text-base">拍照</span>
                </button>
                <button
                  onClick={handleGalleryClick}
                  className="flex w-full items-center gap-3 rounded-xl bg-white border border-gray-200 px-4 py-3 text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <Image className="h-5 w-5 text-pink-400" />
                  <span className="text-base">从相册选择</span>
                </button>
              </div>
              <button
                onClick={() => setShowImageModal(false)}
                className="mt-4 w-full rounded-xl bg-gray-100 px-4 py-3 text-sm text-gray-500 transition-colors hover:bg-gray-200"
              >
                取消
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
