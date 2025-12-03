import React, { useState, useEffect } from 'react';
import { analyzeContent } from './services/geminiService';
import ReaderView from './components/ReaderView';
import ControlPanel from './components/ControlPanel';
import { DEMO_TEXT, INITIAL_SENTENCES, INITIAL_SUMMARY, SentenceData } from './types';
import { BookOpen, AlertCircle, Play, RotateCcw, Edit2, Check } from 'lucide-react';

const App: React.FC = () => {
  // State - Initialize with pre-calculated data so features work immediately
  const [inputText, setInputText] = useState<string>(DEMO_TEXT);
  const [sentences, setSentences] = useState<SentenceData[]>(INITIAL_SENTENCES);
  const [summary, setSummary] = useState<string>(INITIAL_SUMMARY);
  const [isBoldingEnabled, setIsBoldingEnabled] = useState<boolean>(false);
  const [isFilteringEnabled, setIsFilteringEnabled] = useState<boolean>(false);
  const [filterThreshold, setFilterThreshold] = useState<number>(40);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);

  // Helper to parse text into sentences structure (resets scores to 100 for new text)
  const parseText = (text: string): SentenceData[] => {
      const split = text.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
      return split.map((s, i) => ({
        id: `s-${i}-${Date.now()}`,
        text: s.trim(),
        relevanceScore: 100 // Default to visible for new/edited text
      })).filter(s => s.text.length > 0);
  };

  // Handlers
  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    setIsEditing(false); // Force view mode
    try {
      const result = await analyzeContent(inputText);
      setSentences(result.sentences);
      setSummary(result.summary);
      
      // Auto-enable filtering if it wasn't on, to show the effect immediately
      if (!isFilteringEnabled) {
        setIsFilteringEnabled(true);
      }
    } catch (err: any) {
      setError(err.message || "Failed to analyze content. Check API Key.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    // Restore the pre-calculated demo state
    setInputText(DEMO_TEXT);
    setSentences(INITIAL_SENTENCES);
    setSummary(INITIAL_SUMMARY);
    setIsFilteringEnabled(false);
    setIsBoldingEnabled(false);
    setFilterThreshold(40);
    setIsEditing(false);
    setError(null);
  };

  const handleDoneEditing = () => {
      setSentences(parseText(inputText));
      setSummary(''); // Clear summary as content changed
      setIsEditing(false);
  };

  const handleReadAloud = () => {
    if (!window.speechSynthesis) {
      alert("Text-to-speech not supported in this browser.");
      return;
    }

    // Cancel any current speech
    window.speechSynthesis.cancel();

    // Determine text to read: If filtering is on, only read visible sentences
    const textToRead = sentences
      .filter(s => !isFilteringEnabled || s.relevanceScore >= filterThreshold)
      .map(s => s.text)
      .join(' ');

    const utterance = new SpeechSynthesisUtterance(textToRead);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleStopSpeaking = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      
      {/* Navbar */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-1.5 rounded-lg">
                <BookOpen className="text-white w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">ReadEase</span>
            <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full font-medium ml-2">Demo</span>
          </div>
          <div className="flex items-center gap-4">
             <button 
                onClick={handleReset}
                className="text-sm font-medium text-slate-500 hover:text-indigo-600 flex items-center gap-1"
             >
                <RotateCcw size={14}/> Reset Demo
             </button>
             <a href="#" className="text-sm font-medium text-slate-500 hover:text-indigo-600">Documentation</a>
          </div>
        </div>
      </nav>

      {/* Main Content Grid */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Error Banner */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-md flex items-start gap-3">
            <AlertCircle className="text-red-500 mt-0.5" size={20} />
            <div>
              <h3 className="font-medium text-red-800">Analysis Failed</h3>
              <p className="text-sm text-red-600 mt-1">{error}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Reader View (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
               <div className="flex flex-wrap gap-4 justify-between items-center mb-4">
                  <h2 className="text-2xl font-bold text-slate-800 font-serif">Article View</h2>
                  
                  <div className="flex gap-2">
                    {/* Toggle Edit/View */}
                    {!isEditing ? (
                         <button 
                            onClick={() => setIsEditing(true)}
                            disabled={isAnalyzing}
                            className="text-slate-500 hover:text-indigo-600 px-3 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm border border-transparent hover:border-slate-200"
                          >
                            <Edit2 size={16} /> Edit Text
                          </button>
                    ) : (
                          <button 
                            onClick={handleDoneEditing}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 text-sm"
                          >
                            <Check size={16} /> Done Editing
                          </button>
                    )}

                    <button 
                        onClick={handleAnalyze}
                        disabled={isAnalyzing || isEditing}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed shadow-md shadow-indigo-200 text-sm"
                    >
                        {isAnalyzing ? "Analyzing..." : <><Play size={16} fill="currentColor" /> Analyze with AI</>}
                    </button>
                  </div>
               </div>
               
               {/* View Area */}
               {isEditing ? (
                   <textarea 
                     className="w-full h-96 p-4 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent font-serif text-lg leading-relaxed resize-y text-slate-900"
                     value={inputText}
                     onChange={(e) => setInputText(e.target.value)}
                     placeholder="Paste your article text here..."
                   />
               ) : (
                 <div className="min-h-[400px]">
                    <ReaderView 
                        sentences={sentences}
                        isBoldingEnabled={isBoldingEnabled}
                        isFilteringEnabled={isFilteringEnabled}
                        filterThreshold={filterThreshold}
                    />
                 </div>
               )}
               
               {/* Helper text */}
               <div className="mt-4 text-xs text-slate-400 text-center">
                  {isEditing 
                    ? "Paste text above." 
                    : "Try the Focus Filter slider to blur less relevant sentences, or enable Smart Bolding."
                  }
               </div>
            </div>
          </div>

          {/* Right Column: Controls (4 cols) */}
          <div className="lg:col-span-4">
            <ControlPanel 
              isBoldingEnabled={isBoldingEnabled}
              toggleBolding={() => setIsBoldingEnabled(!isBoldingEnabled)}
              isFilteringEnabled={isFilteringEnabled}
              toggleFiltering={() => setIsFilteringEnabled(!isFilteringEnabled)}
              filterThreshold={filterThreshold}
              setFilterThreshold={setFilterThreshold}
              summary={summary}
              onReadAloud={handleReadAloud}
              isSpeaking={isSpeaking}
              onStopSpeaking={handleStopSpeaking}
              isAnalyzing={isAnalyzing}
            />
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;