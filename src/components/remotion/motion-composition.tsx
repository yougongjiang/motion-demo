'use client';

import { AbsoluteFill, useVideoConfig } from 'remotion';
import { DynamicComponentRenderer } from '@/lib/motion';

interface MotionCompositionProps {
  variantName: string;
}

/**
 * Remotion Composition that renders a dynamic motion graphic
 */
export const MotionComposition: React.FC<MotionCompositionProps> = ({
  variantName,
}) => {
  const { fps, width, height, durationInFrames } = useVideoConfig();

  const item = {
    width,
    height,
    duration: durationInFrames / fps,
    fps,
  };

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#1a1a2e',
      }}
    >
      <DynamicComponentRenderer variantName={variantName} item={item} />
    </AbsoluteFill>
  );
};


