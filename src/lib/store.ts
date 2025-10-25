"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface ImageResizerState {
  width: number;
  height: number;
  quality: number;
  keepAspectRatio: boolean;
  setDimensions: (width: number, height: number) => void;
  setQuality: (quality: number) => void;
  setKeepAspectRatio: (keep: boolean) => void;
}

export interface PanResizerState {
    quality: number;
    setQuality: (quality: number) => void;
}

export interface PdfToImageState {
  quality: number;
  setQuality: (quality: number) => void;
}

interface UserPreferencesState {
  lastUsedTool: string | null;
  setLastUsedTool: (tool: string) => void;
  imageResizer: ImageResizerState;
  panResizer: PanResizerState;
  pdfToImage: PdfToImageState;
}

export const useUserPreferences = create<UserPreferencesState>()(
  persist(
    (set, get) => ({
      lastUsedTool: null,
      setLastUsedTool: (tool) => set({ lastUsedTool: tool }),
      imageResizer: {
        width: 1920,
        height: 1080,
        quality: 80,
        keepAspectRatio: true,
        setDimensions: (width, height) =>
          set((state) => ({
            imageResizer: { ...state.imageResizer, width, height },
          })),
        setQuality: (quality) =>
          set((state) => ({
            imageResizer: { ...state.imageResizer, quality },
          })),
        setKeepAspectRatio: (keep) =>
          set((state) => ({
            imageResizer: { ...state.imageResizer, keepAspectRatio: keep },
          })),
      },
      panResizer: {
        quality: 90,
        setQuality: (quality) => set(state => ({ panResizer: { ...state.panResizer, quality }})),
      },
      pdfToImage: {
        quality: 95,
        setQuality: (quality) => set(state => ({ pdfToImage: { ...state.pdfToImage, quality }})),
      }
    }),
    {
      name: "filemaster-ai-preferences",
      storage: createJSONStorage(() => localStorage),
    }
  )
);
