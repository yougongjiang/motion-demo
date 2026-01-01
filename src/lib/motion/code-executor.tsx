'use client';

import React, { Component, useContext, useEffect, useRef } from 'react';
import { LiveProvider, LivePreview, LiveError, LiveContext } from 'react-live';
import {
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
} from 'remotion';
import {
  getVariantCode,
  extractComponentName,
  triggerErrorCallback,
  type MotionItemProps,
} from './dynamic-registry';

// Scope: all available globals for AI-generated code
const createScope = (item: MotionItemProps['item']) => ({
  // React
  React,
  useState: React.useState,
  useEffect: React.useEffect,
  useMemo: React.useMemo,
  useCallback: React.useCallback,

  // Remotion Hooks
  useCurrentFrame,
  useVideoConfig,

  // Remotion Animation
  spring,
  interpolate,
  interpolateColors,
  Easing,

  // Remotion Components
  AbsoluteFill,
  Sequence,
  Img,
  Audio,
  Video,

  // Dynamic data (critical!)
  item,

  // Math utilities
  Math,
});

interface CompileErrorWatcherProps {
  variantName: string;
  code: string;
}

/**
 * Watches for compile errors from React Live
 */
function CompileErrorWatcher({ variantName, code }: CompileErrorWatcherProps) {
  const { error } = useContext(LiveContext);
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (error && !hasTriggeredRef.current) {
      hasTriggeredRef.current = true;
      triggerErrorCallback(variantName, new Error(error), code);
    }
  }, [error, variantName, code]);

  return null;
}

interface AICodeErrorBoundaryProps {
  variantName: string;
  code: string;
  children: React.ReactNode;
}

interface AICodeErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error boundary to catch runtime errors in AI-generated code
 */
class AICodeErrorBoundary extends Component<AICodeErrorBoundaryProps, AICodeErrorBoundaryState> {
  constructor(props: AICodeErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): AICodeErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error) {
    triggerErrorCallback(this.props.variantName, error, this.props.code);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(239, 68, 68, 0.1)',
            color: '#ef4444',
            fontSize: 14,
            padding: 20,
            textAlign: 'center',
          }}
        >
          <div>
            <p style={{ fontWeight: 'bold', marginBottom: 8 }}>Runtime Error</p>
            <p style={{ fontSize: 12, opacity: 0.8 }}>
              {this.state.error?.message || 'Unknown error'}
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

interface DynamicComponentRendererProps {
  variantName: string;
  item: MotionItemProps['item'];
}

/**
 * Renders a dynamically registered component using React Live
 */
export function DynamicComponentRenderer({
  variantName,
  item,
}: DynamicComponentRendererProps) {
  const code = getVariantCode(variantName);

  if (!code) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#27272a',
          color: '#71717a',
          fontSize: 14,
        }}
      >
        Component not found: {variantName}
      </div>
    );
  }

  const componentName = extractComponentName(code);
  if (!componentName) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#27272a',
          color: '#f59e0b',
          fontSize: 14,
        }}
      >
        Could not find component name in code
      </div>
    );
  }

  // Build the code with render call
  const codeWithRender = `
${code}

render(<${componentName} item={item} />);
`;

  const scope = createScope(item);

  return (
    <LiveProvider code={codeWithRender} scope={scope} noInline>
      <CompileErrorWatcher variantName={variantName} code={code} />
      <AICodeErrorBoundary variantName={variantName} code={code}>
        <LivePreview />
      </AICodeErrorBoundary>
      <LiveError
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'rgba(239, 68, 68, 0.9)',
          color: 'white',
          padding: 8,
          fontSize: 12,
          fontFamily: 'monospace',
        }}
      />
    </LiveProvider>
  );
}

/**
 * Wrapper for Remotion composition
 */
export function MotionGraphRenderer({
  variantName,
  width,
  height,
  duration,
  fps,
}: {
  variantName: string;
  width: number;
  height: number;
  duration: number;
  fps: number;
}) {
  const item: MotionItemProps['item'] = {
    width,
    height,
    duration,
    fps,
  };

  return (
    <div style={{ width, height, position: 'relative', overflow: 'hidden' }}>
      <DynamicComponentRenderer variantName={variantName} item={item} />
    </div>
  );
}


