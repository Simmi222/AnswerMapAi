'use client';

import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

interface UploadCardProps {
  title: string;
  titleHighlight: string;
  highlightColor?: 'orange' | 'green';
  file: File | null;
  onFile: (file: File) => void;
  onRemove: () => void;
  accept?: Record<string, string[]>;
  id: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function UploadCard({
  title,
  titleHighlight,
  highlightColor = 'orange',
  file,
  onFile,
  onRemove,
  accept = {
    'application/pdf': ['.pdf'],
    'image/jpeg': ['.jpg', '.jpeg'],
    'image/png': ['.png'],
    'image/webp': ['.webp'],
  },
  id,
}: UploadCardProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles[0]) onFile(acceptedFiles[0]);
    },
    [onFile]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    noClick: !!file,
    noDrag: !!file,
  });

  const colorClass = highlightColor === 'green' ? 'type-highlight-green' : 'type-highlight';

  if (file) {
    return (
      <div className="upload-card has-file" id={id}>
        <button
          className="upload-card-remove"
          onClick={(e) => { e.stopPropagation(); onRemove(); }}
          aria-label="Remove file"
          type="button"
        >
          ✕
        </button>
        <div className="upload-card-file-info">
          <div className="upload-card-file-icon">PDF</div>
          <div className="upload-card-file-details">
            <div className="upload-card-file-name">{file.name}</div>
            <div className="upload-card-file-meta">{formatFileSize(file.size)}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`upload-card ${isDragActive ? 'drag-over' : ''}`}
      id={id}
      role="button"
      aria-label={`Upload ${title} ${titleHighlight}`}
      tabIndex={0}
    >
      <input {...getInputProps()} />
      <div className="upload-card-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="16 16 12 12 8 16"/>
          <line x1="12" y1="12" x2="12" y2="21"/>
          <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
        </svg>
      </div>
      <div className="upload-card-title">
        {title} <span className={colorClass}>{titleHighlight}</span>
      </div>
      <div className="upload-card-size">Max 10MB</div>
      {isDragActive && (
        <div style={{ marginTop: 8, fontSize: 12, color: 'var(--color-primary)', fontWeight: 600 }}>
          Drop it here!
        </div>
      )}
    </div>
  );
}
