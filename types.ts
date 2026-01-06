export enum SRSPhase {
  INITIAL = 'INITIAL',
  LONG_TERM = 'LONG_TERM',
}

export interface CardProgress {
  stepIndex: number; // 0-5 for initial phase
  lastReviewed: number | null; // Timestamp
  nextReview: number; // Timestamp
  intervalMinutes: number; // Current interval in minutes
  phase: SRSPhase;
  // If >9 days failure occurred, store the halved interval here to use when re-entering long term
  targetLongTermIntervalMinutes?: number; 
}

export interface Flashcard {
  id: string;
  front: string; // HTML allowed
  back: string; // HTML allowed
  progress: CardProgress;
}

export interface Deck {
  name: string; // Filename acts as ID
  cards: Flashcard[];
  lastModified: number;
}
