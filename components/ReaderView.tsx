import React from 'react';
import { SentenceData } from '../types';

interface ReaderViewProps {
  sentences: SentenceData[];
  isBoldingEnabled: boolean;
  isFilteringEnabled: boolean;
  filterThreshold: number;
}

const ReaderView: React.FC<ReaderViewProps> = ({
  sentences,
  isBoldingEnabled,
  isFilteringEnabled,
  filterThreshold,
}) => {

  // Helper to apply "Bionic" bolding to a single word
  const renderBionicWord = (word: string, key: string) => {
    if (!isBoldingEnabled || word.length < 2) return <span key={key}>{word} </span>;

    // Strict requirements: "highlight the first letter"
    const firstChar = word.charAt(0);
    const rest = word.slice(1);

    return (
      <span key={key} className="inline-block whitespace-pre">
        <strong className="font-bold text-slate-900">{firstChar}</strong>
        {/* Changed from font-light text-slate-700 to font-normal text-slate-800 to fix greyed out appearance */}
        <span className="font-normal text-slate-800">{rest} </span>
      </span>
    );
  };

  // Helper to process a sentence string into words
  const renderSentenceContent = (text: string) => {
    const words = text.split(/(\s+)/); // Split keeping whitespace
    return words.map((word, idx) => {
        if (word.trim().length === 0) return <span key={idx}>{word}</span>;
        return renderBionicWord(word, `w-${idx}`);
    });
  };

  if (!sentences || sentences.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-slate-400">
        <p>No content to display.</p>
        <p className="text-sm">Enter text or load the demo.</p>
      </div>
    );
  }

  return (
    <div className="prose prose-lg max-w-none font-serif leading-loose text-slate-800">
      {sentences.map((sentence) => {
        // Determine opacity/blur based on score
        const isLowRelevance = sentence.relevanceScore < filterThreshold;
        const shouldBlur = isFilteringEnabled && isLowRelevance;

        return (
          <span
            key={sentence.id}
            className={`
              transition-all duration-300 ease-in-out cursor-text relative
              ${shouldBlur ? 'filter blur-[3px] opacity-40 hover:blur-0 hover:opacity-100 select-none hover:select-auto' : 'opacity-100'}
            `}
            title={shouldBlur ? `Relevance Score: ${sentence.relevanceScore}% (Low)` : `Relevance Score: ${sentence.relevanceScore}%`}
          >
            {renderSentenceContent(sentence.text)}{' '}
          </span>
        );
      })}
    </div>
  );
};

export default ReaderView;