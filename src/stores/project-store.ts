import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { nanoid } from 'nanoid';
import type {
  MotionProject,
  Layer,
  LayerType,
  Transform,
  Animation,
  LayerContent,
  CanvasConfig,
} from '@/types/project';
import {
  DEFAULT_CANVAS,
  DEFAULT_TRANSFORM,
  createDefaultTextContent,
  createDefaultShapeContent,
} from '@/types/project';

interface ProjectState {
  project: MotionProject;
  selectedLayerId: string | null;
  currentTime: number;
  isPlaying: boolean;
}

interface ProjectActions {
  // Project actions
  initProject: () => void;
  updateCanvas: (updates: Partial<CanvasConfig>) => void;

  // Layer actions
  addLayer: (type: LayerType, options?: Partial<Layer>) => string;
  updateLayer: (id: string, updates: Partial<Layer>) => void;
  deleteLayer: (id: string) => void;
  duplicateLayer: (id: string) => void;
  reorderLayers: (fromIndex: number, toIndex: number) => void;
  selectLayer: (id: string | null) => void;

  // Transform actions
  updateTransform: (layerId: string, updates: Partial<Transform>) => void;

  // Content actions
  updateContent: (layerId: string, updates: Partial<LayerContent>) => void;

  // Animation actions
  addAnimation: (layerId: string, animation: Omit<Animation, 'id'>) => string;
  updateAnimation: (layerId: string, animationId: string, updates: Partial<Animation>) => void;
  deleteAnimation: (layerId: string, animationId: string) => void;

  // Playback actions
  setCurrentTime: (time: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  play: () => void;
  pause: () => void;
  stop: () => void;

  // Utility
  getSelectedLayer: () => Layer | null;
}

const createInitialProject = (): MotionProject => ({
  id: nanoid(),
  name: 'Untitled Project',
  canvas: { ...DEFAULT_CANVAS },
  layers: [],
  createdAt: Date.now(),
  updatedAt: Date.now(),
});

export const useProjectStore = create<ProjectState & ProjectActions>()(
  immer((set, get) => ({
    project: createInitialProject(),
    selectedLayerId: null,
    currentTime: 0,
    isPlaying: false,

    initProject: () => {
      set((state) => {
        state.project = createInitialProject();
        state.selectedLayerId = null;
        state.currentTime = 0;
        state.isPlaying = false;
      });
    },

    updateCanvas: (updates) => {
      set((state) => {
        Object.assign(state.project.canvas, updates);
        state.project.updatedAt = Date.now();
      });
    },

    addLayer: (type, options) => {
      const id = nanoid();
      const defaultContent =
        type === 'text' ? createDefaultTextContent() : createDefaultShapeContent();

      const newLayer: Layer = {
        id,
        name: `${type.charAt(0).toUpperCase() + type.slice(1)} ${get().project.layers.length + 1}`,
        type,
        visible: true,
        locked: false,
        zIndex: get().project.layers.length,
        content: defaultContent,
        transform: {
          ...DEFAULT_TRANSFORM,
          x: get().project.canvas.width / 2 - 50,
          y: get().project.canvas.height / 2 - 50,
        },
        animations: [],
        ...options,
      };

      set((state) => {
        state.project.layers.push(newLayer);
        state.project.updatedAt = Date.now();
        state.selectedLayerId = id;
      });

      return id;
    },

    updateLayer: (id, updates) => {
      set((state) => {
        const layer = state.project.layers.find((l) => l.id === id);
        if (layer) {
          Object.assign(layer, updates);
          state.project.updatedAt = Date.now();
        }
      });
    },

    deleteLayer: (id) => {
      set((state) => {
        const index = state.project.layers.findIndex((l) => l.id === id);
        if (index !== -1) {
          state.project.layers.splice(index, 1);
          state.project.updatedAt = Date.now();
          if (state.selectedLayerId === id) {
            state.selectedLayerId = null;
          }
        }
      });
    },

    duplicateLayer: (id) => {
      const layer = get().project.layers.find((l) => l.id === id);
      if (layer) {
        const newId = nanoid();
        const duplicated: Layer = {
          ...JSON.parse(JSON.stringify(layer)),
          id: newId,
          name: `${layer.name} Copy`,
          zIndex: get().project.layers.length,
        };

        set((state) => {
          state.project.layers.push(duplicated);
          state.project.updatedAt = Date.now();
          state.selectedLayerId = newId;
        });
      }
    },

    reorderLayers: (fromIndex, toIndex) => {
      set((state) => {
        const [removed] = state.project.layers.splice(fromIndex, 1);
        state.project.layers.splice(toIndex, 0, removed);
        // Update zIndex for all layers
        state.project.layers.forEach((layer, index) => {
          layer.zIndex = index;
        });
        state.project.updatedAt = Date.now();
      });
    },

    selectLayer: (id) => {
      set((state) => {
        state.selectedLayerId = id;
      });
    },

    updateTransform: (layerId, updates) => {
      set((state) => {
        const layer = state.project.layers.find((l) => l.id === layerId);
        if (layer) {
          Object.assign(layer.transform, updates);
          state.project.updatedAt = Date.now();
        }
      });
    },

    updateContent: (layerId, updates) => {
      set((state) => {
        const layer = state.project.layers.find((l) => l.id === layerId);
        if (layer) {
          Object.assign(layer.content, updates);
          state.project.updatedAt = Date.now();
        }
      });
    },

    addAnimation: (layerId, animation) => {
      const id = nanoid();
      set((state) => {
        const layer = state.project.layers.find((l) => l.id === layerId);
        if (layer) {
          layer.animations.push({ ...animation, id });
          state.project.updatedAt = Date.now();
        }
      });
      return id;
    },

    updateAnimation: (layerId, animationId, updates) => {
      set((state) => {
        const layer = state.project.layers.find((l) => l.id === layerId);
        if (layer) {
          const animation = layer.animations.find((a) => a.id === animationId);
          if (animation) {
            Object.assign(animation, updates);
            state.project.updatedAt = Date.now();
          }
        }
      });
    },

    deleteAnimation: (layerId, animationId) => {
      set((state) => {
        const layer = state.project.layers.find((l) => l.id === layerId);
        if (layer) {
          const index = layer.animations.findIndex((a) => a.id === animationId);
          if (index !== -1) {
            layer.animations.splice(index, 1);
            state.project.updatedAt = Date.now();
          }
        }
      });
    },

    setCurrentTime: (time) => {
      set((state) => {
        state.currentTime = Math.max(0, Math.min(time, state.project.canvas.duration));
      });
    },

    setIsPlaying: (isPlaying) => {
      set((state) => {
        state.isPlaying = isPlaying;
      });
    },

    play: () => {
      set((state) => {
        state.isPlaying = true;
      });
    },

    pause: () => {
      set((state) => {
        state.isPlaying = false;
      });
    },

    stop: () => {
      set((state) => {
        state.isPlaying = false;
        state.currentTime = 0;
      });
    },

    getSelectedLayer: () => {
      const state = get();
      return state.project.layers.find((l) => l.id === state.selectedLayerId) || null;
    },
  }))
);


