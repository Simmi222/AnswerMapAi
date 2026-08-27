'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import TopBar from '@/components/TopBar';
import UploadCard from '@/components/UploadCard';

export default function UploadPage() {
  const router = useRouter();
  const [questionPaper, setQuestionPaper] = useState<File | null>(null);
  const [answerSheet, setAnswerSheet] = useState<File | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const bothUploaded = questionPaper && answerSheet;

  const handleStart = useCallback(async () => {
    if (!questionPaper || !answerSheet || isStarting) return;
    setIsStarting(true);

    try {
      // Store files in sessionStorage as base64 for passing to processing page
      const toBase64 = (file: File): Promise<string> =>
        new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            // Strip the data URL prefix
            resolve(result.split(',')[1]);
          };
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

      const qpBase64 = await toBase64(questionPaper);
      const asBase64 = await toBase64(answerSheet);

      sessionStorage.setItem('questionPaper', JSON.stringify({
        name: questionPaper.name,
        type: questionPaper.type || 'application/pdf',
        base64: qpBase64,
      }));
      sessionStorage.setItem('answerSheet', JSON.stringify({
        name: answerSheet.name,
        type: answerSheet.type || 'application/pdf',
        base64: asBase64,
      }));

      router.push('/processing');
    } catch {
      alert('Failed to read files. Please try again.');
      setIsStarting(false);
    }
  }, [questionPaper, answerSheet, isStarting, router]);

  return (
    <div className="app-layout">
      <Sidebar />
      <div className="content-with-sidebar">
        <TopBar />
        <main className="upload-page">
          {/* Hero */}
          <div className="upload-hero">
            <div className="upload-hero-mascot">
              <div className="upload-hero-mascot-ring">
                <span className="upload-hero-mascot-emoji">👩‍🏫</span>
              </div>
            </div>
            <h1 className="upload-hero-title">
              Upload{' '}
              <span className="highlight">Question Paper &amp; Answer Sheets</span>
            </h1>
            <p className="upload-hero-subtitle">Upload both files to get started</p>
          </div>

          {/* Upload Cards */}
          <div className="upload-cards">
            <UploadCard
              id="upload-question-paper"
              title="Upload"
              titleHighlight="Question Paper"
              highlightColor="orange"
              file={questionPaper}
              onFile={setQuestionPaper}
              onRemove={() => setQuestionPaper(null)}
            />
            <UploadCard
              id="upload-answer-sheet"
              title="Upload"
              titleHighlight="Answer Sheet"
              highlightColor="green"
              file={answerSheet}
              onFile={setAnswerSheet}
              onRemove={() => setAnswerSheet(null)}
            />
          </div>

          {/* Start Button */}
          <button
            id="start-mapping-btn"
            className="start-mapping-btn"
            disabled={!bothUploaded || isStarting}
            onClick={handleStart}
            type="button"
          >
            {isStarting ? (
              <>Processing… ⏳</>
            ) : (
              <>Start Mapping →</>
            )}
          </button>

          <p className="start-mapping-hint">
            {bothUploaded
              ? '✓ Both files ready — click Start Mapping to begin AI extraction'
              : "Once both files are uploaded, you'll be able to map answers with questions"}
          </p>
        </main>
      </div>
    </div>
  );
}
