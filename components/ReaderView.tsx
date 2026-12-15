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
    if (!isBoldingEnabled || word.length < 2) return <span key={key}>{word}</span>;

    const leadCount = word.length <= 4 ? 1 : word.length <= 7 ? 2 : 3;
    const firstChar = word.slice(0, leadCount);
    const rest = word.slice(leadCount);

    return (
      <span key={key}>
        <strong className="bl">{firstChar}</strong>
        <span className="br">{rest}</span>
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
      <div className="box" role="status">
        <p>No content to display. Enter text or load the demo.</p>
      </div>
    );
  }

  const blocks: SentenceData[][] = [];
  for (let i = 0; i < sentences.length; i += 3) blocks.push(sentences.slice(i, i + 3));

  return (
    <div className="prose" aria-label="Formatted reading canvas">
      {blocks.map((group, gi) => (
        <div key={`g-${gi}`}>
          {group.map((sentence) => {
            const isLowRelevance = sentence.relevanceScore < filterThreshold;
            const shouldBlur = isFilteringEnabled && isLowRelevance;

            return (
              <span
                key={sentence.id}
                tabIndex={shouldBlur ? 0 : undefined}
                className={`sent${shouldBlur ? ' blur' : ''}`}
                title={shouldBlur ? `Relevance Score: ${sentence.relevanceScore}% (hover or focus to reveal)` : `Relevance Score: ${sentence.relevanceScore}%`}
              >
                {renderSentenceContent(sentence.text)}{' '}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export default ReaderView;