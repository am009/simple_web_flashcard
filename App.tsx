import React, { useState, useEffect, useRef } from 'react';
import { Upload, FileText, Layers } from 'lucide-react';
import { parseCSV } from './utils/csvParser';
import { saveDeck, getDeck } from './utils/storage';
import { DeckList } from './components/DeckList';
import { StudySession } from './components/StudySession';
import { Deck } from './types';
import { useLanguage } from './contexts/LanguageContext';
import { LanguageSwitcher } from './components/LanguageSwitcher';

function App() {
  const { t } = useLanguage();
  const [activeDeck, setActiveDeck] = useState<Deck | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle URL Query Params for Base64 CSV and Filename
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const data = params.get('data');
    const filename = params.get('filename');

    if (filename) {
      // 1. Check if deck exists locally first
      const existingDeck = getDeck(filename);
      
      if (existingDeck) {
        // If found locally, open it immediately and ignore data param
        setActiveDeck(existingDeck);
        window.history.replaceState({}, document.title, window.location.pathname);
      } else if (data) {
        // 2. If not found locally, import from data parameter
        try {
          // Handle cases where '+' in base64 might have been decoded as space by URLSearchParams if not properly encoded
          // However, standard flow assumes correct encoding. 
          const decoded = atob(data);
          const cards = parseCSV(decoded);
          
          if (cards.length > 0) {
            const newDeck: Deck = {
              name: filename,
              cards,
              lastModified: Date.now(),
            };
            saveDeck(newDeck);
            setRefreshTrigger(prev => prev + 1);
            setActiveDeck(newDeck);
            // Clean URL
            window.history.replaceState({}, document.title, window.location.pathname);
          }
        } catch (e) {
          console.error(e);
          alert('Failed to parse CSV from URL.');
        }
      }
    }
  }, []);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        const cards = parseCSV(content);
        if (cards.length === 0) {
            alert("No valid cards found. Ensure format is 'Front,Back'");
            return;
        }
        
        const newDeck: Deck = {
          name: file.name,
          cards,
          lastModified: Date.now(),
        };
        saveDeck(newDeck);
        setRefreshTrigger(prev => prev + 1);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === "text/csv") {
        const reader = new FileReader();
        reader.onload = (ev) => {
            const content = ev.target?.result as string;
            if(content) {
                const cards = parseCSV(content);
                const newDeck: Deck = { name: file.name, cards, lastModified: Date.now() };
                saveDeck(newDeck);
                setRefreshTrigger(p => p+1);
            }
        }
        reader.readAsText(file);
    }
  };

  if (activeDeck) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col py-8">
        <StudySession 
            deck={activeDeck} 
            onExit={() => {
                setActiveDeck(null);
                setRefreshTrigger(prev => prev + 1);
            }} 
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <header className="w-full bg-white border-b border-gray-200 py-4 mb-8">
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-blue-600">
                <Layers size={28} />
                <h1 className="text-xl font-bold tracking-tight text-gray-900">{t.app.title}</h1>
            </div>
            <LanguageSwitcher />
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pb-20">
        
        {/* Upload Area */}
        <div 
            className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-10 text-center hover:border-blue-400 hover:bg-blue-50/30 transition-all cursor-pointer group"
            onClick={() => fileInputRef.current?.click()}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
          <input 
            type="file" 
            accept=".csv" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleFileUpload} 
          />
          <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
            <Upload size={32} />
          </div>
          <h2 className="text-xl font-semibold text-gray-800 mb-2">{t.app.uploadTitle}</h2>
          <p className="text-gray-500 mb-6 max-w-sm mx-auto">
            {t.app.uploadDescription}
            <br />
            {t.app.uploadHint}
          </p>
          <div className="flex justify-center gap-2 text-xs text-gray-400">
            <span className="flex items-center"><FileText size={12} className="mr-1"/> CSV Support</span>
            <span className="flex items-center"><Layers size={12} className="mr-1"/> Auto-Save</span>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center my-10">
            <div className="flex-grow border-t border-gray-200"></div>
            <span className="px-4 text-gray-400 text-sm font-medium uppercase tracking-widest">{t.app.library}</span>
            <div className="flex-grow border-t border-gray-200"></div>
        </div>

        {/* Deck List */}
        <DeckList 
            onSelectDeck={setActiveDeck} 
            refreshTrigger={refreshTrigger} 
        />

      </main>
    </div>
  );
}

export default App;