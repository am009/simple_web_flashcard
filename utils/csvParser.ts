import { Flashcard } from '../types';
import { createInitialProgress } from './srs';

export const parseCSV = (content: string): Flashcard[] => {
  const cards: Flashcard[] = [];
  const rows: string[][] = [];

  let currentField = '';
  let currentRow: string[] = [];
  let insideQuotes = false;
  let i = 0;

  // Parse CSV character by character, respecting quotes
  while (i < content.length) {
    const char = content[i];
    const nextChar = content[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        // Escaped quote ("") inside quoted field
        currentField += '"';
        i += 2;
        continue;
      } else {
        // Toggle quote state
        insideQuotes = !insideQuotes;
        i++;
        continue;
      }
    }

    if (!insideQuotes) {
      if (char === ',') {
        // Field separator
        currentRow.push(currentField.trim());
        currentField = '';
        i++;
        continue;
      }

      if (char === '\n' || (char === '\r' && nextChar === '\n')) {
        // Row separator
        currentRow.push(currentField.trim());
        if (currentRow.some(field => field.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentField = '';
        i += (char === '\r' && nextChar === '\n') ? 2 : 1;
        continue;
      }
    }

    // Regular character
    currentField += char;
    i++;
  }

  // Handle last field and row
  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    if (currentRow.some(field => field.length > 0)) {
      rows.push(currentRow);
    }
  }

  // Convert rows to flashcards (expecting Front,Back format)
  rows.forEach((row) => {
    if (row.length < 2) return;

    // Convert newlines to <br> tags for HTML display
    const front = row[0].trim().replace(/\n/g, '<br>');
    const back = row[1].trim().replace(/\n/g, '<br>');

    if (front && back) {
      cards.push({
        id: Math.random().toString(36).substring(2, 9),
        front,
        back,
        progress: createInitialProgress(),
      });
    }
  });

  return cards;
};
