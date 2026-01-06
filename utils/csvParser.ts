import { Flashcard } from '../types';
import { createInitialProgress } from './srs';

export const parseCSV = (content: string): Flashcard[] => {
  const lines = content.split(/\r?\n/);
  const cards: Flashcard[] = [];

  lines.forEach((line) => {
    if (!line.trim()) return;
    
    // Simple CSV split by comma. 
    // Ideally, a full parser handles quotes, but for this "simple" app, 
    // we assume a reasonable format or handle basic split.
    // To allow commas in HTML, we might need a smarter regex if the file isn't strictly simple.
    // Let's assume standard "Front,Back" format.
    // If the line contains a comma, we split on the *first* comma.
    
    const firstCommaIndex = line.indexOf(',');
    if (firstCommaIndex === -1) return;

    const front = line.substring(0, firstCommaIndex).trim();
    const back = line.substring(firstCommaIndex + 1).trim();

    // Remove wrapping quotes if they exist (basic CSV sanitization)
    const cleanFront = front.replace(/^"|"$/g, '').replace(/""/g, '"');
    const cleanBack = back.replace(/^"|"$/g, '').replace(/""/g, '"');

    if (cleanFront && cleanBack) {
      cards.push({
        id: Math.random().toString(36).substring(2, 9),
        front: cleanFront,
        back: cleanBack,
        progress: createInitialProgress(),
      });
    }
  });

  return cards;
};
