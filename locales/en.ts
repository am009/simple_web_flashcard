import { Translations } from './zh';

export const en: Translations = {
  app: {
    title: 'White Flashcards',
    uploadTitle: 'Upload Deck',
    uploadDescription: 'Drag and drop a CSV file here, or click to select',
    uploadHint: 'CSV format: Front,Back',
    library: 'My Deck Library',
    noDecks: 'No decks yet. Upload a CSV file to get started!',
  },
  deck: {
    cards: 'cards',
    dueCards: 'due',
    allCaughtUp: 'All caught up!',
    lastStudied: 'Last studied',
    never: 'Never',
    delete: 'Delete',
    study: 'Study',
    confirmDelete: 'Are you sure you want to delete this deck?',
  },
  study: {
    cardProgress: 'Card {current} / {total}',
    showAnswer: 'Show Answer',
    forgot: 'Forgot',
    remember: 'Remember',
    sessionComplete: 'Session Complete!',
    reviewedCards: 'Reviewed {count} cards',
    backToLibrary: 'Back to Library',
    exit: 'Exit',
    tapToSeeAnswer: 'Tap card to see answer',
  },
  common: {
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
  },
};
