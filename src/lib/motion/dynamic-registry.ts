/**
 * Dynamic Variant Registry
 * 
 * Stores AI-generated JSX code and manages component caching.
 * This is a global singleton that persists across renders.
 */

import { nanoid } from 'nanoid';

// Store: variantName → JSX code string
const dynamicVariantCode = new Map<string, string>();

// Cache: variantName → compiled component (for performance)
const componentCache = new Map<string, React.FC<MotionItemProps>>();

// Track fix attempts to prevent infinite loops
const hasAttemptedFix = new Set<string>();

// Error callback for AI auto-fix
type ErrorCallback = (variantName: string, error: Error, code: string) => void;
let globalErrorCallback: ErrorCallback | null = null;

export interface MotionItemProps {
  item: {
    width: number;
    height: number;
    duration: number;
    fps: number;
  };
}

/**
 * Generate a unique variant name
 */
export function generateVariantName(): string {
  return `motion-${nanoid(8)}`;
}

/**
 * Register a new dynamic variant
 */
export function registerVariant(variantName: string, code: string): void {
  // Basic security check (warning only)
  const dangerousPatterns = ['fetch(', 'eval(', 'window.', 'document.', 'localStorage', 'sessionStorage'];
  for (const pattern of dangerousPatterns) {
    if (code.includes(pattern)) {
      console.warn(`[DynamicRegistry] Potentially dangerous pattern detected: ${pattern}`);
    }
  }

  // Store the code
  dynamicVariantCode.set(variantName, code);
  
  // Clear cache to force recompilation
  componentCache.delete(variantName);
  
  console.log(`[DynamicRegistry] Registered variant: ${variantName}`);
}

/**
 * Get the raw code for a variant
 */
export function getVariantCode(variantName: string): string | null {
  return dynamicVariantCode.get(variantName) ?? null;
}

/**
 * Check if a variant exists
 */
export function hasVariant(variantName: string): boolean {
  return dynamicVariantCode.has(variantName);
}

/**
 * Delete a variant
 */
export function deleteVariant(variantName: string): void {
  dynamicVariantCode.delete(variantName);
  componentCache.delete(variantName);
  hasAttemptedFix.delete(variantName);
}

/**
 * Get all registered variant names
 */
export function getAllVariantNames(): string[] {
  return Array.from(dynamicVariantCode.keys());
}

/**
 * Export all variants for video rendering
 */
export function exportAllVariants(): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [name, code] of dynamicVariantCode) {
    result[name] = code;
  }
  return result;
}

/**
 * Import variants (for Lambda rendering)
 */
export function importVariants(variants: Record<string, string>): void {
  for (const [name, code] of Object.entries(variants)) {
    registerVariant(name, code);
  }
}

/**
 * Set the global error callback for AI auto-fix
 */
export function setErrorCallback(callback: ErrorCallback | null): void {
  globalErrorCallback = callback;
}

/**
 * Trigger error callback (called by code executor)
 */
export function triggerErrorCallback(variantName: string, error: Error, code: string): void {
  // Prevent infinite fix loops
  if (hasAttemptedFix.has(variantName)) {
    console.warn(`[DynamicRegistry] Already attempted fix for ${variantName}, skipping`);
    return;
  }

  hasAttemptedFix.add(variantName);

  if (globalErrorCallback) {
    globalErrorCallback(variantName, error, code);
  }
}

/**
 * Reset fix attempts (call after successful fix)
 */
export function resetFixAttempts(variantName: string): void {
  hasAttemptedFix.delete(variantName);
}

/**
 * Extract component name from code
 */
export function extractComponentName(code: string): string | null {
  // Match: const ComponentName = 
  const constMatch = code.match(/const\s+([A-Z][a-zA-Z0-9]*)\s*=/);
  if (constMatch) return constMatch[1];

  // Match: function ComponentName(
  const funcMatch = code.match(/function\s+([A-Z][a-zA-Z0-9]*)\s*\(/);
  if (funcMatch) return funcMatch[1];

  return null;
}

/**
 * Clean generated code (remove TypeScript syntax, etc.)
 */
export function cleanGeneratedCode(code: string): string {
  let cleaned = code;

  // Remove import statements
  cleaned = cleaned.replace(/^import\s+.*?[;\n]/gm, '');

  // Remove export default
  cleaned = cleaned.replace(/export\s+default\s+/g, '');

  // Remove TypeScript type annotations
  cleaned = cleaned.replace(/:\s*[A-Z][a-zA-Z0-9<>,\s|]*(?=\s*[=),{])/g, '');
  
  // Remove interface/type declarations
  cleaned = cleaned.replace(/^(interface|type)\s+[^{]*\{[^}]*\}/gm, '');

  // Remove as Type assertions
  cleaned = cleaned.replace(/\s+as\s+[A-Z][a-zA-Z0-9<>,\s]*/g, '');

  // Clean up extra newlines
  cleaned = cleaned.replace(/\n{3,}/g, '\n\n');

  return cleaned.trim();
}


