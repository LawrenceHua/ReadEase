import React, { useState, useEffect, useRef } from 'react';
import { analyzeContent, splitSentences } from './services/geminiService';
import ReaderView from './components/ReaderView';
import ControlPanel from './components/ControlPanel';
import { DEMO_TEXT, INITIAL_MODE_NOTE, INITIAL_SENTENCES, INITIAL_SUMMARY, SentenceData } from './types';
import { BookOpen, AlertCircle, Play, RotateCcw, Edit2, Check, Sun, Moon } from 'lucide-react';

const BASE_URL = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/ReadEase/';
const PIPELINE_IMG = `${BASE_URL}reading-pipeline.svg`;

const App: React.FC = () => {
  // State - Initialize with pre-calculated data so features work immediately
  const [inputText, setInputText] = useState<string>(DEMO_TEXT);
  const [sentences, setSentences] = useState<SentenceData[]>(INITIAL_SENTENCES);
  const [summary, setSummary] = useState<string>(INITIAL_SUMMARY);
  const [modeNote, setModeNote] = useState<string>(INITIAL_MODE_NOTE);
  const [isBoldingEnabled, setIsBoldingEnabled] = useState<boolean>(true);
  const [isFilteringEnabled, setIsFilteringEnabled] = useState<boolean>(true);
  const [filterThreshold, setFilterThreshold] = useState<number>(50);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const visibleCount = sentences.filter((s) => !isFilteringEnabled || s.relevanceScore >= filterThreshold).length;
  const focusPct = sentences.length ? Math.round((visibleCount / sentences.length) * 100) : 0;

  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx) return;
    const { width: w, height: h } = cv;
    const dk = theme === 'dark';
    ctx.fillStyle = dk ? '#161b22' : '#fff';
    ctx.fillRect(0, 0, w, h);
    const n = Math.max(sentences.length, 1);
    const bw = Math.max(8, Math.floor((w - 32 - 6 * (n - 1)) / n));
    const sx = Math.max(16, Math.floor((w - (bw * n + 6 * (n - 1))) / 2));
    sentences.forEach((s, i) => {
      const bh = Math.max(6, Math.round(((h - 30) * s.relevanceScore) / 100));
      ctx.fillStyle = !isFilteringEnabled || s.relevanceScore >= filterThreshold ? (dk ? '#60a5fa' : '#1e40af') : (dk ? '#374151' : '#d6cfc2');
      ctx.fillRect(sx + i * (bw + 6), h - 18 - bh, bw, bh);
    });
    if (isFilteringEnabled) {
      const ty = Math.round(h - 18 - ((h - 30) * filterThreshold) / 100);
      ctx.save(); ctx.setLineDash([5, 4]); ctx.strokeStyle = dk ? '#f87171' : '#991b1b';
      ctx.beginPath(); ctx.moveTo(12, ty); ctx.lineTo(w - 12, ty); ctx.stroke(); ctx.restore();
    }
    ctx.fillStyle = dk ? '#d1d5db' : '#374151'; ctx.font = '600 11px ui-monospace, Menlo, monospace';
    ctx.fillText(`SENTENCES: ${sentences.length}  THRESHOLD: ${isFilteringEnabled ? `${filterThreshold}%` : 'OFF'}  FOCUSED: ${visibleCount}`, 16, h - 4);
  }, [sentences, filterThreshold, isFilteringEnabled, theme, visibleCount]);

  const parseText = (text: string): SentenceData[] =>
    splitSentences(text).map((s, i) => ({ id: `s-${i}-${Date.now()}`, text: s, relevanceScore: 100 }));

  // Handlers
  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setError(null);
    setIsEditing(false); // Force view mode
    try {
      const result = await analyzeContent(inputText);
      setSentences(result.sentences);
      setSummary(result.summary);
      setModeNote(result.modeNote);
      if (!isFilteringEnabled && result.sentences.length > 1) setIsFilteringEnabled(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to analyze content locally.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    window.speechSynthesis?.cancel();
    setInputText(DEMO_TEXT);
    setSentences(INITIAL_SENTENCES);
    setSummary(INITIAL_SUMMARY);
    setModeNote(INITIAL_MODE_NOTE);
    setIsFilteringEnabled(true);
    setIsBoldingEnabled(true);
    setFilterThreshold(50);
    setIsEditing(false);
    setIsSpeaking(false);
    setError(null);
  };

  const handleDoneEditing = () => {
      setSentences(parseText(inputText));
      setSummary(''); // Clear summary as content changed
      setIsEditing(false);
  };

  const handleReadAloud = () => {
    if (!window.speechSynthesis) {
      setError("Text-to-speech not supported in this browser.");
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
    <div data-state={isAnalyzing ? 'analyzing' : 'ready'}>
      <a className="skip-link" href="#main-content">Skip to reader</a>
      <header className="hd">
        <div className="wrap hd-in">
          <div className="row">
            <span className="mark" aria-hidden="true"><BookOpen size={20} aria-hidden="true" /></span>
            <span className="bname">ReadEase</span>
            <span className="pill">100% Local</span>
          </div>
          <nav className="row" aria-label="Primary navigation">
            <a className="nlink" href="#reader-workspace">Reader</a>
            <a className="nlink" href="#how-it-works">How It Works</a>
            <a className="nlink" href="https://github.com/LawrenceHua/ReadEase" target="_blank" rel="noreferrer">Source</a>
            <button type="button" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} aria-pressed={theme === 'dark'} aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`} className="btn">
              {theme === 'light' ? <Moon size={15} aria-hidden="true" /> : <Sun size={15} aria-hidden="true" />}
              {theme === 'light' ? 'Dark' : 'Light'}
            </button>
            <button type="button" onClick={handleReset} className="btn">
              <RotateCcw size={15} aria-hidden="true" /> Reset Demo
            </button>
          </nav>
        </div>
      </header>

      <main id="main-content" className="wrap main">
        <section className="hero" aria-labelledby="hero-h">
          <div className="stack">
            <span className="eyebrow">Client-Side Reading Studio</span>
            <h1 id="hero-h" className="h1">Read faster with bionic focus and local clarity</h1>
            <p className="sub">Highlight opening word anchors, dim filler sentences, and summarize any passage right in your browser without an API key.</p>
            <div className="row">
              <a className="btn btn-p" href="#reader-workspace">Open Live Reader</a>
              <button type="button" onClick={handleAnalyze} disabled={isAnalyzing} className="btn">
                <Play size={15} aria-hidden="true" /> Re-Score Locally
              </button>
            </div>
          </div>
          <figure className="fig">
            <svg role="img" width="460" height="148" viewBox="0 0 460 148" aria-label="Bionic bolding and focus lens preview">
              <title>Bionic Focus Lens</title>
              <rect x="4" y="4" width="452" height="140" rx="12" fill="#fff" stroke="#dfd9cc" strokeWidth="1.5" />
              <text x="20" y="28" fill="#1e40af" fontFamily="ui-monospace,monospace" fontSize="11" fontWeight="700">FOCUS LENS · SIGNAL 92%</text>
              <rect x="20" y="42" width="420" height="28" rx="6" fill="#f8fafc" stroke="#cbd5e1" />
              <rect x="28" y="52" width="46" height="8" rx="3" fill="#111827" /><rect x="82" y="52" width="118" height="8" rx="3" fill="#64748b" /><rect x="208" y="52" width="128" height="8" rx="3" fill="#1e40af" />
              <rect x="20" y="78" width="420" height="20" rx="6" fill="#f5f2eb" /><rect x="28" y="84" width="280" height="8" rx="3" fill="#cbd5e1" opacity="0.6" />
              <rect x="20" y="106" width="420" height="22" rx="6" fill="#eff6ff" stroke="#bfdbfe" /><rect x="28" y="113" width="168" height="8" rx="3" fill="#1e40af" /><rect x="204" y="113" width="196" height="8" rx="3" fill="#111827" />
            </svg>
          </figure>
        </section>

        <div className="sbar" data-state={isAnalyzing ? 'analyzing' : 'ready'}>
          <span role="status" aria-live="polite">{modeNote}</span>
          <div className="row">
            <span className="mono">Focused: {visibleCount}/{sentences.length} ({focusPct}%)</span>
            <div className="ptrack" role="progressbar" aria-label="Focused sentence ratio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={focusPct}>
              <div className="pfill" style={{ width: `${focusPct}%` }} />
            </div>
          </div>
        </div>

        {error && <div className="alert" role="alert"><AlertCircle size={16} aria-hidden="true" /> {error}</div>}

        <section id="reader-workspace" className="grid" aria-label="Interactive reading workspace">
          <article className="card">
            <div className="rhd">
              <h2 className="h2">Article Canvas</h2>
              <div className="row">
                {!isEditing ? (
                  <button type="button" onClick={() => setIsEditing(true)} disabled={isAnalyzing} className="btn"><Edit2 size={15} aria-hidden="true" /> Edit Text</button>
                ) : (
                  <button type="button" onClick={handleDoneEditing} className="btn"><Check size={15} aria-hidden="true" /> Done Editing</button>
                )}
                <button type="button" onClick={handleAnalyze} disabled={isAnalyzing} className="btn btn-p">
                  <Play size={15} aria-hidden="true" /> {isAnalyzing ? 'Scoring...' : 'Analyze Passage'}
                </button>
              </div>
            </div>

            <div className="box" style={{ marginBottom: 16 }}>
              <div className="crow">
                <h3 className="h3">Live Relevance Spectrum</h3>
                <span className="mono">Threshold: {filterThreshold}%</span>
              </div>
              <canvas ref={canvasRef} width={640} height={112} className="cv" role="img" aria-label="Live sentence relevance bar chart" />
            </div>

            {isEditing ? (
              <textarea aria-label="Paste or edit article text" className="ta" value={inputText} onChange={(e) => setInputText(e.target.value)} placeholder="Paste your article text here..." />
            ) : (
              <ReaderView sentences={sentences} isBoldingEnabled={isBoldingEnabled} isFilteringEnabled={isFilteringEnabled} filterThreshold={filterThreshold} />
            )}

            <p className="hint">{isEditing ? 'Click Analyze Passage to score locally.' : 'Hover or focus any blurred sentence to reveal its score.'}</p>
          </article>

          <ControlPanel
            isBoldingEnabled={isBoldingEnabled}
            toggleBolding={() => setIsBoldingEnabled(!isBoldingEnabled)}
            isFilteringEnabled={isFilteringEnabled}
            toggleFiltering={() => setIsFilteringEnabled(!isFilteringEnabled)}
            filterThreshold={filterThreshold}
            setFilterThreshold={setFilterThreshold}
            summary={summary}
            modeNote={modeNote}
            visibleCount={visibleCount}
            totalCount={sentences.length}
            onReadAloud={handleReadAloud}
            isSpeaking={isSpeaking}
            onStopSpeaking={handleStopSpeaking}
            isAnalyzing={isAnalyzing}
          />
        </section>

        <section id="how-it-works" className="card stack" aria-labelledby="pipe-h">
          <h2 id="pipe-h" className="h2">How Client-Side Scoring Works</h2>
          <p className="sub">ReadEase scores and summarizes text deterministically in browser memory with zero API keys.</p>
          <figure className="fig">
            <img src={PIPELINE_IMG} width="720" height="180" alt="Three-stage ReadEase local reading pipeline" />
            <figcaption className="hint">Browser-local pipeline powering Smart Bolding, Focus Filtering, and summaries.</figcaption>
          </figure>
          <details className="det">
            <summary>Inspect the deterministic 0–100 relevance formula</summary>
            <ul>
              <li>Keyword density (52%): stopword-filtered TF normalized by sentence token count.</li>
              <li>Positional salience (26%): thesis and synthesis sentences receive structural priority.</li>
              <li>Length and signal cues (22%): concise factual lines guide extractive summaries.</li>
            </ul>
          </details>
        </section>
      </main>

      <footer className="ft">
        <div className="wrap ft-in">
          <span>ReadEase — Local browser reading assistant prototype.</span>
          <div className="row">
            <a className="nlink" href="#reader-workspace">Reader</a>
            <a className="nlink" href="https://lawrencehua.com/readease" target="_blank" rel="noreferrer">Product Page</a>
            <a className="nlink" href="https://github.com/LawrenceHua/ReadEase" target="_blank" rel="noreferrer">GitHub</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;