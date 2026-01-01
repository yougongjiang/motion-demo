'use client';

import { useState, useCallback, useEffect } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { Play, Pause, RotateCcw, Download, Maximize2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useMotionStore } from '@/stores/motion-store';
import { MotionComposition } from '@/components/remotion';

export function MotionPreview() {
  const [playerRef, setPlayerRef] = useState<PlayerRef | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const {
    currentVariantName,
    canvasWidth,
    canvasHeight,
    duration,
    fps,
    variants,
    isGenerating,
  } = useMotionStore();

  const durationInFrames = Math.round(duration * fps);

  // Auto-play when a new variant is generated
  useEffect(() => {
    if (currentVariantName && playerRef) {
      playerRef.seekTo(0);
      playerRef.play();
      setIsPlaying(true);
    }
  }, [currentVariantName, playerRef]);

  const handlePlay = useCallback(() => {
    if (playerRef) {
      if (isPlaying) {
        playerRef.pause();
      } else {
        playerRef.play();
      }
      setIsPlaying(!isPlaying);
    }
  }, [playerRef, isPlaying]);

  const handleRestart = useCallback(() => {
    if (playerRef) {
      playerRef.seekTo(0);
      playerRef.play();
      setIsPlaying(true);
    }
  }, [playerRef]);

  const handleExport = async () => {
    if (!currentVariantName) return;

    setIsExporting(true);
    try {
      const variant = variants.find((v) => v.name === currentVariantName);
      if (!variant) return;

      const response = await fetch('/api/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variantName: currentVariantName,
          code: variant.code,
          width: canvasWidth,
          height: canvasHeight,
          fps,
          duration,
        }),
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      const data = await response.json();
      
      if (data.downloadUrl) {
        // Download the video
        const link = document.createElement('a');
        link.href = data.downloadUrl;
        link.download = `motion-${currentVariantName}.mp4`;
        link.click();
      } else if (data.message) {
        alert(data.message);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('导出失败，请重试');
    } finally {
      setIsExporting(false);
    }
  };

  // Calculate scale to fit container
  const containerPadding = 48;
  const maxWidth = `calc(100% - ${containerPadding * 2}px)`;
  const maxHeight = `calc(100% - ${containerPadding * 2}px - 60px)`; // 60px for controls

  return (
    <div className="flex h-full flex-col items-center justify-center bg-zinc-900/50 p-6">
      {/* Player Container */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden"
        style={{ maxWidth, maxHeight, width: '100%' }}
      >
        {currentVariantName ? (
          <div
            className="overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10"
            style={{
              width: canvasWidth,
              height: canvasHeight,
              maxWidth: '100%',
              maxHeight: '100%',
            }}
          >
            <Player
              ref={(ref) => setPlayerRef(ref)}
              component={MotionComposition}
              inputProps={{ variantName: currentVariantName }}
              durationInFrames={durationInFrames}
              fps={fps}
              compositionWidth={canvasWidth}
              compositionHeight={canvasHeight}
              style={{ width: '100%', height: '100%' }}
              controls={false}
              loop
              autoPlay={false}
            />
          </div>
        ) : (
          <div
            className="flex flex-col items-center justify-center rounded-lg bg-zinc-900 shadow-xl ring-1 ring-white/10"
            style={{
              width: canvasWidth,
              height: canvasHeight,
              maxWidth: '100%',
              maxHeight: '100%',
            }}
          >
            {isGenerating ? (
              <>
                <div className="mb-4 animate-pulse">
                  <Sparkles className="h-12 w-12 text-violet-400" />
                </div>
                <p className="text-zinc-400">正在生成动画...</p>
              </>
            ) : (
              <>
                <Sparkles className="mb-4 h-12 w-12 text-zinc-600" />
                <p className="text-zinc-500">使用左侧对话框生成动画</p>
                <p className="mt-2 text-xs text-zinc-600">
                  {canvasWidth} × {canvasHeight} @ {fps}fps
                </p>
              </>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-4 flex items-center justify-center gap-4">
        <div className="flex items-center gap-2 rounded-full bg-zinc-800/50 px-2 py-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={handlePlay}
            disabled={!currentVariantName}
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 rounded-full"
            onClick={handleRestart}
            disabled={!currentVariantName}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        <span className="text-xs text-zinc-500">
          {canvasWidth}×{canvasHeight} · {fps}fps · {duration}s
        </span>

        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={handleExport}
          disabled={!currentVariantName || isExporting}
        >
          <Download className="h-3.5 w-3.5" />
          {isExporting ? '导出中...' : '导出视频'}
        </Button>
      </div>
    </div>
  );
}


