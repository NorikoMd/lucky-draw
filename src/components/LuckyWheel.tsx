import React, { useRef, useEffect, useState } from 'react';
import { Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { SectorItem, WheelConfig } from '../types';
import { playTickSound, playWinSound } from '../utils/audio';

interface LuckyWheelProps {
  items: SectorItem[];
  config: WheelConfig;
  setConfig: React.Dispatch<React.SetStateAction<WheelConfig>>;
  onDrawComplete: (winnerIndex: number, item: SectorItem) => void;
  isSpinning: boolean;
  setIsSpinning: (spinning: boolean) => void;
}

export default function LuckyWheel({
  items,
  config,
  setConfig,
  onDrawComplete,
  isSpinning,
  setIsSpinning,
}: LuckyWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [currentAngle, setCurrentAngle] = useState(0); // in radians
  const [canvasSize, setCanvasSize] = useState(400);
  const lastTickIndexRef = useRef<number>(-1);

  // Keep track of spinning states inside a ref for the animation loop
  const spinStateRef = useRef({
    isSpinning: false,
    startTime: 0,
    duration: config.spinDuration * 1000,
    startAngle: 0,
    targetAngle: 0,
    totalRotation: 0,
  });

  // Handle responsive canvas sizing
  useEffect(() => {
    if (!containerRef.current) return;

    const updateSize = () => {
      const containerWidth = containerRef.current?.getBoundingClientRect().width || 400;
      // Clamp canvas size between 280 and 460
      const size = Math.max(280, Math.min(460, containerWidth - 32));
      setCanvasSize(size);
    };

    updateSize();
    window.addEventListener('resize', updateSize);
    
    // Quick timeout to allow layouts to compute
    const t = setTimeout(updateSize, 100);

    return () => {
      window.removeEventListener('resize', updateSize);
      clearTimeout(t);
    };
  }, []);

  // Set up the canvas drawing loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || items.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Support Retina displays
    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasSize * dpr;
    canvas.height = canvasSize * dpr;
    canvas.style.width = `${canvasSize}px`;
    canvas.style.height = `${canvasSize}px`;
    ctx.scale(dpr, dpr);

    const center = canvasSize / 2;
    const radius = (canvasSize / 2) - 15; // Leave space for outer glow/bezel
    const arcSize = (2 * Math.PI) / items.length;

    // Draw the overall wheel graphics
    const drawWheel = (angle: number) => {
      ctx.clearRect(0, 0, canvasSize, canvasSize);

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(angle);

      // Draw each sector
      items.forEach((item, index) => {
        const startRad = index * arcSize;
        const endRad = startRad + arcSize;

        // Draw sector pie slice
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, startRad, endRad);
        ctx.closePath();
        ctx.fillStyle = item.color;
        ctx.fill();

        // High gloss overlay stroke
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Draw rotated text label
        ctx.save();
        ctx.rotate(startRad + arcSize / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';
        
        // Dynamic text styling based on background luminance
        ctx.fillStyle = '#ffffff';
        // Add subtle text shadow
        ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        // Dynamic font size depending on number of items and canvas scale
        let fontSize = Math.max(10, Math.min(18, 160 / items.length));
        ctx.font = `600 ${fontSize}px "Space Grotesk", system-ui, sans-serif`;

        // Truncate text if it's too long
        let text = item.text;
        if (text.length > 8) {
          text = text.substring(0, 7) + '..';
        }

        // Draw text near outer radius but padded inside
        ctx.fillText(text, radius - 24, 0);
        ctx.restore();
      });

      // Draw center core pin casing
      ctx.restore();

      // Outer golden/metallic glowing rim (separate from rotation)
      ctx.beginPath();
      ctx.arc(center, center, radius + 2, 0, 2 * Math.PI);
      const rimGradient = ctx.createRadialGradient(center, center, radius - 8, center, center, radius + 4);
      rimGradient.addColorStop(0, '#1e293b'); // slate-800
      rimGradient.addColorStop(0.5, '#475569'); // slate-600
      rimGradient.addColorStop(0.8, '#f1f5f9'); // white-gold shine
      rimGradient.addColorStop(1, '#0f172a'); // slate-900 border
      ctx.strokeStyle = rimGradient;
      ctx.lineWidth = 10;
      ctx.stroke();

      // Draw dynamic glowing indicator dots around the perimeter
      const dotCount = Math.max(12, items.length * 2);
      ctx.save();
      ctx.translate(center, center);
      for (let i = 0; i < dotCount; i++) {
        const dotAng = (i * 2 * Math.PI) / dotCount + (angle * 0.1); // subtle counter-spin effect for lights
        const isLit = Math.floor(dotAng * (180 / Math.PI)) % 30 < 15; // twinkling behavior
        ctx.beginPath();
        const dotRadius = radius + 11;
        ctx.arc(Math.cos(dotAng) * dotRadius, Math.sin(dotAng) * dotRadius, 2.5, 0, 2 * Math.PI);
        ctx.fillStyle = isLit ? '#f59e0b' : '#334155'; // amber vs dark slate
        if (isLit) {
          ctx.shadowBlur = 6;
          ctx.shadowColor = '#fbbf24';
        } else {
          ctx.shadowBlur = 0;
        }
        ctx.fill();
      }
      ctx.restore();

      // Draw center core dome metal hub (stationary overlay or simple rotation)
      // Stationary hub gives cleaner 3D metallic feel
      ctx.save();
      ctx.translate(center, center);
      ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;

      ctx.beginPath();
      ctx.arc(0, 0, 24, 0, 2 * Math.PI);
      const hubGradient = ctx.createRadialGradient(-5, -5, 2, 0, 0, 24);
      hubGradient.addColorStop(0, '#ffffff');
      hubGradient.addColorStop(0.2, '#cbd5e1');
      hubGradient.addColorStop(1, '#1e293b');
      ctx.fillStyle = hubGradient;
      ctx.fill();

      // Inner hub circle divider
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(0, 0, 16, 0, 2 * Math.PI);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    };

    drawWheel(currentAngle);
  }, [items, currentAngle, canvasSize]);

  // Main Spinning Animation Code (Ease-Out Physics)
  const triggerSpin = () => {
    if (isSpinning || items.length === 0) return;

    setIsSpinning(true);
    // Request full wake-up session for audio context
    try {
      playTickSound();
    } catch (e) {}

    const drawCount = items.length;
    const arcSize = (2 * Math.PI) / drawCount;

    // 1. Choose a random winning item based on weight distribution
    let targetIndex = Math.floor(Math.random() * drawCount);
    
    // Advanced: compute indices with support for weights (if weights are used in presets)
    const totalWeight = items.reduce((sum, item) => sum + (item.weight || 1), 0);
    let randWeight = Math.random() * totalWeight;
    for (let i = 0; i < items.length; i++) {
      randWeight -= (items[i].weight || 1);
      if (randWeight <= 0) {
        targetIndex = i;
        break;
      }
    }

    // 2. Calculate coordinates for stopping exactly centered in that winning slice.
    // Winning slice starts at (targetIndex * arcSize) and ends at ((targetIndex + 1) * arcSize)
    // Relative pointing angle to 12 o'clock is (1.5 * Math.PI - angle)
    // To land at targetIndex, the target relative pointer angle should be centered in the slice:
    // targetRelativeAngle = targetIndex * arcSize + arcSize / 2
    // Inside the landing sector, we add a beautiful random micro-offset of +/- 30% of the slice width
    // to keep it looking completely authentic and human rather than perfectly mathematically aligned.
    const sliceBuffer = (Math.random() - 0.5) * (arcSize * 0.6);
    const targetRelativeAngle = targetIndex * arcSize + arcSize / 2 + sliceBuffer;

    // Formula: (1.5 * Math.PI - finalAngle) === targetRelativeAngle (mod 2pi)
    // finalAngle = 1.5 * Math.PI - targetRelativeAngle
    let baseFinalAngle = 1.5 * Math.PI - targetRelativeAngle;
    
    // Normalize final angle to [0, 2pi]
    if (baseFinalAngle < 0) {
      baseFinalAngle += 2 * Math.PI;
    }

    // Add multiple full spins for suspense and fluid acceleration speed (6 - 10 spins)
    const minSpins = 6;
    const maxSpins = 10;
    const spins = minSpins + Math.random() * (maxSpins - minSpins);
    const totalRotation = spins * 2 * Math.PI + baseFinalAngle;

    const startAngle = currentAngle % (2 * Math.PI);
    
    // Record spin properties
    spinStateRef.current = {
      isSpinning: true,
      startTime: performance.now(),
      duration: config.spinDuration * 1000,
      startAngle,
      targetAngle: startAngle + totalRotation,
      totalRotation,
    };

    lastTickIndexRef.current = -1;

    // Start animation frame
    let animFrameId: number;

    const animateSpin = (now: number) => {
      const state = spinStateRef.current;
      const elapsed = now - state.startTime;
      const progress = Math.min(elapsed / state.duration, 1);

      // Quintic ease out: 1 - Math.pow(1 - progress, 5)
      // Beautiful acceleration feeling
      const easeFactor = 1 - Math.pow(1 - progress, 5);
      const angle = state.startAngle + state.totalRotation * easeFactor;

      setCurrentAngle(angle);

      // Sound design: Calculate which sector is under the top pointer (at 1.5 * Math.PI)
      // to trigger the physical sound tick.
      const relativeAngle = (1.5 * Math.PI - angle) % (2 * Math.PI);
      const normalizedAngle = relativeAngle < 0 ? relativeAngle + 2 * Math.PI : relativeAngle;
      const currentTickIndex = Math.floor(normalizedAngle / arcSize);

      if (currentTickIndex !== lastTickIndexRef.current) {
        if (config.soundEnabled && lastTickIndexRef.current !== -1) {
          playTickSound();
        }
        lastTickIndexRef.current = currentTickIndex;
      }

      if (progress < 1) {
        animFrameId = requestAnimationFrame(animateSpin);
      } else {
        // Spin finished!
        setIsSpinning(false);
        if (config.soundEnabled) {
          playWinSound();
        }
        // Fire callback after a split-second delay for premium suspension
        setTimeout(() => {
          onDrawComplete(targetIndex, items[targetIndex]);
        }, 250);
      }
    };

    animFrameId = requestAnimationFrame(animateSpin);
  };

  const toggleSound = () => {
    setConfig((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  return (
    <div className="flex flex-col items-center justify-center p-2 md:p-6 w-full" ref={containerRef}>
      {/* Visual Frame of the Lucky Wheel */}
      <div className="relative flex flex-col items-center">
        {/* Top Indicator Arrow Pin */}
        <div className="absolute -top-3 z-25 flex flex-col items-center">
          {/* Main Neon Pointer Arrow Accent */}
          <div className="w-0 h-0 border-l-[14px] border-l-transparent border-r-[14px] border-r-transparent border-t-[24px] border-t-rose-500 filter drop-shadow-[0_4px_10px_rgba(244,63,94,0.6)] animate-pulse" />
          <div className="w-3 h-3 rounded-full bg-white border border-rose-600 -mt-1 shadow-md" />
        </div>

        {/* Halo Glow backdrop */}
        <div className="absolute inset-4 -z-10 rounded-full bg-slate-800/10 opacity-60 filter blur-3xl shadow-[0_0_80px_rgba(59,130,246,0.35)]" />

        {/* Curved wheel stage container */}
        <div className="rounded-full bg-slate-900/40 p-4 border border-slate-800/60 shadow-2xl backdrop-blur-sm relative">
          <canvas
            ref={canvasRef}
            className="rounded-full cursor-pointer select-none filter transition-transform duration-100 drop-shadow-[0_12px_24px_rgba(0,0,0,0.5)]"
            onClick={triggerSpin}
          />
        </div>

        {/* Controls Overlay Button Bar */}
        <div className="mt-8 flex flex-col items-center gap-4 w-full max-w-sm">
          <button
            id="spin-button"
            onClick={triggerSpin}
            disabled={isSpinning || items.length === 0}
            className={`w-full py-4 px-8 rounded-2xl font-display font-bold text-lg flex items-center justify-center gap-3 transition-all duration-300 transform border ${
              isSpinning || items.length === 0
                ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed scale-95'
                : 'bg-gradient-to-r from-amber-500 via-rose-500 to-indigo-600 text-white border-white/20 shadow-[0_6px_20px_rgba(244,63,94,0.4)] hover:shadow-[0_8px_30px_rgba(244,63,94,0.6)] hover:brightness-110 active:scale-98 active:brightness-95'
            }`}
          >
            {isSpinning ? (
              <>
                <RotateCcw className="w-5 h-5 animate-spin" />
                <span>命運之輪旋轉中...</span>
              </>
            ) : (
              <>
                <Play className="w-5 h-5 fill-current" />
                <span>開始抽籤</span>
              </>
            )}
          </button>

          {/* Quick Sound Toggle & Information */}
          <div className="flex items-center justify-between w-full px-4 text-xs text-slate-400">
            <button
              onClick={toggleSound}
              className="flex items-center gap-2 py-1.5 px-3 rounded-full bg-slate-900/80 border border-slate-800 hover:text-white transition-colors duration-200"
            >
              {config.soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>音效：已開啟</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-slate-500" />
                  <span>音效：已靜音</span>
                </>
              )}
            </button>
            <span className="text-slate-500">
              點擊轉盤或按鈕皆可開始
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
