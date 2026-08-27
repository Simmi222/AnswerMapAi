'use client';

import { useState } from 'react';
import { Question, Answer } from '@/types';

interface QuestionItemProps {
  question: Question;
  answer: Answer | undefined;
  isActive: boolean;
  onClick: () => void;
  forceExpanded?: boolean;
}

function ScoreBadge({ awarded, max }: { awarded: number; max: number }) {
  const cls =
    awarded === 0 ? 'zero'
    : awarded === max ? 'full'
    : 'partial';
  return (
    <span className={`score-badge ${cls}`}>
      {awarded}/{max}
    </span>
  );
}

export default function QuestionItem({
  question,
  answer,
  isActive,
  onClick,
  forceExpanded = false,
}: QuestionItemProps) {
  const [expanded, setExpanded] = useState(false);
  const isExpanded = expanded || forceExpanded;
  const isUnanswered = !answer || answer.status === 'unanswered';

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    setExpanded((v) => !v);
  };

  const displayNumber = question.subPart
    ? `${question.number}${question.subPart}`
    : question.number;

  return (
    <div
      className={`question-item ${isActive ? 'active' : ''} ${isExpanded ? 'expanded' : ''} ${question.isSubQuestion ? 'sub-question' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      aria-pressed={isActive}
      id={`question-item-${question.id}`}
    >
      <div className="question-item-header">
        {/* Number badge */}
        <div className="question-number-badge">{displayNumber}</div>

        {/* Content */}
        <div className="question-item-content">
          <div className="question-item-text">{question.text}</div>
          <div className="question-item-meta">
            {answer && (
              <ScoreBadge awarded={answer.marksAwarded} max={question.maxMarks} />
            )}
            {isUnanswered && (
              <span className="status-badge unanswered">Not Attempted</span>
            )}
          </div>
        </div>

        {/* Expand chevron */}
        {answer?.feedback && (
          <button
            className="question-expand-btn"
            onClick={handleExpand}
            aria-label={isExpanded ? 'Collapse feedback' : 'Expand feedback'}
            type="button"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="2 4 6 8 10 4"/>
            </svg>
          </button>
        )}
      </div>

      {/* AI Feedback (expandable) */}
      {isExpanded && answer?.feedback && (
        <div className="question-feedback">
          <div className="question-feedback-label">AI Feedback</div>
          <div className="question-feedback-text">{answer.feedback}</div>
        </div>
      )}
    </div>
  );
}
