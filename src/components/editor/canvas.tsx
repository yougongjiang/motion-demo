'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { useProjectStore } from '@/stores/project-store';
import { CanvasLayer } from './canvas-layer';

export function Canvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const { project, selectedLayerId, selectLayer } = useProjectStore();
  const { canvas, layers } = project;

  // Calculate scale to fit canvas in container
  const calculateScale = useCallback(() => {
    if (!containerRef.current) return;
    
    const container = containerRef.current;
    const rect = container.getBoundingClientRect();
    const padding = 24;
    const availableWidth = rect.width - padding * 2;
    const availableHeight = rect.height - padding * 2;
    
    if (availableWidth <= 0 || availableHeight <= 0) return;
    
    const scaleX = availableWidth / canvas.width;
    const scaleY = availableHeight / canvas.height;
    
    // Use the smaller scale to fit both dimensions, cap at 1
    const newScale = Math.min(scaleX, scaleY, 1);
    setScale(Math.max(0.1, newScale));
  }, [canvas.width, canvas.height]);

  useEffect(() => {
    // Initial calculation after mount
    const timer = setTimeout(calculateScale, 50);
    
    const resizeObserver = new ResizeObserver(() => {
      calculateScale();
    });
    
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }
    
    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
    };
  }, [calculateScale]);

  const handleCanvasClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      selectLayer(null);
    }
  };

  // Sort layers by zIndex for proper rendering order
  const sortedLayers = [...layers].sort((a, b) => a.zIndex - b.zIndex);

  // Actual displayed size
  const displayWidth = Math.round(canvas.width * scale);
  const displayHeight = Math.round(canvas.height * scale);

  return (
    <div 
      ref={containerRef}
      className="relative flex h-full w-full items-center justify-center bg-zinc-900/50 p-3"
      style={{ minHeight: 0, minWidth: 0 }}
    >
      {/* Canvas wrapper - sized to scaled dimensions */}
      <div
        className="relative flex-shrink-0 overflow-hidden rounded-lg shadow-2xl ring-1 ring-white/10"
        style={{
          width: displayWidth,
          height: displayHeight,
          backgroundColor: canvas.backgroundColor,
          maxWidth: '100%',
          maxHeight: '100%',
        }}
        onClick={handleCanvasClick}
      >
        {/* Scaled content layer */}
        <div
          className="origin-top-left"
          style={{
            width: canvas.width,
            height: canvas.height,
            transform: `scale(${scale})`,
          }}
        >
          {sortedLayers.map((layer) => (
            <CanvasLayer
              key={layer.id}
              layer={layer}
              isSelected={layer.id === selectedLayerId}
              onSelect={() => selectLayer(layer.id)}
            />
          ))}

          {/* Empty state */}
          {layers.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-zinc-500">
                <p className="text-sm">Canvas is empty</p>
                <p className="mt-1 text-xs">Use AI chat to add elements</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scale indicator */}
      <div className="absolute bottom-1 right-1 rounded bg-zinc-800/80 px-1.5 py-0.5 text-[10px] text-zinc-400">
        {Math.round(scale * 100)}%
      </div>
    </div>
  );
}
