'use client';

import { MotionPreview } from './motion-preview';

export function EditorPanel() {
  return (
    <div className="flex h-full flex-col bg-zinc-950">
      {/* Motion Preview */}
      <div className="flex-1 overflow-hidden">
        <MotionPreview />
      </div>
    </div>
  );
}
