'use client';

import { useProjectStore } from '@/stores/project-store';
import { TransformSection } from './transform-section';
import { ContentSection } from './content-section';
import { AnimationSection } from './animation-section';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export function PropertyPanel() {
  const { project, selectedLayerId } = useProjectStore();
  const selectedLayer = project.layers.find((l) => l.id === selectedLayerId);

  if (!selectedLayer) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-4 text-center">
        <p className="text-sm text-zinc-500">No layer selected</p>
        <p className="mt-1 text-xs text-zinc-600">
          Select a layer to edit its properties
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-4 p-4">
        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Transform
          </h3>
          <TransformSection layer={selectedLayer} />
        </div>

        <Separator className="bg-zinc-800" />

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Content
          </h3>
          <ContentSection layer={selectedLayer} />
        </div>

        <Separator className="bg-zinc-800" />

        <div>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            Animations
          </h3>
          <AnimationSection layer={selectedLayer} />
        </div>
      </div>
    </ScrollArea>
  );
}


