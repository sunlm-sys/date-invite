import { useState } from "react";
import { Heart, Music, X, Play, Pause, SkipBack, SkipForward } from "lucide-react";
import {
  useDateStore,
  getMainStep,
  MAIN_STEPS_TOTAL,
  STEPS,
} from "@/store/dateStore";
import { useMusic } from "@/hooks/useMusic";

/**
 * 顶部进度指示器 + 音乐播放器
 * 主步骤映射：FOOD/FOOD_OTHER 都算第 4 步，LOCATION/LOCATION_OTHER 都算第 5 步
 */
export default function ProgressHeader({
  showClose = false,
  onClose,
}: {
  showClose?: boolean;
  onClose?: () => void;
}) {
  const { currentStep, goToStep } = useDateStore();
  const {
    isPlaying,
    currentSong,
    togglePlay,
    nextSong,
    prevSong,
    songs,
  } = useMusic();
  const [showPlayer, setShowPlayer] = useState(false);

  const mainStep = getMainStep(currentStep);

  const canGoTo = (mainIdx: number) => mainIdx < mainStep;

  const handleStepClick = (mainIdx: number) => {
    if (!canGoTo(mainIdx)) return;
    const targetStepMap: Record<number, number> = {
      1: STEPS.COVER,
      2: STEPS.INTRO,
      3: STEPS.ACCEPT,
      4: STEPS.FOOD,
      5: STEPS.LOCATION,
      6: STEPS.DETAILS,
    };
    goToStep(targetStepMap[mainIdx] ?? 0);
  };

  const handleMusicClick = () => {
    setShowPlayer((v) => !v);
  };

  return (
    <div className="fixed left-0 right-0 top-0 z-30 flex flex-col items-center justify-between px-5 pt-12 sm:pt-8">
      <div className="flex w-full items-center justify-between">
        <div className="relative flex items-center">
          <div className="relative">
            <Heart
              className="h-12 w-12 fill-pink-400 text-pink-400 heart-beat drop-shadow-sm"
              strokeWidth={1.5}
            />
            <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-white">
              {mainStep}
            </span>
          </div>

          <div className="ml-3 flex items-center gap-1.5">
            {Array.from({ length: MAIN_STEPS_TOTAL }).map((_, i) => {
              const mainIdx = i + 1;
              const isCurrent = mainIdx === mainStep;
              const isDone = mainIdx < mainStep;
              const clickable = canGoTo(mainIdx);
              return (
                <button
                  key={i}
                  onClick={() => handleStepClick(mainIdx)}
                  disabled={!clickable}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    isDone
                      ? "w-5 bg-pink-400"
                      : isCurrent
                      ? "w-3 bg-pink-300"
                      : "w-2 bg-pink-200/60"
                  } ${clickable ? "cursor-pointer hover:bg-pink-500" : "cursor-default"}`}
                  aria-label={`步骤 ${mainIdx}`}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleMusicClick}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 backdrop-blur-sm shadow-sm"
            aria-label="音乐开关"
          >
            <Music
              className={`h-5 w-5 text-pink-500 ${isPlaying ? "music-spin" : "opacity-50"}`}
            />
          </button>

          {showClose && (
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/70 backdrop-blur-sm shadow-sm"
              aria-label="关闭"
            >
              <X className="h-5 w-5 text-pink-500" />
            </button>
          )}
        </div>
      </div>

      <div
        className={`mt-2 w-full rounded-2xl bg-white/80 backdrop-blur-sm p-3 shadow-sm transition-all duration-300 ${
          showPlayer ? "opacity-100 max-h-40" : "opacity-0 max-h-0 overflow-hidden"
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-pink-400 to-pink-500 text-white">
            <Music className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-gray-800">
              {currentSong.name}
            </p>
            <p className="truncate text-xs text-gray-400">
              {currentSong.artist}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={prevSong}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200"
              aria-label="上一首"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={togglePlay}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-pink-400 text-white transition-colors hover:bg-pink-500"
              aria-label={isPlaying ? "暂停" : "播放"}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 ml-0.5" />
              )}
            </button>
            <button
              onClick={nextSong}
              className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition-colors hover:bg-gray-200"
              aria-label="下一首"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>
        </div>
        <div className="mt-2 flex gap-1">
          {songs.map((song, idx) => (
            <button
              key={song.id}
              onClick={() => {
                const currentIndex = songs.findIndex((s) => s.id === currentSong.id);
                const diff = idx - currentIndex;
                if (diff > 0) {
                  for (let i = 0; i < diff; i++) nextSong();
                } else if (diff < 0) {
                  for (let i = 0; i < -diff; i++) prevSong();
                }
              }}
              className={`h-1 flex-1 rounded-full transition-colors ${
                song.id === currentSong.id
                  ? "bg-pink-400"
                  : "bg-pink-100 hover:bg-pink-200"
              }`}
              aria-label={`切换到 ${song.name}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
