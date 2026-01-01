'use client';

import {
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  Type,
  Square,
  Image,
  Plus,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useProjectStore } from '@/stores/project-store';
import { cn } from '@/lib/utils';
import type { LayerType } from '@/types/project';

const layerIcons: Record<LayerType, React.ComponentType<{ className?: string }>> = {
  text: Type,
  shape: Square,
  image: Image,
};

export function LayerList() {
  const {
    project,
    selectedLayerId,
    selectLayer,
    updateLayer,
    deleteLayer,
    duplicateLayer,
    addLayer,
  } = useProjectStore();

  const { layers } = project;

  // Reverse layers for display (top layer first)
  const displayLayers = [...layers].reverse();

  const handleAddLayer = (type: LayerType) => {
    addLayer(type);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-3 py-2">
        <span className="text-sm font-medium text-zinc-300">Layers</span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-7 w-7">
              <Plus className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => handleAddLayer('shape')}>
              <Square className="mr-2 h-4 w-4" />
              Add Shape
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAddLayer('text')}>
              <Type className="mr-2 h-4 w-4" />
              Add Text
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleAddLayer('image')}>
              <Image className="mr-2 h-4 w-4" />
              Add Image
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Layer list */}
      <ScrollArea className="flex-1">
        {displayLayers.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-sm text-zinc-500">No layers yet</p>
            <p className="mt-1 text-xs text-zinc-600">Add a layer to get started</p>
          </div>
        ) : (
          <div className="space-y-0.5 p-2">
            {displayLayers.map((layer) => {
              const Icon = layerIcons[layer.type];
              const isSelected = layer.id === selectedLayerId;

              return (
                <div
                  key={layer.id}
                  className={cn(
                    'group flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors',
                    isSelected
                      ? 'bg-violet-500/20 text-violet-200'
                      : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200',
                    !layer.visible && 'opacity-50'
                  )}
                  onClick={() => selectLayer(layer.id)}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate text-sm">{layer.name}</span>

                  {/* Layer actions */}
                  <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateLayer(layer.id, { visible: !layer.visible });
                      }}
                    >
                      {layer.visible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateLayer(layer.id, { locked: !layer.locked });
                      }}
                    >
                      {layer.locked ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : (
                        <Unlock className="h-3.5 w-3.5" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={(e) => {
                        e.stopPropagation();
                        duplicateLayer(layer.id);
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-red-400 hover:text-red-300"
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteLayer(layer.id);
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}


