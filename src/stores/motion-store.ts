import { create } from 'zustand';
import { generateVariantName, registerVariant } from '@/lib/motion';

interface MotionState {
  // Current active variant
  currentVariantName: string | null;
  
  // Canvas settings
  canvasWidth: number;
  canvasHeight: number;
  duration: number;
  fps: number;
  
  // Generation history
  variants: Array<{
    name: string;
    code: string;
    createdAt: Date;
    prompt: string;
  }>;
  
  // Loading state
  isGenerating: boolean;
  
  // Actions
  setCurrentVariant: (name: string | null) => void;
  addVariant: (code: string, prompt: string) => string;
  setCanvasSize: (width: number, height: number) => void;
  setDuration: (duration: number) => void;
  setFps: (fps: number) => void;
  setIsGenerating: (isGenerating: boolean) => void;
  deleteVariant: (name: string) => void;
}

export const useMotionStore = create<MotionState>((set, get) => ({
  currentVariantName: null,
  canvasWidth: 400,
  canvasHeight: 300,
  duration: 5,
  fps: 30,
  variants: [],
  isGenerating: false,
  
  setCurrentVariant: (name) => set({ currentVariantName: name }),
  
  addVariant: (code, prompt) => {
    const name = generateVariantName();
    
    // Register with the dynamic registry
    registerVariant(name, code);
    
    // Add to local history
    set((state) => ({
      variants: [
        ...state.variants,
        {
          name,
          code,
          createdAt: new Date(),
          prompt,
        },
      ],
      currentVariantName: name,
    }));
    
    return name;
  },
  
  setCanvasSize: (width, height) => set({ canvasWidth: width, canvasHeight: height }),
  
  setDuration: (duration) => set({ duration }),
  
  setFps: (fps) => set({ fps }),
  
  setIsGenerating: (isGenerating) => set({ isGenerating }),
  
  deleteVariant: (name) => {
    set((state) => ({
      variants: state.variants.filter((v) => v.name !== name),
      currentVariantName: state.currentVariantName === name ? null : state.currentVariantName,
    }));
  },
}));


