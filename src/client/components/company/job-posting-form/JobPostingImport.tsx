import { useState, useRef } from 'react';
import { UploadCloud, CheckCircle2, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useParseJobPosting } from '@/hooks/useJobPosting';
import { toast } from 'sonner';

interface JobPostingImportProps {
  onParsed: (data: any) => void;
}

export function JobPostingImport({ onParsed }: JobPostingImportProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const parsePosting = useParseJobPosting();

  const handleFileSelect = async (file: File) => {
    if (file.type !== 'application/pdf') {
      toast.error('Please upload a valid PDF file.');
      return;
    }
    
    setSelectedFile(file);
    
    parsePosting.mutate(file, {
      onSuccess: (data) => {
        toast.success('Job posting parsed successfully.');
        onParsed(data);
      },
      onError: (err: any) => {
        console.error(err);
        toast.error('Failed to parse the job posting. Please check the file and try again.');
        setSelectedFile(null);
      }
    });
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="w-full">
      <div 
        className={cn(
          "border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center text-center transition-colors cursor-pointer",
          isDragging ? "border-primary bg-primary/5" : "border-border hover:bg-muted/50",
          parsePosting.isPending && "pointer-events-none opacity-80"
        )}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={() => !parsePosting.isPending && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          accept="application/pdf" 
          className="hidden" 
          ref={fileInputRef}
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              handleFileSelect(e.target.files[0]);
            }
          }}
        />

        {parsePosting.isPending ? (
          <div className="flex flex-col items-center space-y-4">
            <Loader2 className="h-10 w-10 text-primary animate-spin" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-ink">Parsing your document...</p>
              <p className="text-xs text-smoke">This may take a few seconds.</p>
            </div>
          </div>
        ) : selectedFile ? (
          <div className="flex flex-col items-center space-y-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <CheckCircle2 className="h-8 w-8 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-ink">{selectedFile.name}</p>
              <p className="text-xs text-smoke">File uploaded. Processing...</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4">
            <div className="bg-muted p-3 rounded-full">
              <UploadCloud className="h-8 w-8 text-smoke" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-ink">Click to upload or drag and drop</p>
              <p className="text-xs text-smoke">PDF (max. 10MB)</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
