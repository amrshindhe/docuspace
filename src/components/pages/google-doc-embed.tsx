"use client";

import { useState } from "react";
import { ExternalLink, RefreshCw, AlertTriangle, Eye } from "lucide-react";
import { getEmbedUrl, getViewUrl, docTypeLabel } from "@/lib/utils";

interface Props {
  docId: string;
  docType: "doc" | "sheet" | "slides";
  title: string;
}

export function GoogleDocEmbed({ docId, docType, title }: Props) {
  const [key, setKey] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  const embedUrl = getEmbedUrl(docId, docType);
  const viewUrl = getViewUrl(docId, docType);

  const handleRefresh = () => {
    setLoaded(false);
    setError(false);
    setKey((k) => k + 1);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Embed toolbar */}
      <div className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-100 bg-gray-50 flex-shrink-0">
        <span className="text-xs text-gray-500 font-medium">
          {docTypeLabel(docType)} — embedded view
        </span>
        <div className="flex-1" />
        <button
          onClick={handleRefresh}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-200 transition-colors"
          title="Refresh embed"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Refresh
        </button>
        <a
          href={viewUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 text-xs text-brand-500 hover:text-brand-600 px-2 py-1 rounded hover:bg-blue-50 transition-colors font-medium"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          Open in Google
        </a>
      </div>

      {/* Iframe */}
      <div className="relative flex-1 min-h-[500px]">
        {!loaded && !error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <div className="text-center">
              <div className="w-10 h-10 border-4 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-gray-500">Loading {docTypeLabel(docType)}...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50">
            <div className="text-center max-w-sm px-6">
              <AlertTriangle className="w-10 h-10 text-amber-500 mx-auto mb-3" />
              <h3 className="font-semibold text-gray-800 mb-2">
                Unable to embed document
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                The document may be set to private. Make sure it&apos;s shared with
                &quot;Anyone with the link&quot; in Google Docs.
              </p>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={handleRefresh}
                  className="flex items-center gap-1.5 px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <RefreshCw className="w-4 h-4" />
                  Retry
                </button>
                <a
                  href={viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-4 py-2 bg-brand-500 text-white rounded-lg text-sm hover:bg-brand-600 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Open in Google
                </a>
              </div>
            </div>
          </div>
        )}

        <iframe
          key={key}
          src={embedUrl}
          title={title}
          className="w-full h-full border-0"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          allow="clipboard-read; clipboard-write"
          style={{ minHeight: "calc(100vh - 200px)" }}
        />
      </div>
    </div>
  );
}
