'use client';

import { useProjectStore } from '@/stores/project-store';
import { Input } from '@/components/ui/input';
import { NumberInput } from './number-input';
import type { Layer, TextContent, ShapeContent } from '@/types/project';

interface ContentSectionProps {
  layer: Layer;
}

export function ContentSection({ layer }: ContentSectionProps) {
  const { updateContent } = useProjectStore();
  const { content } = layer;

  if (content.type === 'text') {
    const textContent = content as TextContent;
    return (
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Text</label>
          <Input
            value={textContent.text}
            onChange={(e) => updateContent(layer.id, { text: e.target.value })}
            className="h-8 border-zinc-700 bg-zinc-800 text-sm"
          />
        </div>
        <NumberInput
          label="Font Size"
          value={textContent.fontSize}
          onChange={(v) => updateContent(layer.id, { fontSize: v })}
          min={8}
          max={200}
          step={1}
          suffix="px"
        />
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Color</label>
          <div className="flex gap-2">
            <input
              type="color"
              value={textContent.color}
              onChange={(e) => updateContent(layer.id, { color: e.target.value })}
              className="h-8 w-8 cursor-pointer rounded border border-zinc-700 bg-transparent"
            />
            <Input
              value={textContent.color}
              onChange={(e) => updateContent(layer.id, { color: e.target.value })}
              className="h-8 flex-1 border-zinc-700 bg-zinc-800 font-mono text-sm"
            />
          </div>
        </div>
      </div>
    );
  }

  if (content.type === 'shape') {
    const shapeContent = content as ShapeContent;
    return (
      <div className="space-y-3">
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Shape</label>
          <select
            value={shapeContent.shape}
            onChange={(e) =>
              updateContent(layer.id, { shape: e.target.value as ShapeContent['shape'] })
            }
            className="h-8 w-full rounded-md border border-zinc-700 bg-zinc-800 px-2 text-sm text-zinc-100"
          >
            <option value="rectangle">Rectangle</option>
            <option value="circle">Circle</option>
            <option value="triangle">Triangle</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs text-zinc-500">Fill Color</label>
          <div className="flex gap-2">
            <input
              type="color"
              value={shapeContent.fill}
              onChange={(e) => updateContent(layer.id, { fill: e.target.value })}
              className="h-8 w-8 cursor-pointer rounded border border-zinc-700 bg-transparent"
            />
            <Input
              value={shapeContent.fill}
              onChange={(e) => updateContent(layer.id, { fill: e.target.value })}
              className="h-8 flex-1 border-zinc-700 bg-zinc-800 font-mono text-sm"
            />
          </div>
        </div>
        {shapeContent.shape === 'rectangle' && (
          <NumberInput
            label="Border Radius"
            value={shapeContent.borderRadius || 0}
            onChange={(v) => updateContent(layer.id, { borderRadius: v })}
            min={0}
            step={1}
            suffix="px"
          />
        )}
      </div>
    );
  }

  return (
    <div className="text-sm text-zinc-500">
      Content editing not available for this layer type.
    </div>
  );
}


