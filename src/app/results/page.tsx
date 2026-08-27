'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import QuestionItem from '@/components/QuestionItem';
import { Question, Answer, ProcessingSummary, AnswerRegion } from '@/types';

// Dynamically import PDFViewer to avoid SSR issues
const PDFViewer = dynamic(() => import('@/components/PDFViewer'), { ssr: false });

interface ProcessingResult {
  questions: Question[];
  answers: Answer[];
  summary: ProcessingSummary;
  answerSheetBase64: string;
  answerSheetMimeType: string;
}

export default function ResultsPage() {
  const router = useRouter();
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [selectedQuestionId, setSelectedQuestionId] = useState<string | null>(null);
  const [expandAll, setExpandAll] = useState(false);
  const [mobileTab, setMobileTab] = useState<'questions' | 'answersheet'>('questions');

  useEffect(() => {
    const raw = sessionStorage.getItem('processingResult');
    if (!raw) {
      router.replace('/');
      return;
    }
    try {
      setResult(JSON.parse(raw));
    } catch {
      router.replace('/');
    }
  }, [router]);

  const selectedAnswer = result?.answers.find((a) => a.questionId === selectedQuestionId);
  const selectedQuestion = result?.questions.find((q) => q.id === selectedQuestionId);

  const handleQuestionClick = useCallback((questionId: string) => {
    setSelectedQuestionId((prev) => (prev === questionId ? null : questionId));
    setMobileTab('answersheet');
  }, []);

  // Build active highlight for selected question
  const activeHighlight = selectedAnswer && selectedQuestion && selectedAnswer.regions.length > 0
    ? {
        regions: selectedAnswer.regions as AnswerRegion[],
        label: `Q${selectedQuestion.number}${selectedQuestion.subPart || ''}`,
        color: 'orange' as const,
      }
    : null;

  // Build all highlights (for background display)
  const allHighlights = result?.answers
    .filter((a) => a.regions.length > 0 && a.status === 'answered')
    .map((a) => {
      const q = result.questions.find((q) => q.id === a.questionId);
      return {
        regions: a.regions as AnswerRegion[],
        label: q ? `Q${q.number}${q.subPart || ''}` : '',
      };
    }) || [];

  if (!result) {
    return (
      <div className="processing-page">
        <div className="processing-content">
          <div className="processing-icon-box">✦</div>
          <p className="processing-subtitle">Loading results…</p>
        </div>
      </div>
    );
  }

  const { questions, answers, summary, answerSheetBase64, answerSheetMimeType } = result;

  const scorePercent = summary.percentage;
  const scoreColor = scorePercent >= 70 ? 'var(--color-success)' : scorePercent >= 40 ? 'var(--color-primary)' : 'var(--color-error)';

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="content-with-sidebar">
        <TopBar />

        {/* Mobile tab bar */}
        <div className="mobile-tab-bar">
          <button
            className={`mobile-tab-btn ${mobileTab === 'questions' ? 'active' : ''}`}
            onClick={() => setMobileTab('questions')}
          >
            Questions
          </button>
          <button
            className={`mobile-tab-btn ${mobileTab === 'answersheet' ? 'active' : ''}`}
            onClick={() => setMobileTab('answersheet')}
          >
            Answer Sheet
          </button>
        </div>

        <div className="results-layout">
          {/* Questions Panel */}
          <aside
            className={`questions-panel ${mobileTab === 'answersheet' ? 'mobile-hidden' : ''}`}
            aria-label="Extracted questions"
          >
            <div className="questions-panel-header">
              <span className="questions-panel-title">Extracted Questions (from question paper)</span>
              <button
                className="expand-all-btn"
                onClick={() => setExpandAll((v) => !v)}
                type="button"
              >
                {expandAll ? 'Collapse All' : 'Expand All'}
              </button>
            </div>

            <div className="questions-list" role="list">
              {questions.map((question) => {
                const answer = answers.find((a) => a.questionId === question.id);
                return (
                  <QuestionItem
                    key={question.id}
                    question={question}
                    answer={answer}
                    isActive={selectedQuestionId === question.id}
                    onClick={() => handleQuestionClick(question.id)}
                    forceExpanded={expandAll}
                  />
                );
              })}
            </div>

            {/* Score Summary */}
            <div className="score-summary">
              <div className="score-summary-row">
                <span className="score-summary-label">Total Score</span>
                <span className="score-summary-value" style={{ color: scoreColor }}>
                  {summary.obtainedMarks}/{summary.totalMarks}
                </span>
              </div>
              <div className="score-summary-row" style={{ marginBottom: 10 }}>
                <span className="score-summary-label" style={{ fontSize: 11.5 }}>
                  {summary.answeredCount} answered · {summary.unansweredCount} unanswered · {questions.length} total
                </span>
                <span style={{ fontSize: 12, fontWeight: 700, color: scoreColor }}>
                  {summary.percentage}%
                </span>
              </div>
              <div className="score-summary-bar">
                <div
                  className="score-summary-fill"
                  style={{
                    width: `${summary.percentage}%`,
                    background: `linear-gradient(90deg, ${scoreColor}, ${scoreColor}cc)`,
                  }}
                />
              </div>
              <button
                className="start-mapping-btn"
                style={{ marginTop: 14, width: '100%', justifyContent: 'center', fontSize: 13, padding: '10px 16px' }}
                onClick={() => {
                  sessionStorage.removeItem('processingResult');
                  sessionStorage.removeItem('questionPaper');
                  sessionStorage.removeItem('answerSheet');
                  router.push('/');
                }}
                type="button"
              >
                ↩ Upload New Files
              </button>
            </div>
          </aside>

          {/* PDF Viewer */}
          <div className={mobileTab === 'questions' ? 'mobile-hidden' : ''} style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
            <PDFViewer
              base64Data={answerSheetBase64}
              mimeType={answerSheetMimeType}
              activeHighlight={activeHighlight}
              allHighlights={allHighlights}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
