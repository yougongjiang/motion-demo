// Motion Project Types

export interface MotionProject {
  id: string;
  name: string;
  canvas: CanvasConfig;
  layers: Layer[];
  createdAt: number;
  updatedAt: number;
}

export interface CanvasConfig {
  width: number;
  height: number;
  backgroundColor: string;
  duration: number; // seconds
  fps: number;
}

export interface Layer {
  id: string;
  name: string;
  type: LayerType;
  visible: boolean;
  locked: boolean;
  zIndex: number;
  content: LayerContent;
  transform: Transform;
  animations: Animation[];
}

export type LayerType = 'text' | 'shape' | 'image';

export type LayerContent = TextContent | ShapeContent | ImageContent;

export interface TextContent {
  type: 'text';
  text: string;
  fontSize: number;
  fontFamily: string;
  fontWeight: number;
  color: string;
  textAlign: 'left' | 'center' | 'right';
}

export interface ShapeContent {
  type: 'shape';
  shape: 'rectangle' | 'circle' | 'triangle';
  fill: string;
  stroke: string;
  strokeWidth: number;
  borderRadius?: number;
}

export interface ImageContent {
  type: 'image';
  src: string;
  alt: string;
  objectFit: 'cover' | 'contain' | 'fill';
}

export interface Transform {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
  opacity: number;
  anchorX: number;
  anchorY: number;
}

export interface Animation {
  id: string;
  property: AnimatableProperty;
  startTime: number;
  duration: number;
  startValue: number;
  endValue: number;
  easing: EasingType;
}

export type AnimatableProperty = 'x' | 'y' | 'rotation' | 'scaleX' | 'scaleY' | 'opacity';

export type EasingType =
  | 'none'
  | 'power1.out'
  | 'power2.out'
  | 'power3.out'
  | 'power4.out'
  | 'power1.in'
  | 'power2.in'
  | 'power3.in'
  | 'power1.inOut'
  | 'power2.inOut'
  | 'elastic.out'
  | 'bounce.out'
  | 'back.out';

// Default values
export const DEFAULT_CANVAS: CanvasConfig = {
  width: 400,
  height: 300,
  backgroundColor: '#1a1a2e',
  duration: 5,
  fps: 60,
};

export const DEFAULT_TRANSFORM: Transform = {
  x: 0,
  y: 0,
  width: 100,
  height: 100,
  rotation: 0,
  scaleX: 1,
  scaleY: 1,
  opacity: 1,
  anchorX: 0.5,
  anchorY: 0.5,
};

export const createDefaultTextContent = (): TextContent => ({
  type: 'text',
  text: 'Text',
  fontSize: 32,
  fontFamily: 'Inter',
  fontWeight: 400,
  color: '#ffffff',
  textAlign: 'center',
});

export const createDefaultShapeContent = (): ShapeContent => ({
  type: 'shape',
  shape: 'rectangle',
  fill: '#3b82f6',
  stroke: 'transparent',
  strokeWidth: 0,
  borderRadius: 8,
});

export const createDefaultImageContent = (): ImageContent => ({
  type: 'image',
  src: '',
  alt: 'Image',
  objectFit: 'cover',
});

