/**
 * @fileoverview Self-contained upload control shared by the applicant-profile and kanban
 * document sections. Supports both click-to-upload and drag-and-drop.
 */

import { useRef, useState } from 'react';
import { DocumentType } from '@/models/application';
import { DocumentTypeSelect } from './DocumentTypeSelect';

interface DocumentUploadControlProps {
  onUpload: (file: File, type: DocumentType) => void;
  disabled?: boolean;
}

/** Upload control with click-to-upload and drag-and-drop support. */
export function DocumentUploadControl({ onUpload, disabled }: DocumentUploadControlProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedType, setSelectedType] = useState<DocumentType>(DocumentType.CV);
  const [isDragging, setIsDragging] = useState(false);

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;
    const file = e.dataTransfer.files?.[0];
    if (file) onUpload(file, selectedType);
  }

  return (
    <div
      role="button"
      tabIndex={disabled ? -1 : 0}
      aria-disabled={disabled}
      aria-label="Upload document — click or drag a file here"
      className={[
        'flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-5 text-center transition-colors',
        isDragging ? 'border-charcoal bg-charcoal/5' : 'bg-card border-border hover:bg-sand',
        disabled ? 'pointer-events-none opacity-60' : '',
      ].join(' ')}
      onClick={() => !disabled && inputRef.current?.click()}
      onKeyDown={e => e.key === 'Enter' && !disabled && inputRef.current?.click()}
      onDrop={handleDrop}
      onDragOver={e => {
        e.preventDefault();
        if (!isDragging) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
    >
      <p className="text-smoke text-sm">
        {isDragging ? 'Drop to upload' : 'Drag a file here or click to browse'}
      </p>
      <div
        className="flex items-center gap-2"
        onClick={e => e.stopPropagation()}
        onKeyDown={e => e.stopPropagation()}
        role="presentation"
      >
        <DocumentTypeSelect
          value={selectedType}
          onValueChange={setSelectedType}
          disabled={disabled}
        />
        <button
          onClick={e => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          disabled={disabled}
          className="font-display border-border text-smoke hover:bg-sand hover:text-ink shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors disabled:opacity-40"
        >
          {disabled ? '…' : 'Upload file'}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.doc,.docx"
        className="hidden"
        onChange={e => {
          const file = e.target.files?.[0];
          if (file) {
            onUpload(file, selectedType);
            e.target.value = '';
          }
        }}
        aria-hidden="true"
      />
    </div>
  );
}
