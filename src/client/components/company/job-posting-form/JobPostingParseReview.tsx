import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';

interface JobPostingParseReviewProps {
  metadata: Record<string, 'parsed' | 'missing'>;
  parsedData: any;
}

const FIELD_LABELS: Record<string, string> = {
  title: 'Title',
  description: 'Description',
  location: 'Location',
  contractType: 'Contract type',
  workArrangement: 'Work arrangement',
  jobField: 'Category',
  seniorityLevel: 'Seniority level',
  salaryMin: 'Salary Min',
  salaryMax: 'Salary Max',
  currency: 'Currency',
  salaryPeriod: 'Salary Period',
  benefits: 'Benefits',
  startDate: 'Start date',
};

export function JobPostingParseReview({ metadata, parsedData }: JobPostingParseReviewProps) {
  const [showParsed, setShowParsed] = useState(false);

  const fields = Object.entries(metadata).map(([key, status]) => ({
    key,
    status,
    label: FIELD_LABELS[key] || key,
    value: parsedData[key]
  }));

  const parsedFields = fields.filter(f => f.status === 'parsed');
  const missingFields = fields.filter(f => f.status === 'missing');

  return (
    <Card className="bg-[#1C1C1C] text-white border-border h-fit rounded-lg border mb-6">
      <CardContent className="p-5">
        <h3 className="font-display text-lg leading-snug font-semibold tracking-tight text-white mb-4">
          Parse review
        </h3>
        
        <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2" style={{ scrollbarWidth: 'thin' }}>
          {parsedFields.length > 0 && (
            <div className="border border-green-900/50 bg-green-900/10 rounded-lg p-3">
              <button 
                type="button"
                onClick={() => setShowParsed(!showParsed)}
                className="w-full flex items-center justify-between text-sm font-medium text-green-400"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{parsedFields.length} fields successfully detected</span>
                </div>
                {showParsed ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              </button>
              
              {showParsed && (
                <div className="mt-4 space-y-3 border-t border-green-900/30 pt-3">
                  {parsedFields.map((field) => (
                    <div key={field.key} className="flex items-start gap-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-green-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-xs font-medium text-gray-200">{field.label}</p>
                        <p className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">
                          {typeof field.value === 'object' ? JSON.stringify(field.value) : field.value?.toString() || 'Parsed'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {missingFields.map((field) => (
            <div key={field.key} className="flex items-start gap-3 pb-3 border-b border-gray-800 last:border-0 last:pb-0">
              <div className="bg-yellow-900/50 p-1 rounded mt-0.5 shrink-0">
                <AlertTriangle className="h-4 w-4 text-yellow-500" />
              </div>
              <div>
                <p className="text-sm font-medium">{field.label} not found</p>
                <p className="text-xs text-gray-400 mt-1">
                  No {field.label.toLowerCase()} data in the source PDF. Enter manually.
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
