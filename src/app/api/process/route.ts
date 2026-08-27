import { NextRequest, NextResponse } from 'next/server';
import { processDocuments } from '@/lib/gemini';

export const maxDuration = 120; // Allow up to 2 minutes for AI processing

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();

    const questionPaperFile = formData.get('questionPaper') as File | null;
    const answerSheetFile = formData.get('answerSheet') as File | null;

    if (!questionPaperFile || !answerSheetFile) {
      return NextResponse.json(
        { error: 'Both question paper and answer sheet are required.' },
        { status: 400 }
      );
    }

    // Validate file sizes (10MB limit per file)
    const MAX_SIZE = 10 * 1024 * 1024;
    if (questionPaperFile.size > MAX_SIZE || answerSheetFile.size > MAX_SIZE) {
      return NextResponse.json(
        { error: 'File size must not exceed 10MB.' },
        { status: 400 }
      );
    }

    // Convert files to base64
    const questionPaperBuffer = await questionPaperFile.arrayBuffer();
    const answerSheetBuffer = await answerSheetFile.arrayBuffer();

    const questionPaperBase64 = Buffer.from(questionPaperBuffer).toString('base64');
    const answerSheetBase64 = Buffer.from(answerSheetBuffer).toString('base64');

    const questionPaperMime = questionPaperFile.type || 'application/pdf';
    const answerSheetMime = answerSheetFile.type || 'application/pdf';

    // Process with Gemini AI
    const result = await processDocuments(
      questionPaperBase64,
      questionPaperMime,
      answerSheetBase64,
      answerSheetMime,
    );

    // Return result + answer sheet base64 for client-side rendering
    return NextResponse.json({
      ...result,
      answerSheetBase64,
      answerSheetMimeType: answerSheetMime,
    });

  } catch (error: unknown) {
    console.error('Processing error:', error);
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
