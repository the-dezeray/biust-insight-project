'use client';

import { ExternalLink, FileWarning } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface DocumentPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string | null;
  title: string;
  /** Whether the browser can render this file type inline (PDF only for now). */
  previewable?: boolean;
}

export function DocumentPreviewDialog({
  open,
  onOpenChange,
  url,
  title,
  previewable = true,
}: DocumentPreviewDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl w-[95vw] p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 pr-12 border-b border-gray-200">
          <DialogTitle className="text-base font-semibold text-gray-900 truncate">
            {title}
          </DialogTitle>
        </DialogHeader>

        {!url ? (
          <div className="h-64 flex items-center justify-center text-sm text-gray-500">
            Preparing preview…
          </div>
        ) : previewable ? (
          <iframe
            src={url}
            title={title}
            className="w-full h-[75vh] bg-gray-100"
          />
        ) : (
          <div className="h-48 flex flex-col items-center justify-center gap-3 text-center px-6">
            <FileWarning size={32} className="text-gray-400" />
            <p className="text-sm text-gray-600">
              Inline preview isn't available for this file type. Open it in a new tab instead.
            </p>
          </div>
        )}

        <div className="p-3 border-t border-gray-200 flex justify-end">
          <a
            href={url ?? '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800 disabled:opacity-50"
            aria-disabled={!url}
          >
            <ExternalLink size={14} />
            Open in new tab
          </a>
        </div>
      </DialogContent>
    </Dialog>
  );
}
