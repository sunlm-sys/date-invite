import { useState, useRef, useCallback, useEffect } from "react";

/**
 * 使用 Web Audio API 生成浪漫钢琴旋律
 * 优点：无需外部音频文件，不依赖网络，保证有声音
 */

interface Song {
  id: number;
  name: string;
  artist: string;
  // 音符序列：[频率Hz, 时长拍数]
  notes: [number, number][];
  tempo: number; // BPM
  waveType: OscillatorType;
}

// 音符频率（C4 = 261.63Hz）
const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5,
  // 低八度
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
};

const SONGS: Song[] = [
  {
    id: 1,
    name: "浪漫邂逅",
    artist: "Piano Dream",
    tempo: 80,
    waveType: "sine",
    // 卡农风格旋律（C大调）
    notes: [
      [N.E4, 1], [N.D4, 1], [N.C4, 1], [N.D4, 1],
      [N.E4, 1], [N.G4, 1], [N.G4, 2],
      [N.A4, 1], [N.G4, 1], [N.F4, 1], [N.E4, 1],
      [N.D4, 1], [N.C4, 1], [N.C4, 2],
      [N.E4, 1], [N.D4, 1], [N.C4, 1], [N.D4, 1],
      [N.E4, 1], [N.G4, 1], [N.G4, 2],
      [N.C5, 1], [N.B4, 1], [N.A4, 1], [N.G4, 1],
      [N.E4, 2], [N.G4, 2],
    ],
  },
  {
    id: 2,
    name: "温馨时光",
    artist: "Acoustic Heart",
    tempo: 70,
    waveType: "triangle",
    // 温馨旋律（G大调）
    notes: [
      [N.G4, 1.5], [N.E4, 0.5], [N.G4, 1], [N.A4, 1],
      [N.B4, 1.5], [N.A4, 0.5], [N.G4, 1], [N.E4, 1],
      [N.D4, 1.5], [N.E4, 0.5], [N.G4, 1], [N.F4, 1],
      [N.E4, 2], [N.D4, 2],
      [N.G4, 1.5], [N.E4, 0.5], [N.G4, 1], [N.A4, 1],
      [N.B4, 1.5], [N.A4, 0.5], [N.G4, 1], [N.E4, 1],
      [N.D4, 1.5], [N.E4, 0.5], [N.F4, 1], [N.D4, 1],
      [N.C4, 2], [N.G3, 2],
    ],
  },
  {
    id: 3,
    name: "爱的旋律",
    artist: "Sweet Dreams",
    tempo: 90,
    waveType: "sine",
    // 甜蜜旋律（F大调）
    notes: [
      [N.F4, 1], [N.A4, 1], [N.C5, 1], [N.A4, 1],
      [N.F4, 1], [N.A4, 1], [N.C5, 2],
      [N.G4, 1], [N.B4, 1], [N.D5, 1], [N.B4, 1],
      [N.G4, 1], [N.B4, 1], [N.D5, 2],
      [N.A4, 1], [N.C5, 1], [N.E5, 1], [N.C5, 1],
      [N.A4, 1], [N.C5, 1], [N.E5, 2],
      [N.F4, 1], [N.A4, 1], [N.C5, 1], [N.F5, 1],
      [N.E5, 1], [N.C5, 1], [N.A4, 2],
    ],
  },
];

export function useMusic() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [volume, setVolume] = useState(0.3);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const timeoutIdsRef = useRef<number[]>([]);
  const isPlayingRef = useRef(false);

  const currentSong = SONGS[currentSongIndex];

  // 清除所有定时器
  const clearAllTimeouts = useCallback(() => {
    timeoutIdsRef.current.forEach((id) => clearTimeout(id));
    timeoutIdsRef.current = [];
  }, []);

  // 初始化音频上下文
  const initAudioContext = useCallback(() => {
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      audioCtxRef.current = new AudioCtx();
      masterGainRef.current = audioCtxRef.current.createGain();
      masterGainRef.current.gain.value = volume;
      masterGainRef.current.connect(audioCtxRef.current.destination);
    }
    // 浏览器要求用户交互后才能播放
    if (audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
  }, [volume]);

  // 播放单个音符
  const playNote = useCallback(
    (freq: number, startTime: number, duration: number, waveType: OscillatorType) => {
      if (!audioCtxRef.current || !masterGainRef.current) return;

      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = waveType;
      osc.frequency.value = freq;

      // ADSR 包络（钢琴感）
      const attackTime = 0.02;
      const decayTime = 0.1;
      const sustainLevel = 0.3;
      const releaseTime = 0.3;

      gain.gain.setValueAtTime(0, startTime);
      gain.gain.linearRampToValueAtTime(0.8, startTime + attackTime);
      gain.gain.linearRampToValueAtTime(
        sustainLevel,
        startTime + attackTime + decayTime,
      );
      gain.gain.setValueAtTime(
        sustainLevel,
        startTime + duration - releaseTime,
      );
      gain.gain.linearRampToValueAtTime(0, startTime + duration);

      osc.connect(gain);
      gain.connect(masterGainRef.current!);

      osc.start(startTime);
      osc.stop(startTime + duration);
    },
    [],
  );

  // 播放整首曲子
  const playSong = useCallback(
    (song: Song) => {
      if (!audioCtxRef.current) return;
      clearAllTimeouts();

      const ctx = audioCtxRef.current;
      const beatDuration = 60 / song.tempo;
      let currentTime = ctx.currentTime + 0.05;

      // 循环播放：用 setTimeout 在曲子结束时重新开始
      const scheduleLoop = () => {
        if (!isPlayingRef.current || !audioCtxRef.current) return;

        currentTime = audioCtxRef.current.currentTime + 0.05;
        let totalDuration = 0;

        song.notes.forEach(([freq, beats]) => {
          const noteDuration = beats * beatDuration;
          playNote(freq, currentTime + totalDuration, noteDuration, song.waveType);
          totalDuration += noteDuration;
        });

        // 曲子结束时再次循环
        const loopDurationMs = totalDuration * 1000;
        const timeoutId = window.setTimeout(scheduleLoop, loopDurationMs);
        timeoutIdsRef.current.push(timeoutId);
      };

      scheduleLoop();
    },
    [clearAllTimeouts, playNote],
  );

  const play = useCallback(() => {
    initAudioContext();
    isPlayingRef.current = true;
    setIsPlaying(true);
    playSong(SONGS[currentSongIndex]);
  }, [currentSongIndex, initAudioContext, playSong]);

  const pause = useCallback(() => {
    isPlayingRef.current = false;
    clearAllTimeouts();
    setIsPlaying(false);
    // 停止所有振荡器（通过重建 Gain 节点来切断声音）
    if (audioCtxRef.current && masterGainRef.current) {
      masterGainRef.current.gain.cancelScheduledValues(
        audioCtxRef.current.currentTime,
      );
      masterGainRef.current.gain.setValueAtTime(
        0,
        audioCtxRef.current.currentTime,
      );
      // 恢复音量
      masterGainRef.current.gain.setValueAtTime(
        volume,
        audioCtxRef.current.currentTime + 0.05,
      );
    }
  }, [clearAllTimeouts, volume]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
    } else {
      play();
    }
  }, [isPlaying, pause, play]);

  const nextSong = useCallback(() => {
    const wasPlaying = isPlayingRef.current;
    clearAllTimeouts();
    isPlayingRef.current = false;
    const nextIndex = (currentSongIndex + 1) % SONGS.length;
    setCurrentSongIndex(nextIndex);
    if (wasPlaying) {
      setTimeout(() => {
        isPlayingRef.current = true;
        playSong(SONGS[nextIndex]);
      }, 50);
    }
  }, [clearAllTimeouts, currentSongIndex, playSong]);

  const prevSong = useCallback(() => {
    const wasPlaying = isPlayingRef.current;
    clearAllTimeouts();
    isPlayingRef.current = false;
    const prevIndex = (currentSongIndex - 1 + SONGS.length) % SONGS.length;
    setCurrentSongIndex(prevIndex);
    if (wasPlaying) {
      setTimeout(() => {
        isPlayingRef.current = true;
        playSong(SONGS[prevIndex]);
      }, 50);
    }
  }, [clearAllTimeouts, currentSongIndex, playSong]);

  // 更新音量
  useEffect(() => {
    if (masterGainRef.current) {
      masterGainRef.current.gain.value = volume;
    }
  }, [volume]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      clearAllTimeouts();
      isPlayingRef.current = false;
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [clearAllTimeouts]);

  return {
    isPlaying,
    currentSong,
    volume,
    togglePlay,
    play,
    pause,
    nextSong,
    prevSong,
    setVolume,
    songs: SONGS,
  };
}
