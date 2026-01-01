import React from 'react';
import { Composition } from 'remotion';
import { RenderableComposition } from './RenderableComposition';

// Demo animation code - shown in Remotion Studio by default
// When rendering via CLI, the actual code is passed via inputProps
const DEMO_CODE = `const DemoAnimation = ({item}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const opacity = interpolate(frame, [0, fps * 0.5], [0, 1], { extrapolateRight: 'clamp' });
  const scale = spring({ frame, fps, config: { damping: 12, stiffness: 100 } });
  const hue = interpolate(frame, [0, fps * 5], [0, 360]);
  
  return (
    <AbsoluteFill style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      backgroundColor: '#0f0f1a'
    }}>
      <div style={{
        opacity,
        transform: 'scale(' + scale + ')',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 20
      }}>
        <div style={{
          width: Math.min(item.width, item.height) * 0.3,
          height: Math.min(item.width, item.height) * 0.3,
          borderRadius: '20%',
          background: 'linear-gradient(135deg, hsl(' + hue + ', 80%, 60%), hsl(' + (hue + 60) + ', 80%, 50%))',
          boxShadow: '0 20px 60px hsla(' + hue + ', 80%, 50%, 0.4)'
        }} />
        <div style={{
          fontSize: Math.min(item.width, item.height) * 0.08,
          fontWeight: 'bold',
          color: '#fff',
          fontFamily: 'system-ui, sans-serif',
          textShadow: '0 2px 20px rgba(0,0,0,0.5)'
        }}>
          Motion Graph Demo
        </div>
        <div style={{
          fontSize: Math.min(item.width, item.height) * 0.03,
          color: '#888',
          fontFamily: 'system-ui, sans-serif',
        }}>
          Run: pnpm remotion:render
        </div>
      </div>
    </AbsoluteFill>
  );
};`;

const defaultProps = {
  code: DEMO_CODE,
  width: 400,
  height: 300,
  fps: 30,
  duration: 5,
};

/**
 * Remotion Root - Entry point for video rendering
 *
 * When using Remotion Studio:
 *   - Shows the demo animation by default
 *   - You can edit the "code" prop in the Props panel
 *
 * When using CLI (pnpm remotion:render):
 *   - Reads the latest animation from exports/
 *   - Passes the code via inputProps
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="MotionGraph"
        // @ts-expect-error - Remotion types are complex
        component={RenderableComposition}
        durationInFrames={150}
        fps={30}
        width={400}
        height={300}
        defaultProps={defaultProps}
        schema={undefined}
      />
    </>
  );
};
