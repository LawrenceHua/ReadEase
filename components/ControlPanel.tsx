import React from 'react';
import { Settings, Eye, EyeOff, Volume2, Sparkles, AlignLeft, Info } from 'lucide-react';

interface ControlPanelProps {
  isBoldingEnabled: boolean;
  toggleBolding: () => void;
  isFilteringEnabled: boolean;
  toggleFiltering: () => void;
  filterThreshold: number;
  setFilterThreshold: (val: number) => void;
  summary: string;
  onReadAloud: () => void;
  isSpeaking: boolean;
  onStopSpeaking: () => void;
  isAnalyzing: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  isBoldingEnabled,
  toggleBolding,
  isFilteringEnabled,
  toggleFiltering,
  filterThreshold,
  setFilterThreshold,
  summary,
  onReadAloud,
  isSpeaking,
  onStopSpeaking,
  isAnalyzing
}) => {
  return (
    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-6 flex flex-col gap-6 sticky top-6">
      
      {/* Header */}
      <div className="flex items-center gap-2 pb-4 border-b border-slate-100">
        <div className="bg-indigo-600 p-2 rounded-lg">
          <Settings className="w-5 h-5 text-white" />
        </div>
        <h2 className="text-xl font-bold text-slate-800">ReadEase Controls</h2>
      </div>

      {/* Main Toggles */}
      <div className="space-y-4">
        {/* Bolding Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-blue-100 text-blue-600 rounded-md">
                <AlignLeft size={18} />
            </span>
            <span className="font-medium text-slate-700">Smart Bolding</span>
          </div>
          <button
            onClick={toggleBolding}
            className={`
              relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2
              ${isBoldingEnabled ? 'bg-indigo-600' : 'bg-slate-200'}
            `}
          >
            <span
              className={`
                inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                ${isBoldingEnabled ? 'translate-x-6' : 'translate-x-1'}
              `}
            />
          </button>
        </div>

        {/* Filtering Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-purple-100 text-purple-600 rounded-md">
                {isFilteringEnabled ? <Eye size={18} /> : <EyeOff size={18} />}
            </span>
            <span className="font-medium text-slate-700">Focus Filter</span>
          </div>
          <button
            onClick={toggleFiltering}
            className={`
              relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2
              ${isFilteringEnabled ? 'bg-purple-600' : 'bg-slate-200'}
            `}
          >
            <span
              className={`
                inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                ${isFilteringEnabled ? 'translate-x-6' : 'translate-x-1'}
              `}
            />
          </button>
        </div>
      </div>

      {/* Slider */}
      <div className={`transition-opacity duration-300 ${isFilteringEnabled ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
        <label className="flex justify-between mb-2 text-sm font-medium text-slate-600">
          <span>Focus Intensity</span>
          <span>{filterThreshold}%</span>
        </label>
        <input
          type="range"
          min="0"
          max="90"
          step="5"
          value={filterThreshold}
          onChange={(e) => setFilterThreshold(parseInt(e.target.value))}
          className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
        />
        <p className="text-xs text-slate-400 mt-2">
          Higher values blur more content, leaving only the most critical information.
        </p>
      </div>

      <hr className="border-slate-100" />

      {/* Actions */}
      <div className="space-y-3">
        <button
          onClick={isSpeaking ? onStopSpeaking : onReadAloud}
          disabled={isAnalyzing}
          className={`
            w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg font-medium transition-all
            ${isSpeaking 
              ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200' 
              : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 hover:border-slate-300'}
          `}
        >
          {isSpeaking ? (
             <>
               <span className="animate-pulse">●</span> Stop Reading
             </>
          ) : (
            <>
              <Volume2 size={18} /> Read Aloud
            </>
          )}
        </button>
      </div>

      {/* Summary Card */}
      {summary && (
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 mt-2">
          <div className="flex items-center gap-2 mb-2 text-indigo-600">
            <Sparkles size={16} />
            <h3 className="font-semibold text-sm uppercase tracking-wide">AI Summary</h3>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed italic">
            "{summary}"
          </p>
        </div>
      )}
      
      {!summary && !isAnalyzing && (
        <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 mt-2 border-dashed flex flex-col items-center text-center">
            <Info size={24} className="text-slate-300 mb-2"/>
            <p className="text-sm text-slate-400">Analysis not yet run. Click "Analyze Text" to generate a summary.</p>
        </div>
      )}
      
      {isAnalyzing && (
         <div className="bg-slate-50 rounded-lg p-4 border border-slate-200 mt-2 flex flex-col items-center text-center animate-pulse">
            <Sparkles size={24} className="text-indigo-400 mb-2 animate-spin"/>
            <p className="text-sm text-indigo-400">Analyzing content...</p>
        </div>
      )}

    </div>
  );
};

export default ControlPanel;
