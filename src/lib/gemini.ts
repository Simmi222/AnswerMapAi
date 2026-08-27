import { GoogleGenerativeAI, Part } from '@google/generative-ai';
import { Question, Answer, ProcessingResult } from '@/types';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
const model = genAI.getGenerativeModel({ model: 'gemini-3.6-flash' });

// ─── QUESTION EXTRACTION ───────────────────────────────────────────────────────

const QUESTION_EXTRACTION_PROMPT = `You are an expert at extracting questions from exam/test papers.

Analyze the provided question paper image/document and extract ALL questions in their EXACT printed order.

RULES:
1. Extract every question with its original number
2. Treat labeled sub-parts as SEPARATE questions: "11 (a)" and "11 (b)" become two entries
3. Preserve original question numbering exactly (e.g., "1", "2", "11a", "11b")
4. Extract the maximum marks for each question if shown (look for patterns like "[2]", "(5 marks)", "5M", etc.)
5. If marks not shown, estimate based on question complexity (short=2, medium=4, long=5-8)
6. Include the FULL question text
7. Do NOT skip any question, even if it seems partial

Return a JSON object with this EXACT structure:
{
  "questions": [
    {
      "id": "q1",
      "number": "1",
      "subPart": null,
      "text": "Full question text here",
      "maxMarks": 2,
      "isSubQuestion": false,
      "parentId": null
    },
    {
      "id": "q11a",
      "number": "11",
      "subPart": "a",
      "text": "Full sub-question text here",
      "maxMarks": 2,
      "isSubQuestion": true,
      "parentId": "q11"
    }
  ]
}`;

const ANSWER_MAPPING_PROMPT = (questions: Question[]) => `You are an expert at analyzing handwritten student answer sheets and mapping answers to questions.

Here are the questions from the question paper:
${questions.map((q, i) => `${i + 1}. [ID: ${q.id}] Q${q.number}${q.subPart ? q.subPart : ''} (${q.maxMarks} marks): ${q.text}`).join('\n')}

Analyze the student's handwritten answer sheet image/document and:
1. Identify each answer written by the student
2. Match each answer to the correct question (students may answer out of order)
3. Note the EXACT location of each answer using normalized bounding boxes (0.0 to 1.0)
4. Evaluate the answer quality and award marks
5. Provide brief AI feedback for each answer
6. Mark questions with no answer as "unanswered"
7. Note any answers that don't match any question as "unmatched"

For bounding boxes: x=left edge, y=top edge, width=box width, height=box height (all normalized 0-1 relative to the page)
Be PRECISE with bounding boxes - capture exactly where the answer text appears.
If an answer spans multiple pages, provide multiple region entries.

Return a JSON object with this EXACT structure:
{
  "answers": [
    {
      "questionId": "q1",
      "text": "Student's answer text extracted from handwriting",
      "marksAwarded": 2,
      "feedback": "Correct! The student correctly identified...",
      "status": "answered",
      "regions": [
        {
          "page": 1,
          "bbox": { "x": 0.05, "y": 0.15, "width": 0.90, "height": 0.12 }
        }
      ]
    },
    {
      "questionId": "q3",
      "text": "",
      "marksAwarded": 0,
      "feedback": "Question was not attempted by the student.",
      "status": "unanswered",
      "regions": []
    }
  ]
}

Make sure EVERY question ID from the list above has a corresponding answer entry (either answered or unanswered).`;

// ─── MAIN PROCESSING FUNCTION ──────────────────────────────────────────────────

export async function processDocuments(
  questionPaperData: string,
  questionPaperMime: string,
  answerSheetData: string,
  answerSheetMime: string,
): Promise<ProcessingResult> {

  // ── STEP 1: Extract questions from question paper ──
  const questionPart: Part = {
    inlineData: {
      data: questionPaperData,
      mimeType: questionPaperMime as 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp',
    },
  };

  const questionResponse = await model.generateContent({
    contents: [{ role: 'user', parts: [{ text: QUESTION_EXTRACTION_PROMPT }, questionPart] }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const questionText = questionResponse.response.text();
  let parsedQuestions: { questions: Question[] };
  
  try {
    // Strip markdown code fences if present
    const cleaned = questionText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    parsedQuestions = JSON.parse(cleaned);
  } catch {
    throw new Error('Failed to parse question extraction response. Please try again.');
  }

  const questions = parsedQuestions.questions;
  if (!questions || questions.length === 0) {
    throw new Error('No questions were found in the question paper. Please check the file and try again.');
  }

  // ── STEP 2: Extract & map answers from answer sheet ──
  const answerPart: Part = {
    inlineData: {
      data: answerSheetData,
      mimeType: answerSheetMime as 'application/pdf' | 'image/jpeg' | 'image/png' | 'image/webp',
    },
  };

  const answerResponse = await model.generateContent({
    contents: [{
      role: 'user',
      parts: [
        { text: ANSWER_MAPPING_PROMPT(questions) },
        answerPart,
      ],
    }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.1,
    },
  });

  const answerText = answerResponse.response.text();
  let parsedAnswers: { answers: Answer[] };

  try {
    const cleaned = answerText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
    parsedAnswers = JSON.parse(cleaned);
  } catch {
    throw new Error('Failed to parse answer mapping response. Please try again.');
  }

  const answers = parsedAnswers.answers || [];

  // ── STEP 3: Ensure every question has an answer entry ──
  const answerMap = new Map(answers.map((a: Answer) => [a.questionId, a]));
  const completeAnswers: Answer[] = questions.map((q: Question) => {
    if (answerMap.has(q.id)) {
      return answerMap.get(q.id)!;
    }
    // Missing answer - mark as unanswered
    return {
      questionId: q.id,
      text: '',
      marksAwarded: 0,
      feedback: 'This question was not attempted by the student.',
      status: 'unanswered' as const,
      regions: [],
    };
  });

  // ── STEP 4: Calculate summary ──
  const totalMarks = questions.reduce((sum: number, q: Question) => sum + q.maxMarks, 0);
  const obtainedMarks = completeAnswers.reduce((sum: number, a: Answer) => sum + (a.marksAwarded || 0), 0);
  const answeredCount = completeAnswers.filter((a: Answer) => a.status === 'answered').length;
  const unansweredCount = completeAnswers.filter((a: Answer) => a.status === 'unanswered').length;

  const summary = {
    totalMarks,
    obtainedMarks,
    percentage: totalMarks > 0 ? Math.round((obtainedMarks / totalMarks) * 100) : 0,
    answeredCount,
    unansweredCount,
    totalQuestions: questions.length,
  };

  return { questions, answers: completeAnswers, summary };
}
