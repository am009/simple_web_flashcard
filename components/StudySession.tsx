import React, { useState, useEffect } from 'react';
import { Deck, Flashcard } from '../types';
import { calculateNextReview, isCardDue } from '../utils/srs';
import { saveDeck } from '../utils/storage';
import { ArrowLeft, CheckCircle, XCircle, RotateCw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface StudySessionProps {
  deck: Deck;
  onExit: () => void;
}

export const StudySession: React.FC<StudySessionProps> = ({ deck, onExit }) => {
  const { t } = useLanguage();
  const [dueCards, setDueCards] = useState<Flashcard[]>([]);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionComplete, setSessionComplete] = useState(false);
  
  // Initialize session
  useEffect(() => {
    const due = deck.cards.filter(isCardDue);
    setDueCards(due);
  }, [deck]);

  const handleFlip = () => {
    setIsFlipped(true);
  };

  const handleResponse = (remembered: boolean) => {
    const currentCard = dueCards[currentCardIndex];
    
    // Calculate new progress
    const newProgress = calculateNextReview(currentCard.progress, remembered);
    
    // Update card in the deck
    const updatedCard = { ...currentCard, progress: newProgress };
    const updatedDeckCards = deck.cards.map(c => c.id === currentCard.id ? updatedCard : c);
    
    const updatedDeck = {
        ...deck,
        cards: updatedDeckCards,
        lastModified: Date.now()
    };
    
    // Save to storage
    saveDeck(updatedDeck);

    // If forgotten, we might want to requeue it in this session? 
    // Usually standard Anki style requeues it at the end of the session queue or 10 mins later.
    // For this simple app, we just move to the next due card. If the user wants to study again, 
    // the "forgotten" card will be due immediately (since interval resets to 3m and 3m usually < current time or close enough).
    // Actually, if interval is 3m, nextReview is 3m from NOW. It won't be immediately due in *this* second.
    // So we just proceed.

    if (currentCardIndex < dueCards.length - 1) {
        setIsFlipped(false);
        setCurrentCardIndex(prev => prev + 1);
    } else {
        setSessionComplete(true);
    }
  };

  if (dueCards.length === 0 && !sessionComplete) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6">
        <div className="bg-green-100 p-4 rounded-full mb-4 text-green-600">
            <CheckCircle size={48} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.deck.allCaughtUp}</h2>
        <p className="text-gray-500 mb-8">{t.app.noDecks}</p>
        <button
          onClick={onExit}
          className="flex items-center px-6 py-3 bg-white border border-gray-300 rounded-lg shadow-sm hover:bg-gray-50 text-gray-700 font-medium transition-colors"
        >
          <ArrowLeft size={18} className="mr-2" />
          {t.study.backToLibrary}
        </button>
      </div>
    );
  }

  if (sessionComplete) {
     return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center p-6 animate-in fade-in zoom-in duration-300">
        <div className="bg-blue-100 p-4 rounded-full mb-4 text-blue-600">
            <RotateCw size={48} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">{t.study.sessionComplete}</h2>
        <p className="text-gray-500 mb-8">{t.study.reviewedCards.replace('{count}', dueCards.length.toString())}</p>
        <button
          onClick={onExit}
          className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 font-medium transition-colors"
        >
          <ArrowLeft size={18} className="mr-2" />
          {t.study.backToLibrary}
        </button>
      </div>
    );
  }

  const card = dueCards[currentCardIndex];

  return (
    <div className="flex flex-col items-center w-full max-w-3xl mx-auto px-4">
      {/* Header / Progress */}
      <div className="w-full flex justify-between items-center mb-6 text-sm text-gray-500">
        <button onClick={onExit} className="hover:text-gray-800 flex items-center">
            <ArrowLeft size={16} className="mr-1"/> {t.study.exit}
        </button>
        <span>{t.study.cardProgress.replace('{current}', (currentCardIndex + 1).toString()).replace('{total}', dueCards.length.toString())}</span>
      </div>

      {/* Card Area */}
      <div className="w-full relative perspective-1000">
        <div 
            className="w-full bg-white rounded-2xl shadow-lg border border-gray-100 min-h-[400px] flex flex-col items-center justify-center p-8 md:p-12 text-center transition-all duration-300"
        >
            {/* Front Content */}
            <div className="prose prose-lg max-w-none text-gray-800">
                 <div dangerouslySetInnerHTML={{ __html: card.front }} />
            </div>

            {/* Divider if flipped */}
            {isFlipped && (
                <div className="w-full border-t border-gray-100 my-8"></div>
            )}

            {/* Back Content (Only visible if flipped) */}
            {isFlipped && (
                 <div className="prose prose-lg max-w-none text-gray-800 animate-in fade-in slide-in-from-bottom-4 duration-300">
                    <div dangerouslySetInnerHTML={{ __html: card.back }} />
                 </div>
            )}
            
            {/* Tap to reveal overlay/button */}
            {!isFlipped && (
                <button 
                    onClick={handleFlip}
                    className="absolute inset-0 w-full h-full flex items-end justify-center pb-8 bg-gradient-to-t from-white/50 to-transparent hover:from-white/80 transition-all cursor-pointer rounded-2xl outline-none focus:ring-2 ring-blue-500 ring-offset-2"
                >
                    <span className="bg-gray-900 text-white px-6 py-2 rounded-full text-sm font-medium shadow-md">
                        {t.study.showAnswer}
                    </span>
                </button>
            )}
        </div>
      </div>

      {/* Controls */}
      <div className="h-24 w-full flex items-center justify-center mt-8">
        {isFlipped ? (
            <div className="flex gap-4 w-full max-w-md animate-in fade-in slide-in-from-bottom-2">
                <button
                    onClick={() => handleResponse(false)}
                    className="flex-1 flex flex-col items-center justify-center py-4 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 transition-colors"
                >
                    <XCircle size={24} className="mb-1" />
                    <span className="font-semibold">{t.study.forgot}</span>
                </button>
                <button
                    onClick={() => handleResponse(true)}
                    className="flex-1 flex flex-col items-center justify-center py-4 rounded-xl bg-green-50 hover:bg-green-100 text-green-700 border border-green-200 transition-colors"
                >
                    <CheckCircle size={24} className="mb-1" />
                    <span className="font-semibold">{t.study.remember}</span>
                </button>
            </div>
        ) : (
             <div className="text-gray-400 text-sm">{t.study.tapToSeeAnswer}</div>
        )}
      </div>
    </div>
  );
};
