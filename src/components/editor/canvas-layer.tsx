'use client';

import type { Layer, TextContent, ShapeContent } from '@/types/project';
import { cn } from '@/lib/utils';

interface CanvasLayerProps {
  layer: Layer;
  isSelected: boolean;
  onSelect: () => void;
}

export function CanvasLayer({ layer, isSelected, onSelect }: CanvasLayerProps) {
  if (!layer.visible) return null;

  const { transform, content } = layer;

  const style: React.CSSProperties = {
    position: 'absolute',
    left: transform.x,
    top: transform.y,
    width: transform.width,
    height: transform.height,
    transform: `rotate(${transform.rotation}deg) scale(${transform.scaleX}, ${transform.scaleY})`,
    opacity: transform.opacity,
    transformOrigin: `${transform.anchorX * 100}% ${transform.anchorY * 100}%`,
    cursor: layer.locked ? 'not-allowed' : 'pointer',
  };

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!layer.locked) {
      onSelect();
    }
  };

  const renderContent = () => {
    switch (content.type) {
      case 'text': {
        const textContent = content as TextContent;
        return (
          <div
            className="flex h-full w-full items-center justify-center"
            style={{
              fontSize: textContent.fontSize,
              fontFamily: textContent.fontFamily,
              fontWeight: textContent.fontWeight,
              color: textContent.color,
              textAlign: textContent.textAlign,
            }}
          >
            {textContent.text}
          </div>
        );
      }
      case 'shape': {
        const shapeContent = content as ShapeContent;
        const shapeStyle: React.CSSProperties = {
          width: '100%',
          height: '100%',
          backgroundColor: shapeContent.fill,
          border:
            shapeContent.strokeWidth > 0
              ? `${shapeContent.strokeWidth}px solid ${shapeContent.stroke}`
              : 'none',
          borderRadius:
            shapeContent.shape === 'circle'
              ? '50%'
              : shapeContent.borderRadius
                ? `${shapeContent.borderRadius}px`
                : 0,
        };

        if (shapeContent.shape === 'triangle') {
          return (
            <div
              className="h-full w-full"
              style={{
                clipPath: 'polygon(50% 0%, 0% 100%, 100% 100%)',
                backgroundColor: shapeContent.fill,
              }}
            />
          );
        }

        return <div style={shapeStyle} />;
      }
      case 'image':
        return (
          <div className="flex h-full w-full items-center justify-center bg-zinc-700/50 text-zinc-400">
            <span className="text-xs">Image</span>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div
      id={`layer-${layer.id}`}
      className={cn(
        'transition-shadow',
        isSelected && 'ring-2 ring-violet-500 ring-offset-2 ring-offset-transparent'
      )}
      style={style}
      onClick={handleClick}
    >
      {renderContent()}

      {/* Selection handles */}
      {isSelected && !layer.locked && (
        <>
          <div className="absolute -left-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-violet-500 bg-white" />
          <div className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-violet-500 bg-white" />
          <div className="absolute -bottom-1 -left-1 h-2.5 w-2.5 rounded-full border-2 border-violet-500 bg-white" />
          <div className="absolute -bottom-1 -right-1 h-2.5 w-2.5 rounded-full border-2 border-violet-500 bg-white" />
        </>
      )}
    </div>
  );
}


