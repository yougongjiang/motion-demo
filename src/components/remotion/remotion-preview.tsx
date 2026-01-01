'use client';

import { useCallback, useState } from 'react';
import { Player, PlayerRef } from '@remotion/player';
import { Play, Pause, RotateCcw, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { MotionComposition } from './motion-composition';

interface RemotionPreviewProps {
  variantName: string;
  width?: number;
  height?: number;
  fps?: number;
  durationInSeconds?: number;
  onExport?: () => void;
}

/**
 * Remotion Player for previewing motion graphics
 */
export function RemotionPreview({
  variantName,
  width = 400,
  height = 300,
  fps = 30,
  durationInSeconds = 5,
  onExport,
}: RemotionPreviewProps) {
  const [playerRef, setPlayerRef] = useState<PlayerRef | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const durationInFrames = Math.round(durationInSeconds * fps);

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

  return (
    <div className="flex flex-col gap-3">
      {/* Player Container */}
      <div
        className="overflow-hidden rounded-lg bg-zinc-900 shadow-lg ring-1 ring-white/10"
        style={{ width, height }}
      >
        <Player
          ref={(ref) => setPlayerRef(ref)}
          component={MotionComposition}
          inputProps={{ variantName }}
          durationInFrames={durationInFrames}
          fps={fps}
          compositionWidth={width}
          compositionHeight={height}
          style={{ width: '100%', height: '100%' }}
          controls={false}
          loop
          autoPlay={false}
        />
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={handlePlay}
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
            className="h-8 w-8"
            onClick={handleRestart}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <span className="text-xs text-zinc-500">
            {fps}fps · {durationInSeconds}s
          </span>
        </div>

        {onExport && (
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={onExport}
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </Button>
        )}
      </div>
    </div>
  );
}


