import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Clock, Building2, CheckCircle2, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

type ApplicationStatus =
  | 'applied'
  | 'under_review'
  | 'assessment_scheduled'
  | 'interview_scheduled'
  | 'selected'
  | 'rejected'
  | 'withdrawn';

interface Application {
  id: number;
  drive_id: number;
  status: ApplicationStatus;
  applied_at: string;
  updated_at: string;
}

interface HistoryEntry {
  id: number;
  old_status: ApplicationStatus | null;
  new_status: ApplicationStatus;
  reason: string | null;
  changed_at: string;
}

const statusConfig: Record<ApplicationStatus, { label: string; className: string }> = {
  applied:               { label: 'Applied',               className: 'bg-blue-100 text-blue-800' },
  under_review:          { label: 'Under Review',          className: 'bg-amber-100 text-amber-800' },
  assessment_scheduled:  { label: 'Assessment Scheduled',  className: 'bg-purple-100 text-purple-800' },
  interview_scheduled:   { label: 'Interview Scheduled',   className: 'bg-indigo-100 text-indigo-800' },
  selected:              { label: 'Selected 🎉',            className: 'bg-green-100 text-green-800' },
  rejected:              { label: 'Not Shortlisted',       className: 'bg-red-100 text-red-800' },
  withdrawn:             { label: 'Withdrawn',             className: 'bg-slate-100 text-slate-600' },
};

const timelineSteps: ApplicationStatus[] = [
  'applied', 'under_review', 'assessment_scheduled', 'interview_scheduled', 'selected',
];

export default function Applications() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    fetch('http://localhost:8000/api/v1/applications/me', {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') ?? ''}` },
    })
      .then(res => res.json())
      .then(data => { setApplications(Array.isArray(data) ? data : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const openHistory = async (app: Application) => {
    setSelectedApp(app);
    const res = await fetch(`http://localhost:8000/api/v1/applications/${app.id}/history`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token') ?? ''}` },
    });
    const data = await res.json();
    setHistory(Array.isArray(data) ? data : []);
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center items-center gap-3 text-slate-500">
        <div className="h-5 w-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        Loading applications...
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Applications</h1>
        <p className="text-slate-500 mt-1">Track the status of your placement applications.</p>
      </div>

      {applications.length === 0 ? (
        <Card className="bg-slate-50 border-dashed text-center py-14">
          <CardContent className="text-slate-500">
            <FileText className="h-12 w-12 mx-auto mb-4 text-slate-300" />
            <p className="font-medium">No applications yet</p>
            <p className="text-sm mt-1">Browse open drives and submit your first application.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map(app => {
            const cfg = statusConfig[app.status] ?? { label: app.status, className: 'bg-slate-100 text-slate-600' };
            const stepIdx = timelineSteps.indexOf(app.status);

            return (
              <Card key={app.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                    {/* Left — icon + metadata */}
                    <div className="flex gap-4 items-center">
                      <div className="h-12 w-12 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                        <Building2 className="h-6 w-6" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-lg text-slate-900">Drive #{app.drive_id}</h3>
                        <div className="flex items-center gap-2 text-sm text-slate-500 mt-1">
                          <Clock className="h-3.5 w-3.5" />
                          Applied {new Date(app.applied_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        </div>
                      </div>
                    </div>

                    {/* Right — status badge + actions */}
                    <div className="flex flex-col items-end gap-2">
                      <Badge className={`${cfg.className} hover:${cfg.className} text-xs font-semibold px-3 py-1`}>
                        {cfg.label}
                      </Badge>
                      {app.status === 'selected' && (
                        <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> Offer letter pending
                        </span>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-xs text-indigo-600 h-auto p-0"
                        onClick={() => openHistory(app)}
                      >
                        View Timeline <ChevronRight className="h-3 w-3 ml-0.5" />
                      </Button>
                    </div>
                  </div>

                  {/* Progress bar for non-terminal states */}
                  {stepIdx >= 0 && app.status !== 'selected' && (
                    <div className="mt-5 pt-4 border-t">
                      <div className="flex items-center gap-1">
                        {timelineSteps.map((step, i) => {
                          const done = i <= stepIdx;
                          return (
                            <div key={step} className="flex-1 flex items-center gap-1">
                              <div className={`h-2 rounded-full flex-1 transition-colors ${done ? 'bg-indigo-500' : 'bg-slate-200'}`} />
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex justify-between mt-1.5 text-[10px] text-slate-400">
                        <span>Applied</span><span>Review</span><span>Assessment</span><span>Interview</span><span>Offer</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Status History Dialog */}
      <Dialog open={!!selectedApp} onOpenChange={() => setSelectedApp(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Application Timeline — Drive #{selectedApp?.drive_id}</DialogTitle>
          </DialogHeader>
          <div className="mt-4 space-y-3">
            {history.length === 0 && <p className="text-sm text-slate-500">No history available.</p>}
            {history.map((h, idx) => {
              const cfg = statusConfig[h.new_status] ?? { label: h.new_status, className: 'bg-slate-100 text-slate-600' };
              return (
                <div key={h.id} className="flex gap-3 items-start">
                  <div className="flex flex-col items-center">
                    <div className={`h-3 w-3 rounded-full mt-1 ${idx === history.length - 1 ? 'bg-indigo-500' : 'bg-slate-300'}`} />
                    {idx < history.length - 1 && <div className="w-px h-8 bg-slate-200 mt-1" />}
                  </div>
                  <div className="pb-2">
                    <Badge className={`${cfg.className} text-xs mb-1`}>{cfg.label}</Badge>
                    {h.reason && <p className="text-xs text-slate-500 mt-0.5">{h.reason}</p>}
                    <p className="text-xs text-slate-400 mt-1">
                      {new Date(h.changed_at).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
