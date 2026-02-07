
/**
 * Enum representing different camera angles for the virtual try-on.
 */
export enum ViewType {
  FRONT = 'front',
  SIDE = 'side',
  BACK = 'back',
}

/**
 * Main application state interface.
 */
export interface AppState {
  modelImage: string | null;
  clothingImage: string | null;
  isProcessing: boolean;
  results: {
    [key in ViewType]: string | null;
  };
  error: string | null;
}
