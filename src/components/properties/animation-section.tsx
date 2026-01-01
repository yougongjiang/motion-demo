'use client';

import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useProjectStore } from '@/stores/project-store';
import { NumberInput } from './number-input';
import type { Layer, AnimatableProperty, EasingType } from '@/types/project';

interface AnimationSectionProps {
  layer: Layer;
}

const PROPERTIES: { value: AnimatableProperty; label: string }[] = [
  { value: 'x', label: 'Position X' },
  { value: 'y', label: 'Position Y' },
  { value: 'rotation', label: 'Rotation' },
  { value: 'scaleX', label: 'Scale X' },
  { value: 'scaleY', label: 'Scale Y' },
  { value: 'opacity', label: 'Opacity' },
];

const EASINGS: { value: EasingType; label: string }[] = [
  { value: 'none', label: 'Linear' },
  { value: 'power1.out', label: 'Ease Out (Light)' },
  { value: 'power2.out', label: 'Ease Out (Medium)' },
  { value: 'power3.out', label: 'Ease Out (Strong)' },
  { value: 'power1.in', label: 'Ease In (Light)' },
  { value: 'power2.in', label: 'Ease In (Medium)' },
  { value: 'power1.inOut', label: 'Ease In-Out (Light)' },
  { value: 'power2.inOut', label: 'Ease In-Out (Medium)' },
  { value: 'elastic.out', label: 'Elastic' },
  { value: 'bounce.out', label: 'Bounce' },
  { value: 'back.out', label: 'Back' },
];

export function AnimationSection({ layer }: AnimationSectionProps) {
  const { addAnimation, updateAnimation, deleteAnimation, project } = useProjectStore();
  const { animations } = layer;
  const { duration } = project.canvas;

  const handleAddAnimation = (property: AnimatableProperty) => {
    const currentValue = layer.transform[property];
    addAnimation(layer.id, {
      property,
      startTime: 0,
      duration: 1,
      startValue: currentValue,
      endValue: currentValue,
      easing: 'power2.out',
    });
  };

  if (animations.length === 0) {
    return (
      <div className="text-center">
        <p className="mb-3 text-sm text-zinc-500">No animations yet</p>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="border-zinc-700">
              <Plus className="mr-2 h-4 w-4" />
              Add Animation
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {PROPERTIES.map((prop) => (
              <DropdownMenuItem
                key={prop.value}
                onClick={() => handleAddAnimation(prop.value)}
              >
                {prop.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {animations.map((anim) => (
        <div
          key={anim.id}
          className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-3"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-300">
              {PROPERTIES.find((p) => p.value === anim.property)?.label}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-red-400 hover:text-red-300"
              onClick={() => deleteAnimation(layer.id, anim.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <NumberInput
                label="Start"
                value={anim.startTime}
                onChange={(v) =>
                  updateAnimation(layer.id, anim.id, { startTime: v })
                }
                min={0}
                max={duration}
                step={0.1}
                suffix="s"
              />
              <NumberInput
                label="Duration"
                value={anim.duration}
                onChange={(v) =>
                  updateAnimation(layer.id, anim.id, { duration: v })
                }
                min={0.1}
                max={duration}
                step={0.1}
                suffix="s"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <NumberInput
                label="From"
                value={anim.startValue}
                onChange={(v) =>
                  updateAnimation(layer.id, anim.id, { startValue: v })
                }
                step={anim.property === 'opacity' ? 0.1 : 1}
              />
              <NumberInput
                label="To"
                value={anim.endValue}
                onChange={(v) =>
                  updateAnimation(layer.id, anim.id, { endValue: v })
                }
                step={anim.property === 'opacity' ? 0.1 : 1}
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-zinc-500">Easing</label>
              <select
                value={anim.easing}
                onChange={(e) =>
                  updateAnimation(layer.id, anim.id, {
                    easing: e.target.value as EasingType,
                  })
                }
                className="h-8 w-full rounded-md border border-zinc-700 bg-zinc-800 px-2 text-sm text-zinc-100"
              >
                {EASINGS.map((easing) => (
                  <option key={easing.value} value={easing.value}>
                    {easing.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      ))}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="w-full border-zinc-700">
            <Plus className="mr-2 h-4 w-4" />
            Add Animation
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
          {PROPERTIES.map((prop) => (
            <DropdownMenuItem
              key={prop.value}
              onClick={() => handleAddAnimation(prop.value)}
            >
              {prop.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}


