import React, { useEffect, useState } from 'react';
import { Deck } from '../types';
import { getAllDecks, deleteDeck } from '../utils/storage';
import { isCardDue } from '../utils/srs';
import { Trash2, Play, Clock } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface DeckListProps {
  onSelectDeck: (deck: Deck) => void;
  refreshTrigger: number; // Used to force reload list
}

export const DeckList: React.FC<DeckListProps> = ({ onSelectDeck, refreshTrigger }) => {
  const { t } = useLanguage();
  const [decks, setDecks] = useState<Deck[]>([]);

  useEffect(() => {
    setDecks(getAllDecks());
  }, [refreshTrigger]);

  const handleDelete = (e: React.MouseEvent, name: string) => {
    e.stopPropagation();
    if (confirm(t.deck.confirmDelete)) {
        deleteDeck(name);
        setDecks(getAllDecks());
    }
  };

  if (decks.length === 0) {
    return (
      <div className="text-center py-10 text-gray-400">
        <p>{t.app.noDecks}</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto mt-8">
      <h3 className="text-lg font-semibold text-gray-700 mb-4 px-2">Your Decks</h3>
      <div className="space-y-3">
        {decks.map((deck) => {
          const dueCount = deck.cards.filter(isCardDue).length;
          const totalCount = deck.cards.length;

          return (
            <div
              key={deck.name}
              className="bg-white border border-gray-200 rounded-xl p-4 flex items-center justify-between shadow-sm hover:shadow-md transition-shadow cursor-pointer group"
              onClick={() => onSelectDeck(deck)}
            >
              <div className="flex-1">
                <h4 className="font-bold text-gray-800 truncate text-lg">{deck.name}</h4>
                <div className="text-sm text-gray-500 flex items-center mt-1">
                  <Clock size={14} className="mr-1" />
                  <span>{t.deck.lastStudied}: {new Date(deck.lastModified).toLocaleDateString()}</span>
                  <span className="mx-2">•</span>
                  <span>{totalCount} {t.deck.cards}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                 <div className={`flex flex-col items-end ${dueCount > 0 ? 'text-blue-600' : 'text-green-600'}`}>
                    <span className="text-2xl font-bold leading-none">{dueCount}</span>
                    <span className="text-xs uppercase font-semibold tracking-wider">{t.deck.dueCards}</span>
                 </div>

                 <button
                    onClick={(e) => handleDelete(e, deck.name)}
                    className="p-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                    title={t.deck.delete}
                 >
                    <Trash2 size={18} />
                 </button>
                 
                 <div className="bg-gray-100 p-2 rounded-full group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                    <Play size={20} fill="currentColor" />
                 </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
