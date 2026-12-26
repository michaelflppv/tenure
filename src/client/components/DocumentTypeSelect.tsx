/**
 * @fileoverview Controlled document-type select shared across upload surfaces.
 */

import { DocumentType, DOCUMENT_TYPE_LABELS } from '@/models/application';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface DocumentTypeSelectProps {
  value: DocumentType;
  onValueChange: (type: DocumentType) => void;
  disabled?: boolean;
}

/** Controlled select populated with all {@link DocumentType} values and their display labels. */
export function DocumentTypeSelect({ value, onValueChange, disabled }: DocumentTypeSelectProps) {
  return (
    <Select value={value} onValueChange={v => onValueChange(v as DocumentType)} disabled={disabled}>
      <SelectTrigger className="flex-1 rounded-lg">
        <SelectValue>{DOCUMENT_TYPE_LABELS[value]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        {Object.values(DocumentType).map(type => (
          <SelectItem key={type} value={type}>
            {DOCUMENT_TYPE_LABELS[type]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
