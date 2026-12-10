'use client';

import { useEffect, useState } from 'react';
import { FileText, TrendingUp, Loader2, Download } from 'lucide-react';
import { getDiscoverData, type DiscoverDocument } from '@/app/actions/discover';
import { getDocumentDownloadUrl } from '@/app/actions/download';

function SectionHeader({ icon: Icon, title, color }: { icon: React.ElementType; title: string; color: string }) {
  return (
    <div className="flex items-center gap-2 mb-3">
      <Icon size={16} className={color} />
      <h3 className="text-sm font-semibold text-gray-700 uppercase tracking-wide">{title}</h3>
    </div>
  );
}

function DocumentCard({ doc }: { doc: DiscoverDocument }) {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      const result = await getDocumentDownloadUrl(doc.id);
      if (result.error || !result.data) return;
      window.open(result.data, '_blank', 'noopener,noreferrer');
    } finally {
      setIsDownloading(false);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="block p-3 bg-white rounded-lg border border-gray-200 hover:border-teal-400 hover:shadow-md transition-all group">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <h4 className="text-sm font-medium text-gray-900 truncate group-hover:text-teal-700 transition-colors">
            {doc.title}
          </h4>
          <p className="text-xs text-gray-500 mt-1 truncate">
            {doc.module} • {doc.category}{doc.year ? ` • ${doc.year}` : ''}
          </p>
          <p className="text-xs text-gray-400 mt-0.5">
            {formatDate(doc.created_at)}
          </p>
        </div>
        <button
          onClick={handleDownload}
          disabled={isDownloading}
          className="shrink-0 p-1.5 rounded-md bg-teal-50 text-teal-600 hover:bg-teal-100 disabled:opacity-60 transition-colors"
          title="Download"
        >
          {isDownloading ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Download size={14} />
          )}
        </button>
      </div>
    </div>
  );
}

export default function DiscoverSection() {
  const [data, setData] = useState<{ recentDocuments: DiscoverDocument[]; trendingDocuments: DiscoverDocument[] }>({
    recentDocuments: [],
    trendingDocuments: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    getDiscoverData().then((result) => {
      if (cancelled) return;
      setIsLoading(false);
      if (result.error) {
        setError(result.error);
      } else if (result.data) {
        setData(result.data);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  if (isLoading) {
    return (
      <div className="mt-8 flex items-center justify-center py-12">
        <Loader2 className="animate-spin text-teal-600" size={32} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-600">Failed to load discover content: {error}</p>
      </div>
    );
  }

  const hasNoData = data.recentDocuments.length === 0 && data.trendingDocuments.length === 0;

  if (hasNoData) {
    return (
      <div className="mt-8 p-8 text-center">
        <FileText size={48} className="mx-auto text-gray-300 mb-3" />
        <h3 className="text-lg font-medium text-gray-600 mb-2">No documents yet</h3>
        <p className="text-sm text-gray-500">
          Start by uploading your first document using the upload button in the sidebar.
        </p>
      </div>
    );
  }

  return (
    <div className="mt-8 space-y-6">
      {/* Recently Added Documents */}
      {data.recentDocuments.length > 0 && (
        <div>
          <SectionHeader icon={FileText} title="Recently Added" color="text-teal-600" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.recentDocuments.slice(0, 4).map((doc) => (
              <DocumentCard key={doc.id} doc={doc} />
            ))}
          </div>
        </div>
      )}

      {/* Trending Now */}
      {data.trendingDocuments.length > 0 && (
        <div>
          <SectionHeader icon={TrendingUp} title="Trending Now" color="text-rose-500" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {data.trendingDocuments.slice(0, 4).map((doc) => (
              <DocumentCard key={doc.id} doc={doc} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
