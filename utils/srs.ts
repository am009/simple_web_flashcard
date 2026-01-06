import { CardProgress, SRSPhase } from '../types';

// Initial steps in minutes: 3m, 30m, 12h(720m), 1d(1440m), 2d(2880m), 4d(5760m)
const INITIAL_STEPS_MINUTES = [3, 30, 720, 1440, 2880, 5760];
const LONG_TERM_THRESHOLD_DAYS = 9;
const LONG_TERM_GROWTH_FACTOR = 1.2;

/**
 * Creates a default progress object for a new card
 */
export const createInitialProgress = (): CardProgress => {
  return {
    stepIndex: 0,
    lastReviewed: null,
    nextReview: Date.now(), // Due immediately
    intervalMinutes: 0,
    phase: SRSPhase.INITIAL,
  };
};

/**
 * Calculates the new progress after a review
 */
export const calculateNextReview = (
  currentProgress: CardProgress,
  isRemembered: boolean
): CardProgress => {
  const now = Date.now();
  let nextProgress = { ...currentProgress };
  nextProgress.lastReviewed = now;

  if (isRemembered) {
    if (nextProgress.phase === SRSPhase.INITIAL) {
      // Logic for Initial Phase
      if (nextProgress.stepIndex < INITIAL_STEPS_MINUTES.length - 1) {
        // Move to next step in initial phase
        nextProgress.stepIndex++;
        nextProgress.intervalMinutes = INITIAL_STEPS_MINUTES[nextProgress.stepIndex];
      } else {
        // Graduate to Long Term Phase
        // If we have a stored target interval (from a previous failure), use it.
        // Otherwise, use the standard logic (last step * 1.2)
        nextProgress.phase = SRSPhase.LONG_TERM;
        nextProgress.stepIndex++; // Increment to keep track of total steps loosely
        
        if (nextProgress.targetLongTermIntervalMinutes) {
            nextProgress.intervalMinutes = nextProgress.targetLongTermIntervalMinutes;
            nextProgress.targetLongTermIntervalMinutes = undefined; // Clear it
        } else {
            // Standard graduation: 4 days * 1.2 = 4.8 days
            nextProgress.intervalMinutes = INITIAL_STEPS_MINUTES[INITIAL_STEPS_MINUTES.length - 1] * LONG_TERM_GROWTH_FACTOR;
        }
      }
    } else {
      // Logic for Long Term Phase
      // Increase interval by 20%
      nextProgress.intervalMinutes = nextProgress.intervalMinutes * LONG_TERM_GROWTH_FACTOR;
    }
  } else {
    // Forgot the card
    const nineDaysInMinutes = 9 * 24 * 60;

    if (nextProgress.phase === SRSPhase.LONG_TERM && nextProgress.intervalMinutes > nineDaysInMinutes) {
       // Special rule: if interval > 9 days, cut in half and store for later re-entry
       nextProgress.targetLongTermIntervalMinutes = nextProgress.intervalMinutes / 2;
    } else {
       // Regular failure or failure on short long-term interval
       nextProgress.targetLongTermIntervalMinutes = undefined;
    }

    // Reset to beginning of Initial Phase
    nextProgress.phase = SRSPhase.INITIAL;
    nextProgress.stepIndex = 0;
    nextProgress.intervalMinutes = INITIAL_STEPS_MINUTES[0];
  }

  // Calculate next review timestamp
  nextProgress.nextReview = now + (nextProgress.intervalMinutes * 60 * 1000);
  
  return nextProgress;
};

/**
 * Checks if a card is due for review
 */
export const isCardDue = (card: { progress: CardProgress }): boolean => {
  return Date.now() >= card.progress.nextReview;
};
