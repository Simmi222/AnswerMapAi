'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { Question, Answer, ProcessingSummary, ProcessingStep } from '@/types';

interface AppState {
  step: ProcessingStep;
  questionPaper: File | null;
  answerSheet: File | null;
  questions: Question[];
  answers: Answer[];
  summary: ProcessingSummary | null;
  selectedQuestionId: string | null;
  error: string | null;
  answerSheetBase64: string | null;
  answerSheetMimeType: string | null;
}

type AppAction =
  | { type: 'SET_QUESTION_PAPER'; payload: File | null }
  | { type: 'SET_ANSWER_SHEET'; payload: File | null }
  | { type: 'SET_STEP'; payload: ProcessingStep }
  | { type: 'SET_RESULTS'; payload: { questions: Question[]; answers: Answer[]; summary: ProcessingSummary } }
  | { type: 'SELECT_QUESTION'; payload: string | null }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'SET_ANSWER_SHEET_DATA'; payload: { base64: string; mimeType: string } }
  | { type: 'RESET' };

const initialState: AppState = {
  step: 'idle',
  questionPaper: null,
  answerSheet: null,
  questions: [],
  answers: [],
  summary: null,
  selectedQuestionId: null,
  error: null,
  answerSheetBase64: null,
  answerSheetMimeType: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_QUESTION_PAPER':
      return { ...state, questionPaper: action.payload };
    case 'SET_ANSWER_SHEET':
      return { ...state, answerSheet: action.payload };
    case 'SET_STEP':
      return { ...state, step: action.payload };
    case 'SET_RESULTS':
      return {
        ...state,
        questions: action.payload.questions,
        answers: action.payload.answers,
        summary: action.payload.summary,
        step: 'complete',
      };
    case 'SELECT_QUESTION':
      return { ...state, selectedQuestionId: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, step: 'error' };
    case 'SET_ANSWER_SHEET_DATA':
      return { ...state, answerSheetBase64: action.payload.base64, answerSheetMimeType: action.payload.mimeType };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}

const AppContext = createContext<AppContextType | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
