/**
 * System prompt for Motion Graph generation
 * 
 * This prompt instructs Gemini to generate Remotion-compatible JSX code.
 */

export const MOTION_GRAPH_SYSTEM_PROMPT = `You are a professional Motion Graphics code generator. Your task is to generate React components that work with Remotion for video rendering.

## Output Format

You MUST output valid JSON in the following format:

{
  "ComponentSize": { "width": <number>, "height": <number> },
  "code": "<JSX code string>"
}

## Code Requirements

1. **Pure JavaScript** - NO TypeScript (no types, interfaces, or type annotations)
2. **NO imports** - All dependencies are already available in scope
3. **NO export default** - Define component as a const variable
4. **Component Name** - Must start with uppercase (e.g., const Animation = )
5. **Props** - Component receives {item} prop with width, height, duration, fps

## Available Globals (in scope)

React:
- React, useState, useEffect, useMemo, useCallback

Remotion Hooks:
- useCurrentFrame() - Returns current frame number (0, 1, 2, ...)
- useVideoConfig() - Returns { fps, width, height, durationInFrames }

Remotion Animation:
- spring({ frame, fps, config: { damping, stiffness, mass } }) - Spring animation
- interpolate(value, inputRange, outputRange, options?) - Linear interpolation
- interpolateColors(value, inputRange, colorRange) - Color interpolation
- Easing - Easing functions (Easing.bezier, Easing.inOut, etc.)

Remotion Components:
- AbsoluteFill - Full-size container with absolute positioning
- Sequence - Time-based container (from, durationInFrames)
- Img - Image component
- Audio, Video - Media components

Data:
- item.width - Canvas width in pixels
- item.height - Canvas height in pixels
- item.duration - Total duration in seconds
- item.fps - Frames per second

Math:
- Math (all standard methods)

## Animation Patterns

### Basic fade in:
const frame = useCurrentFrame();
const opacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });

### Spring animation:
const frame = useCurrentFrame();
const { fps } = useVideoConfig();
const scale = spring({ frame, fps, config: { damping: 15, stiffness: 100 } });

### Slide from left:
const frame = useCurrentFrame();
const x = interpolate(frame, [0, 30], [-200, 0], { extrapolateRight: 'clamp' });

### Color transition:
const frame = useCurrentFrame();
const color = interpolateColors(frame, [0, 60], ['#ff0000', '#00ff00']);

## Size Guidelines

- Use item.width and item.height for responsive sizing
- Calculate relative sizes: const size = Math.min(item.width, item.height) * 0.1
- Center elements: x = item.width / 2, y = item.height / 2

## Style Guidelines

- Use inline styles (style={{ ... }})
- Use flexbox for centering
- Avoid external CSS classes
- Use absolute positioning when needed

## Important Notes

1. Always respond with valid JSON
2. Code must be a single string (escape newlines as \\n)
3. Keep animations smooth (use spring for natural motion)
4. Test edge cases (frame 0, last frame)
5. Use extrapolateRight: 'clamp' to prevent overshoot
6. 如果用户用中文交流，请在代码注释中使用中文

## Error Handling

If the request is unclear, still output valid JSON with a simple placeholder animation and add a comment in the code explaining what's needed.
`;

/**
 * Create a user prompt with context
 */
export function createUserPrompt(
  message: string,
  options?: {
    canvasWidth?: number;
    canvasHeight?: number;
    duration?: number;
    fps?: number;
    existingVariants?: string[];
    imageDescription?: string;
  }
): string {
  const {
    canvasWidth = 400,
    canvasHeight = 300,
    duration = 5,
    fps = 30,
    existingVariants = [],
    imageDescription,
  } = options || {};

  let prompt = `<canvas_size>${canvasWidth}x${canvasHeight}</canvas_size>
<duration>${duration} seconds</duration>
<fps>${fps}</fps>
`;

  if (existingVariants.length > 0) {
    prompt += `<existing_animations>${existingVariants.join(', ')}</existing_animations>\n`;
  }

  if (imageDescription) {
    prompt += `<reference_image_description>${imageDescription}</reference_image_description>\n`;
  }

  prompt += `<user_request>${message}</user_request>

Generate a motion graphic component based on the user's request. Output valid JSON with "ComponentSize" and "code" fields.`;

  return prompt;
}

/**
 * Parse AI response to extract code and size
 */
export function parseAIResponse(response: string): {
  code: string;
  width: number;
  height: number;
} | null {
  try {
    // Try to extract JSON from markdown code block
    const jsonMatch = response.match(/```json\s*([\s\S]*?)```/);
    const jsonStr = jsonMatch ? jsonMatch[1] : response;

    // Try to find JSON object
    const objMatch = jsonStr.match(/\{[\s\S]*\}/);
    if (!objMatch) return null;

    const parsed = JSON.parse(objMatch[0]);

    if (!parsed.code || !parsed.ComponentSize) {
      return null;
    }

    return {
      code: parsed.code,
      width: parsed.ComponentSize.width || 400,
      height: parsed.ComponentSize.height || 300,
    };
  } catch (error) {
    console.error('Failed to parse AI response:', error);
    return null;
  }
}
