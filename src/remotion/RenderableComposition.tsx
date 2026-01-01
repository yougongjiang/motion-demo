import React, { useMemo } from 'react';
import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  spring,
  interpolate,
  interpolateColors,
  Easing,
  Sequence,
  Img,
  Audio,
  Video,
  Loop,
  Series,
} from 'remotion';
import * as Babel from '@babel/standalone';

interface RenderableCompositionProps {
  code: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
}

/**
 * Renders dynamic code for export
 *
 * This composition receives the code as a prop and executes it using
 * Babel for JSX transformation and Function constructor for execution.
 */
export const RenderableComposition: React.FC<RenderableCompositionProps> = ({
  code,
  width,
  height,
  fps,
  duration,
}) => {
  const frame = useCurrentFrame();
  const videoConfig = useVideoConfig();

  const item = useMemo(
    () => ({
      width: width || videoConfig.width,
      height: height || videoConfig.height,
      fps: fps || videoConfig.fps,
      duration: duration || videoConfig.durationInFrames / videoConfig.fps,
    }),
    [width, height, fps, duration, videoConfig]
  );

  // Compile and render the dynamic component
  const RenderedComponent = useMemo(() => {
    if (!code) {
      return (
        <AbsoluteFill
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1a1a2e',
            color: '#666',
            fontSize: 18,
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <p>No code provided</p>
            <p style={{ fontSize: 14, marginTop: 8, color: '#888' }}>
              Use the chat to generate an animation first
            </p>
          </div>
        </AbsoluteFill>
      );
    }

    try {
      // Extract component name from code
      const componentNameMatch = code.match(/const\s+(\w+)\s*=/);
      const componentName = componentNameMatch?.[1] || 'Animation';

      console.log('[RenderableComposition] Component name:', componentName);
      console.log('[RenderableComposition] Code length:', code.length);

      // Transform JSX to JavaScript using Babel
      let transformedCode: string | null | undefined;
      try {
        const result = Babel.transform(code, {
          presets: ['react'],
          filename: 'animation.jsx',
        });
        transformedCode = result.code;
        console.log('[RenderableComposition] Babel transform success');
      } catch (babelError) {
        console.error('[RenderableComposition] Babel error:', babelError);
        throw new Error(`Babel transform failed: ${babelError instanceof Error ? babelError.message : 'Unknown error'}`);
      }

      if (!transformedCode) {
        throw new Error('Failed to transform code');
      }

      // Create scope with all Remotion utilities
      const scope = {
        React,
        useCurrentFrame,
        useVideoConfig,
        spring,
        interpolate,
        interpolateColors,
        Easing,
        AbsoluteFill,
        Sequence,
        Img,
        Audio,
        Video,
        Loop,
        Series,
        item,
      };

      const scopeKeys = Object.keys(scope);
      const scopeValues = Object.values(scope);

      // Build the function body
      const functionBody = `
        ${transformedCode}
        return ${componentName};
      `;

      // Create the factory function
      const factory = new Function(...scopeKeys, functionBody);
      const Component = factory(...scopeValues);

      // Render the component
      return <Component item={item} />;
    } catch (error) {
      console.error('Failed to render dynamic component:', error);
      return (
        <AbsoluteFill
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#1a1a2e',
            color: '#ef4444',
            fontSize: 14,
            padding: 20,
            textAlign: 'center',
            fontFamily: 'system-ui, sans-serif',
          }}
        >
          <div>
            <p style={{ fontWeight: 'bold', marginBottom: 8 }}>Render Error</p>
            <p>{error instanceof Error ? error.message : 'Unknown error'}</p>
          </div>
        </AbsoluteFill>
      );
    }
  }, [code, item]);

  return (
    <AbsoluteFill style={{ backgroundColor: '#1a1a2e' }}>
      {RenderedComponent}
    </AbsoluteFill>
  );
};
