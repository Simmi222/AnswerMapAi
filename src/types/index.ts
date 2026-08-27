// Types for the application
export interface Question {
  id: string;
  number: string;
  subPart?: string; // 'a', 'b', etc.
  text: string;
  maxMarks: number;
  isSubQuestion: boolean;
  parentId?: string;
}

export interface AnswerRegion {
  page: number; // 1-indexed
  bbox: {
    x: number;      // normalized 0-1 (left)
    y: number;      // normalized 0-1 (top)
    width: number;  // normalized 0-1
    height: number; // normalized 0-1
  };
}

export interface Answer {
  questionId: string;
  text: string;
  marksAwarded: number;
  feedback: string;
  status: 'answered' | 'unanswered' | 'unmatched';
  regions: AnswerRegion[];
}

export interface ProcessingSummary {
  totalMarks: number;
  obtainedMarks: number;
  percentage: number;
  answeredCount: number;
  unansweredCount: number;
  totalQuestions: number;
}

export interface ProcessingResult {
  questions: Question[];
  answers: Answer[];
  summary: ProcessingSummary;
}

export interface UploadedFile {
  name: string;
  size: number;
  type: string;
  data: string; // base64
}

export type ProcessingStep = 
  | 'idle'
  | 'uploading'
  | 'extracting_questions'
  | 'extracting_answers'
  | 'grading'
  | 'complete'
  | 'error';
