'use client';

import { useProjectStore } from '@/stores/project-store';
import { NumberInput } from './number-input';
import type { Layer } from '@/types/project';

interface TransformSectionProps {
  layer: Layer;
}

export function TransformSection({ layer }: TransformSectionProps) {
  const { updateTransform } = useProjectStore();
  const { transform } = layer;

  const handleChange = (key: keyof typeof transform, value: number) => {
    updateTransform(layer.id, { [key]: value });
  };

  return (
    <div className="space-y-3">
      {/* Position */}
      <div className="grid grid-cols-2 gap-2">
        <NumberInput
          label="X"
          value={transform.x}
          onChange={(v) => handleChange('x', v)}
          step={1}
        />
        <NumberInput
          label="Y"
          value={transform.y}
          onChange={(v) => handleChange('y', v)}
          step={1}
        />
      </div>

      {/* Size */}
      <div className="grid grid-cols-2 gap-2">
        <NumberInput
          label="Width"
          value={transform.width}
          onChange={(v) => handleChange('width', v)}
          min={1}
          step={1}
        />
        <NumberInput
          label="Height"
          value={transform.height}
          onChange={(v) => handleChange('height', v)}
          min={1}
          step={1}
        />
      </div>

      {/* Rotation */}
      <NumberInput
        label="Rotation"
        value={transform.rotation}
        onChange={(v) => handleChange('rotation', v)}
        min={-360}
        max={360}
        step={1}
        suffix="°"
      />

      {/* Scale */}
      <div className="grid grid-cols-2 gap-2">
        <NumberInput
          label="Scale X"
          value={transform.scaleX}
          onChange={(v) => handleChange('scaleX', v)}
          min={0.01}
          max={10}
          step={0.1}
        />
        <NumberInput
          label="Scale Y"
          value={transform.scaleY}
          onChange={(v) => handleChange('scaleY', v)}
          min={0.01}
          max={10}
          step={0.1}
        />
      </div>

      {/* Opacity */}
      <NumberInput
        label="Opacity"
        value={transform.opacity}
        onChange={(v) => handleChange('opacity', v)}
        min={0}
        max={1}
        step={0.01}
      />
    </div>
  );
}


