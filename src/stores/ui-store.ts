import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

type PanelTab = 'layers' | 'properties';

interface UIState {
  leftPanelWidth: number;
  rightPanelTab: PanelTab;
  showTimeline: boolean;
  timelineHeight: number;
  zoom: number;
}

interface UIActions {
  setLeftPanelWidth: (width: number) => void;
  setRightPanelTab: (tab: PanelTab) => void;
  toggleTimeline: () => void;
  setTimelineHeight: (height: number) => void;
  setZoom: (zoom: number) => void;
}

export const useUIStore = create<UIState & UIActions>()(
  immer((set) => ({
    leftPanelWidth: 380,
    rightPanelTab: 'layers',
    showTimeline: true,
    timelineHeight: 200,
    zoom: 1,

    setLeftPanelWidth: (width) => {
      set((state) => {
        state.leftPanelWidth = Math.max(300, Math.min(600, width));
      });
    },

    setRightPanelTab: (tab) => {
      set((state) => {
        state.rightPanelTab = tab;
      });
    },

    toggleTimeline: () => {
      set((state) => {
        state.showTimeline = !state.showTimeline;
      });
    },

    setTimelineHeight: (height) => {
      set((state) => {
        state.timelineHeight = Math.max(100, Math.min(400, height));
      });
    },

    setZoom: (zoom) => {
      set((state) => {
        state.zoom = Math.max(0.1, Math.min(2, zoom));
      });
    },
  }))
);


