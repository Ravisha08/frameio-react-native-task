export interface Point {
  x: number;
  y: number;
}

export interface DrawingPath {
  points: Point[];
  color: string;
  strokeWidth: number;
}

export interface Comment {
  id: string;
  text: string;
  timestamp: number; // in seconds
  author: string;
  createdAt: Date;
  replies?: Comment[];
  isAnchored?: boolean;
  position?: Point; // For anchored comments
  isNew?: boolean; // For timestamp display
}

export interface VideoState {
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isFullscreen: boolean;
}
