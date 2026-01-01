'use client';

import { Play, Trash2, Code, Clock } from 'lucide-react';
import { useMotionStore } from '@/stores/motion-store';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { deleteVariant } from '@/lib/motion';

export function VariantList() {
  const {
    variants,
    currentVariantName,
    setCurrentVariant,
    deleteVariant: removeFromStore,
  } = useMotionStore();

  const handleSelect = (name: string) => {
    setCurrentVariant(name);
  };

  const handleDelete = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteVariant(name);
    removeFromStore(name);
  };

  if (variants.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8 text-center">
        <Code className="mb-3 h-8 w-8 text-zinc-600" />
        <p className="text-sm text-zinc-500">还没有生成动画</p>
        <p className="mt-1 text-xs text-zinc-600">
          使用左侧对话框开始创建
        </p>
      </div>
    );
  }

  return (
    <ScrollArea className="h-full">
      <div className="space-y-2 p-3">
        {variants.map((variant) => {
          const isSelected = variant.name === currentVariantName;
          const timeAgo = formatTimeAgo(variant.createdAt);

          return (
            <div
              key={variant.name}
              onClick={() => handleSelect(variant.name)}
              className={cn(
                'group cursor-pointer rounded-lg border p-3 transition-all',
                isSelected
                  ? 'border-violet-500/50 bg-violet-500/10'
                  : 'border-zinc-800 bg-zinc-900/50 hover:border-zinc-700 hover:bg-zinc-900'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    {isSelected && (
                      <Play className="h-3 w-3 shrink-0 text-violet-400" />
                    )}
                    <p className="truncate text-sm text-zinc-100">
                      {truncatePrompt(variant.prompt)}
                    </p>
                  </div>
                  <div className="mt-1 flex items-center gap-2 text-xs text-zinc-500">
                    <Clock className="h-3 w-3" />
                    <span>{timeAgo}</span>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={(e) => handleDelete(variant.name, e)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-zinc-500 hover:text-red-400" />
                </Button>
              </div>

              <div className="mt-2 flex items-center gap-1.5">
                <Code className="h-3 w-3 text-zinc-600" />
                <span className="font-mono text-xs text-zinc-600">
                  {variant.name}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </ScrollArea>
  );
}

function truncatePrompt(prompt: string, maxLength = 50): string {
  if (prompt.length <= maxLength) return prompt;
  return prompt.slice(0, maxLength) + '...';
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - new Date(date).getTime();
  const diffMins = Math.floor(diffMs / 60000);

  if (diffMins < 1) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;

  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}小时前`;

  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}天前`;
}


