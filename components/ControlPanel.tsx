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
  modeNote: string;
  visibleCount: number;
  totalCount: number;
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
  modeNote,
  visibleCount,
  totalCount,
  onReadAloud,
  isSpeaking,
  onStopSpeaking,
  isAnalyzing
}) => {
  return (
    <aside className="card ctrl" aria-label="Reading controls and summary">
      <div className="row rhd" style={{ justifyContent: 'flex-start' }}>
        <span className="mark" aria-hidden="true"><Settings size={18} aria-hidden="true" /></span>
        <h2 className="h2">Reading Controls</h2>
      </div>

      <div className="crow">
        <span className="row"><AlignLeft size={16} aria-hidden="true" /> Smart Bolding</span>
        <button type="button" role="switch" aria-checked={isBoldingEnabled} aria-label="Toggle Smart Bolding" onClick={toggleBolding} className="sw">
          <span className="th" aria-hidden="true" />
        </button>
      </div>

      <div className="crow">
        <span className="row">
          {isFilteringEnabled ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
          Focus Filter
        </span>
        <button type="button" role="switch" aria-checked={isFilteringEnabled} aria-label="Toggle Focus Filter" onClick={toggleFiltering} className="sw">
          <span className="th" aria-hidden="true" />
        </button>
      </div>

      <div className="stack" style={{ opacity: isFilteringEnabled ? 1 : 0.5 }}>
        <label htmlFor="focus-intensity" className="crow">
          <span>Focus Intensity</span>
          <span>{filterThreshold}%</span>
        </label>
        <input
          id="focus-intensity"
          type="range"
          min="0"
          max="90"
          step="5"
          disabled={!isFilteringEnabled}
          value={filterThreshold}
          onChange={(e) => setFilterThreshold(Number.parseInt(e.target.value, 10))}
          className="rng"
        />
        <p className="hint">Showing {visibleCount} of {totalCount} sentences above {filterThreshold}%.</p>
      </div>

      <button
        type="button"
        onClick={isSpeaking ? onStopSpeaking : onReadAloud}
        disabled={isAnalyzing || totalCount === 0}
        className={`btn btn-f${isSpeaking ? ' btn-d' : ''}`}
      >
        {isSpeaking ? <><span className="dot" aria-hidden="true" /> Stop Reading</> : <><Volume2 size={16} aria-hidden="true" /> Read Aloud</>}
      </button>

      <div className="box" aria-live="polite" data-state={isAnalyzing ? 'analyzing' : 'ready'}>
        <h3 className="h3">
          {summary ? <Sparkles size={15} aria-hidden="true" /> : <Info size={15} aria-hidden="true" />}
          Extractive Summary
        </h3>
        <p className="sub">{summary || 'Click Analyze Passage to score sentences and build a local summary.'}</p>
        <p className="hint">{modeNote}</p>
      </div>
    </aside>
  );
};

export default ControlPanel;
