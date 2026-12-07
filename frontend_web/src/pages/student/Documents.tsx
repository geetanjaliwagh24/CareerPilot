import { useState, useEffect, useRef } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Upload, FileText, Trash2, CheckCircle2, Clock, AlertCircle, Loader2 } from 'lucide-react';

interface Document {
  id: number;
  original_filename: string;
  document_type: string;
  status: 'uploaded' | 'processing' | 'indexed' | 'failed';
  is_public: boolean;
  uploaded_at: string;
  processed_at: string | null;
}

const statusConfig = {
  uploaded:   { label: 'Queued',     icon: Clock,          className: 'bg-slate-100 text-slate-700' },
  processing: { label: 'Processing', icon: Loader2,        className: 'bg-blue-100 text-blue-700' },
  indexed:    { label: 'Ready',      icon: CheckCircle2,   className: 'bg-green-100 text-green-700' },
  failed:     { label: 'Failed',     icon: AlertCircle,    className: 'bg-red-100 text-red-700' },
};

export default function Documents() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const token = localStorage.getItem('token') ?? '';
  const headers = { Authorization: `Bearer ${token}` };

  const fetchDocs = () => {
    fetch('http://localhost:8000/api/v1/documents/', { headers })
      .then(r => r.json())
      .then(data => setDocuments(Array.isArray(data) ? data : []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchDocs();
    // Poll every 5 seconds to catch processing → indexed status change
    const interval = setInterval(fetchDocs, 5000);
    return () => clearInterval(interval);
  }, []);

  const uploadFile = async (file: File) => {
    setUploading(true);
    const form = new FormData();
    form.append('file', file);
    form.append('document_type', 'resume');
    form.append('is_public', 'false');

    try {
      const res = await fetch('http://localhost:8000/api/v1/documents/upload', {
        method: 'POST',
        headers,
        body: form,
      });
      if (!res.ok) throw new Error('Upload failed');
      fetchDocs();
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) uploadFile(file);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) uploadFile(file);
  };

  const deleteDoc = async (id: number) => {
    await fetch(`http://localhost:8000/api/v1/documents/${id}`, { method: 'DELETE', headers });
    setDocuments(prev => prev.filter(d => d.id !== id));
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Documents</h1>
        <p className="text-slate-500 mt-1">Upload your resume. It will be processed and indexed for the AI assistant.</p>
      </div>

      {/* Upload Zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center gap-3 cursor-pointer transition-colors ${
          dragOver ? 'border-indigo-400 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
        }`}
      >
        <input ref={fileRef} type="file" className="hidden" accept=".pdf,.txt,.doc,.docx" onChange={handleFileChange} />
        {uploading ? (
          <Loader2 className="h-10 w-10 text-indigo-400 animate-spin" />
        ) : (
          <Upload className={`h-10 w-10 ${dragOver ? 'text-indigo-500' : 'text-slate-300'}`} />
        )}
        <div className="text-center">
          <p className="font-medium text-slate-700">{uploading ? 'Uploading...' : 'Drop your resume here or click to browse'}</p>
          <p className="text-sm text-slate-400 mt-1">PDF, Word, or TXT — up to 10 MB</p>
        </div>
      </div>

      {/* Document List */}
      {documents.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-semibold text-slate-700">Uploaded Documents</h2>
          {documents.map(doc => {
            const cfg = statusConfig[doc.status] ?? statusConfig.uploaded;
            const StatusIcon = cfg.icon;
            return (
              <Card key={doc.id} className="hover:shadow-sm transition-shadow">
                <CardContent className="p-4 flex items-center gap-4">
                  <div className="h-10 w-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-800 truncate">{doc.original_filename}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Uploaded {new Date(doc.uploaded_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {doc.processed_at && ` · Indexed ${new Date(doc.processed_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                    </p>
                  </div>

                  <Badge className={`${cfg.className} flex items-center gap-1 text-xs`}>
                    <StatusIcon className={`h-3 w-3 ${doc.status === 'processing' ? 'animate-spin' : ''}`} />
                    {cfg.label}
                  </Badge>

                  <button
                    onClick={() => deleteDoc(doc.id)}
                    className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded"
                    title="Delete document"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
