import { Deck } from '../types';

const STORAGE_PREFIX = 'wf_deck_';

export const saveDeck = (deck: Deck) => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${deck.name}`, JSON.stringify(deck));
  } catch (e) {
    console.error("Failed to save deck", e);
    alert("Storage full or error saving deck.");
  }
};

export const getDeck = (name: string): Deck | null => {
  const data = localStorage.getItem(`${STORAGE_PREFIX}${name}`);
  if (!data) return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

export const getAllDecks = (): Deck[] => {
  const decks: Deck[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_PREFIX)) {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          decks.push(JSON.parse(data));
        } catch (e) {
          console.error("Error parsing deck", key);
        }
      }
    }
  }
  return decks.sort((a, b) => b.lastModified - a.lastModified);
};

export const deleteDeck = (name: string) => {
    localStorage.removeItem(`${STORAGE_PREFIX}${name}`);
}
