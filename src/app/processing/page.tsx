'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

const STEPS = [
  { id: 'uploading', label: 'Uploading files' },
  { id: 'extracting_questions', label: 'Extracting questions' },
  { id: 'extracting_answers', label: 'Mapping answers' },
  { id: 'grading', label: 'Grading & generating feedback' },
];

export default function ProcessingPage() {
  const router = useRouter();
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;

    const run = async () => {
      try {
        const qpRaw = sessionStorage.getItem('questionPaper');
        const asRaw = sessionStorage.getItem('answerSheet');

        if (!qpRaw || !asRaw) {
          router.replace('/');
          return;
        }

        const qp = JSON.parse(qpRaw);
        const as = JSON.parse(asRaw);

        // Step 1: Uploading
        setCurrentStepIdx(0);

        // Convert base64 back to Blob for FormData
        const b64ToBlob = (b64: string, mime: string) => {
          const byteChars = atob(b64);
          const byteNumbers = new Array(byteChars.length);
          for (let i = 0; i < byteChars.length; i++) {
            byteNumbers[i] = byteChars.charCodeAt(i);
          }
          return new Blob([new Uint8Array(byteNumbers)], { type: mime });
        };

        const formData = new FormData();
        formData.append('questionPaper', b64ToBlob(qp.base64, qp.type), qp.name);
        formData.append('answerSheet', b64ToBlob(as.base64, as.type), as.name);

        // Step 2: Extracting questions
        await new Promise((r) => setTimeout(r, 600));
        setCurrentStepIdx(1);

        // Step 3: Mapping answers
        await new Promise((r) => setTimeout(r, 800));
        setCurrentStepIdx(2);

        // Make the actual API call
        const res = await fetch('/api/process', {
          method: 'POST',
          body: formData,
        });

        // Step 4: Grading
        setCurrentStepIdx(3);

        if (!res.ok) {
          const errorData = await res.json();
          throw new Error(errorData.error || 'Processing failed');
        }

        const result = await res.json();

        // Store results in sessionStorage
        sessionStorage.setItem('processingResult', JSON.stringify(result));

        await new Promise((r) => setTimeout(r, 600));
        router.push('/results');
      } catch (err) {
        const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
        setError(message);
      }
    };

    run();
  }, [router]);

  if (error) {
    return (
      <div className="processing-page">
        <div className="processing-content">
          <div style={{ fontSize: 48 }}>⚠️</div>
          <h1 className="processing-title" style={{ color: 'var(--color-error)' }}>Processing Failed</h1>
          <p className="processing-subtitle" style={{ maxWidth: 360, textAlign: 'center' }}>{error}</p>
          <button
            className="start-mapping-btn"
            style={{ marginTop: 24 }}
            onClick={() => router.push('/')}
          >
            ← Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="processing-page">
      <div className="processing-content">
        {/* Animated icon */}
        <div className="processing-icon-wrapper">
          <div className="processing-ring" />
          <div className="processing-icon-box">✦</div>
        </div>

        <h1 className="processing-title">Extracting…</h1>
        <p className="processing-subtitle">This may take a while</p>

        {/* Steps */}
        <div className="processing-steps">
          {STEPS.map((step, idx) => (
            <div
              key={step.id}
              className={`processing-step ${
                idx < currentStepIdx ? 'done' : idx === currentStepIdx ? 'active' : ''
              }`}
            >
              <div className="processing-step-dot" />
              <span className="processing-step-label">
                {idx < currentStepIdx ? '✓ ' : ''}{step.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
