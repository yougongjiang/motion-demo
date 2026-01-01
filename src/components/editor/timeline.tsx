'use client';

import { useRef, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { useProjectStore } from '@/stores/project-store';

export function Timeline() {
  const animationRef = useRef<number>();
  const lastTimeRef = useRef<number>(0);

  const {
    project,
    currentTime,
    isPlaying,
    setCurrentTime,
    play,
    pause,
    stop,
  } = useProjectStore();

  const { duration } = project.canvas;

  const animate = useCallback(
    (timestamp: number) => {
      if (!lastTimeRef.current) {
        lastTimeRef.current = timestamp;
      }

      const delta = (timestamp - lastTimeRef.current) / 1000;
      lastTimeRef.current = timestamp;

      const newTime = currentTime + delta;
      if (newTime >= duration) {
        setCurrentTime(0);
      } else {
        setCurrentTime(newTime);
      }

      animationRef.current = requestAnimationFrame(animate);
    },
    [currentTime, duration, setCurrentTime]
  );

  useEffect(() => {
    if (isPlaying) {
      lastTimeRef.current = 0;
      animationRef.current = requestAnimationFrame(animate);
    } else {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    }

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying, animate]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const frames = Math.floor((seconds % 1) * project.canvas.fps);
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}:${frames.toString().padStart(2, '0')}`;
  };

  const handleSliderChange = (value: number[]) => {
    setCurrentTime(value[0]);
  };

  return (
    <div className="flex items-center gap-4 border-t border-zinc-800 bg-zinc-900 px-4 py-3">
      {/* Playback controls */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => (isPlaying ? pause() : play())}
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
          onClick={stop}
        >
          <RotateCcw className="h-4 w-4" />
        </Button>
      </div>

      {/* Time display */}
      <div className="w-24 font-mono text-sm text-zinc-400">
        {formatTime(currentTime)}
      </div>

      {/* Timeline scrubber */}
      <div className="flex-1">
        <Slider
          value={[currentTime]}
          min={0}
          max={duration}
          step={0.01}
          onValueChange={handleSliderChange}
          className="cursor-pointer"
        />
      </div>

      {/* Duration display */}
      <div className="w-24 text-right font-mono text-sm text-zinc-500">
        {formatTime(duration)}
      </div>
    </div>
  );
}


