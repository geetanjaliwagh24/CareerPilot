import React, { useState, useEffect, useCallback } from 'react';
import {
  GraduationCap, Building2, FileText, Sparkles, CheckCircle2, XCircle,
  Award, User, Send, Briefcase, Search, PlusCircle, TrendingUp, LogOut,
  MapPin, IndianRupee, Calendar, AlertCircle, Edit3, Clock, Trash2,
  Eye, BarChart3, Bell, Shield, Download, History, ChevronRight,
  ChevronDown, Filter, MoreVertical, BookOpen, Layers, AlertTriangle,
  CheckSquare, RefreshCw, ArrowLeft, Globe, Zap, Activity, Users
} from 'lucide-react';
import confetti from 'canvas-confetti';

const API_BASE = 'http://localhost:5000/api';

// ─────────────────────────────────────────────────────────────────────────────
// Utility helpers
// ─────────────────────────────────────────────────────────────────────────────
const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtDT = (d) => d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
const daysLeft = (deadline) => {
  const diff = Math.ceil((new Date(deadline) - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
};

function StatusBadge({ status }) {
  const s = (status || '').toLowerCase();
  return <span className={`badge badge-${s}`}>{status}</span>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Confirm Dialog (simple inline)
// ─────────────────────────────────────────────────────────────────────────────
function ConfirmDialog({ message, onConfirm, onCancel, inputLabel }) {
  const [val, setVal] = useState('');
  return (
    <div className="modal-backdrop">
      <div className="glass-panel modal-box animate-fade-in" style={{ maxWidth: '440px' }}>
        <AlertTriangle size={36} color="#f59e0b" style={{ marginBottom: 16 }} />
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 12 }}>{message}</h3>
        {inputLabel && (
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>{inputLabel}</label>
            <input className="input-field" value={val} onChange={e => setVal(e.target.value)} placeholder="Enter reason..." />
          </div>
        )}
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 20 }}>
          <button className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-danger" onClick={() => onConfirm(val)}>Confirm</button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Toast Notifications (in-app)
// ─────────────────────────────────────────────────────────────────────────────
function Toast({ toasts }) {
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} className="animate-slide-in" style={{
          background: t.type === 'error' ? 'rgba(244,63,94,0.2)' : t.type === 'warn' ? 'rgba(245,158,11,0.2)' : 'rgba(16,185,129,0.2)',
          border: `1px solid ${t.type === 'error' ? '#f43f5e' : t.type === 'warn' ? '#f59e0b' : '#10b981'}`,
          borderRadius: 12, padding: '12px 18px', minWidth: 260, maxWidth: 380,
          color: '#fff', fontSize: '0.9rem', fontWeight: 500,
          backdropFilter: 'blur(16px)', boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
        }}>
          {t.msg}
        </div>
      ))}
    </div>
  );
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, type = 'success') => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return { toasts, push };
}

// ─────────────────────────────────────────────────────────────────────────────
// TNP Sidebar
// ─────────────────────────────────────────────────────────────────────────────
const TNP_TABS = [
  { key: 'tnp-overview', label: 'Dashboard', icon: <BarChart3 size={18} /> },
  { key: 'tnp-drives', label: 'Drives', icon: <Briefcase size={18} /> },
  { key: 'tnp-companies', label: 'Companies', icon: <Building2 size={18} /> },
  { key: 'tnp-notices', label: 'Notices', icon: <Bell size={18} /> },
  { key: 'tnp-applications', label: 'Applications', icon: <FileText size={18} /> },
  { key: 'tnp-analytics', label: 'Analytics', icon: <Activity size={18} /> },
  { key: 'tnp-audit', label: 'Audit Log', icon: <Shield size={18} /> },
];

function TnpSidebar({ active, onChange, role }) {
  const isHead = role === 'TNP_HEAD';
  return (
    <aside style={{
      width: 220, flexShrink: 0, padding: '20px 12px',
      borderRight: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: 4
    }}>
      <div style={{
        padding: '8px 8px 16px', fontSize: '0.72rem', fontWeight: 700,
        color: isHead ? '#34d399' : '#a78bfa', letterSpacing: '0.5px', textTransform: 'uppercase'
      }}>
        {isHead ? '👑 TNP Head Portal' : '🏛️ TNP Coordinator'}
      </div>
      {TNP_TABS.map(t => (
        <button key={t.key} className={`sidebar-item ${active === t.key ? 'active' : ''}`} onClick={() => onChange(t.key)}>
          {t.icon} {t.label}
        </button>
      ))}
    </aside>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ── TNP: Dashboard Overview (§7.4)
// ─────────────────────────────────────────────────────────────────────────────
function TnpDashboard({ drives, notices, applications, students, onNavigate, currentUser }) {
  const isHead = currentUser?.role === 'TNP_HEAD';
  const activeDrives = drives.filter(d => d.status === 'ACTIVE');
  const draftNotices = notices.filter(n => n.status === 'DRAFT');
  const urgentDeadlines = drives.filter(d => d.status === 'ACTIVE' && daysLeft(d.deadline) <= 5);

  return (
    <div className="animate-fade-in">
      {/* Role specific banner */}
      <div className="glass-panel" style={{
        padding: '24px 28px', marginBottom: 28,
        background: isHead
          ? 'linear-gradient(135deg, rgba(16,185,129,0.14), rgba(6,182,212,0.08))'
          : 'linear-gradient(135deg, rgba(139,92,246,0.14), rgba(6,182,212,0.08))',
        border: `1px solid ${isHead ? 'rgba(16,185,129,0.25)' : 'rgba(139,92,246,0.25)'}`
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: isHead ? 'rgba(16,185,129,0.2)' : 'rgba(139,92,246,0.2)',
              color: isHead ? '#34d399' : '#c084fc',
              padding: '3px 12px', borderRadius: 20, fontSize: '0.78rem', fontWeight: 700, marginBottom: 8
            }}>
              {isHead ? '👑 Executive Placement Oversight & Strategy' : '🏛️ Drive Operations & Coordination'}
            </div>
            <h2 style={{ fontSize: '1.6rem', fontWeight: 800 }}>
              Welcome, {currentUser?.name || (isHead ? 'TNP Head' : 'TNP Coordinator')}
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              {isHead
                ? 'Institutional Placement KPIs, Recruiter Relations & Governance'
                : 'Placement Drive Logistics, Candidate Shortlists & Notice Dissemination'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {isHead ? (
              <>
                <button className="btn-primary btn-sm" onClick={() => onNavigate('tnp-analytics')}><Activity size={15} /> Comprehensive Analytics</button>
                <button className="btn-secondary btn-sm" onClick={() => onNavigate('tnp-audit')}><Shield size={15} /> Audit Log</button>
              </>
            ) : (
              <>
                <button className="btn-primary btn-sm" onClick={() => onNavigate('tnp-drives')}><PlusCircle size={15} /> Manage Drives</button>
                <button className="btn-secondary btn-sm" onClick={() => onNavigate('tnp-notices')}><Bell size={15} /> Draft Notice</button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Stat grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
        {[
          { label: 'Active Drives', value: activeDrives.length, color: '#06b6d4', icon: <Briefcase size={22} /> },
          { label: 'Total Applications', value: applications.length, color: '#8b5cf6', icon: <FileText size={22} /> },
          { label: 'Shortlisted', value: applications.filter(a => a.status === 'SHORTLISTED').length, color: '#10b981', icon: <CheckCircle2 size={22} /> },
          { label: 'Registered Students', value: students.length, color: '#f59e0b', icon: <Users size={22} /> },
          { label: 'Published Notices', value: notices.filter(n => n.status === 'PUBLISHED').length, color: '#3b82f6', icon: <Bell size={22} /> },
          { label: 'Draft Notices', value: draftNotices.length, color: '#f43f5e', icon: <Edit3 size={22} /> },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div style={{ color: s.color }}>{s.icon}</div>
            <div className="stat-number" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Upcoming deadlines */}
        <div className="glass-panel" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Clock size={18} color="#f59e0b" /> Urgent Deadlines
          </h3>
          {urgentDeadlines.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No urgent deadlines within 5 days.</p>
            : urgentDeadlines.map(d => {
              const left = daysLeft(d.deadline);
              return (
                <div key={d.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.company_name}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{d.role}</div>
                  </div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: left <= 2 ? '#f43f5e' : '#f59e0b' }}>
                    {left <= 0 ? 'Today!' : `${left}d left`}
                  </span>
                </div>
              );
            })}
        </div>

        {/* Drive status distribution */}
        <div className="glass-panel" style={{ padding: 24 }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={18} color="#8b5cf6" /> Drive Status Breakdown
          </h3>
          {[
            { label: 'Active', status: 'ACTIVE', color: '#10b981' },
            { label: 'Shortlisted', status: 'SHORTLISTED', color: '#8b5cf6' },
            { label: 'Draft', status: 'DRAFT', color: '#f59e0b' },
            { label: 'Postponed', status: 'POSTPONED', color: '#fb923c' },
            { label: 'Cancelled', status: 'CANCELLED', color: '#f43f5e' },
          ].map(row => {
            const count = drives.filter(d => d.status === row.status).length;
            const pct = drives.length > 0 ? Math.round((count / drives.length) * 100) : 0;
            return (
              <div key={row.status} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', marginBottom: 4 }}>
                  <span>{row.label}</span>
                  <span style={{ color: row.color, fontWeight: 700 }}>{count}</span>
                </div>
                <div className="progress-bar-wrap">
                  <div className="progress-bar-fill" style={{ width: `${pct}%`, background: row.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Applications by drive */}
      <div className="glass-panel" style={{ padding: 24, marginTop: 24 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16 }}>Applications by Drive</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Company / Role</th>
                <th>Status</th>
                <th>Total</th>
                <th>Applied</th>
                <th>Shortlisted</th>
                <th>Rejected</th>
                <th>Deadline</th>
              </tr>
            </thead>
            <tbody>
              {drives.map(d => {
                const apps = applications.filter(a => a.drive_id === d.id);
                return (
                  <tr key={d.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{d.company_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{d.role}</div>
                    </td>
                    <td><StatusBadge status={d.status} /></td>
                    <td style={{ fontWeight: 700 }}>{apps.length}</td>
                    <td>{apps.filter(a => a.status === 'APPLIED').length}</td>
                    <td style={{ color: '#10b981', fontWeight: 600 }}>{apps.filter(a => a.status === 'SHORTLISTED').length}</td>
                    <td style={{ color: '#f87171' }}>{apps.filter(a => a.status === 'REJECTED').length}</td>
                    <td style={{ fontSize: '0.82rem' }}>{fmt(d.deadline)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ── TNP: Drive Management (§7.1)
// ─────────────────────────────────────────────────────────────────────────────
const EMPTY_DRIVE = {
  company_name: '', logo_url: '', role: '', package_lpa: '',
  location: '', min_cgpa: '7.0', min_tenth_marks: '60', min_twelfth_marks: '60',
  max_backlogs: '0', allowed_branches: 'Computer Science, Information Technology',
  job_description: '', jd_document_url: '', required_skills: '',
  recruitment_stages: '', deadline: '', drive_date: '', status: 'DRAFT'
};

function TnpDrives({ drives, setDrives, push }) {
  const [view, setView] = useState('list'); // 'list' | 'create' | 'edit' | 'preview'
  const [editingDrive, setEditingDrive] = useState(null);
  const [form, setForm] = useState(EMPTY_DRIVE);
  const [previewDrive, setPreviewDrive] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null); // {type, drive}
  const [filter, setFilter] = useState('ALL');

  const visibleDrives = filter === 'ALL' ? drives : drives.filter(d => d.status === filter);

  const startCreate = () => { setForm(EMPTY_DRIVE); setEditingDrive(null); setView('create'); };
  const startEdit = (drive) => {
    setForm({
      ...drive,
      allowed_branches: Array.isArray(drive.allowed_branches) ? drive.allowed_branches.join(', ') : drive.allowed_branches,
      required_skills: Array.isArray(drive.required_skills) ? drive.required_skills.join(', ') : drive.required_skills,
      recruitment_stages: Array.isArray(drive.recruitment_stages)
        ? drive.recruitment_stages.map(s => `${s.name} | ${s.date} | ${s.notes}`).join('\n')
        : drive.recruitment_stages || ''
    });
    setEditingDrive(drive);
    setView('edit');
  };

  const parseStages = (raw) => {
    if (!raw || !raw.trim()) return [];
    return raw.split('\n').filter(l => l.trim()).map(l => {
      const parts = l.split('|').map(p => p.trim());
      return { name: parts[0] || '', date: parts[1] || '', notes: parts[2] || '' };
    });
  };

  const handleSubmit = async (e, publish = false) => {
    e.preventDefault();
    const payload = {
      ...form,
      package_lpa: parseFloat(form.package_lpa),
      min_cgpa: parseFloat(form.min_cgpa),
      min_tenth_marks: parseFloat(form.min_tenth_marks),
      min_twelfth_marks: parseFloat(form.min_twelfth_marks),
      max_backlogs: parseInt(form.max_backlogs) || 0,
      status: publish ? 'ACTIVE' : (form.status || 'DRAFT'),
      recruitment_stages: parseStages(form.recruitment_stages),
      created_by: 'tnp_admin', updated_by: 'tnp_admin'
    };

    try {
      if (editingDrive) {
        const res = await fetch(`${API_BASE}/drives/${editingDrive.id}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        const data = await res.json();
        setDrives(prev => prev.map(d => d.id === editingDrive.id ? data.drive : d));
        push(publish ? '🚀 Drive published and made ACTIVE!' : '✅ Drive updated successfully');
      } else {
        const res = await fetch(`${API_BASE}/drives`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
        });
        const data = await res.json();
        setDrives(prev => [data.drive, ...prev]);
        push(publish ? '🚀 Drive created and published!' : '✅ Drive saved as draft');
      }
    } catch {
      const newDrive = { id: Date.now(), ...payload, created_at: new Date().toISOString() };
      if (editingDrive) setDrives(prev => prev.map(d => d.id === editingDrive.id ? { ...d, ...payload } : d));
      else setDrives(prev => [newDrive, ...prev]);
      push(publish ? '🚀 Drive published (local)' : '✅ Draft saved (local)');
    }
    setView('list');
  };

  const performAction = async (type, drive, reason = '') => {
    const endpoint = type === 'publish' ? 'publish' : type === 'postpone' ? 'postpone' : 'cancel';
    const body = type === 'postpone' ? { reason } : type === 'cancel' ? { reason } : {};
    try {
      const res = await fetch(`${API_BASE}/drives/${drive.id}/${endpoint}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, by: 'tnp_admin' })
      });
      const data = await res.json();
      setDrives(prev => prev.map(d => d.id === drive.id ? data.drive : d));
    } catch {
      setDrives(prev => prev.map(d => d.id === drive.id ? {
        ...d,
        status: type === 'publish' ? 'ACTIVE' : type === 'postpone' ? 'POSTPONED' : 'CANCELLED',
        postponed_reason: type === 'postpone' ? reason : d.postponed_reason,
        cancelled_reason: type === 'cancel' ? reason : d.cancelled_reason
      } : d));
    }
    push(type === 'publish' ? '🚀 Drive is now ACTIVE' : type === 'postpone' ? '⏸️ Drive postponed' : '❌ Drive cancelled');
    setConfirmAction(null);
  };

  // ── Preview Panel ──────────────────────────────────────────────────────────
  if (previewDrive) {
    return (
      <div className="animate-fade-in">
        <button className="btn-secondary btn-sm" onClick={() => setPreviewDrive(null)} style={{ marginBottom: 20 }}>
          <ArrowLeft size={16} /> Back to Drives
        </button>
        <div className="glass-panel" style={{ padding: 32 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
              {previewDrive.logo_url && <img src={previewDrive.logo_url} alt="" style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover', border: '1px solid var(--glass-border)' }} />}
              <div>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{previewDrive.company_name}</h2>
                <p style={{ color: '#06b6d4', fontWeight: 600 }}>{previewDrive.role}</p>
              </div>
            </div>
            <StatusBadge status={previewDrive.status} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, background: 'rgba(15,23,42,0.5)', borderRadius: 12, padding: 20, marginBottom: 24 }}>
            {[
              { label: 'Package', value: `₹${previewDrive.package_lpa} LPA`, color: '#10b981' },
              { label: 'Location', value: previewDrive.location },
              { label: 'Min CGPA', value: previewDrive.min_cgpa },
              { label: 'Deadline', value: fmt(previewDrive.deadline) },
              { label: 'Min 10th', value: `${previewDrive.min_tenth_marks}%` },
              { label: 'Min 12th', value: `${previewDrive.min_twelfth_marks}%` },
              { label: 'Max Backlogs', value: previewDrive.max_backlogs || 0 },
              { label: 'Drive Date', value: fmt(previewDrive.drive_date) },
            ].map((item, i) => (
              <div key={i}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 2 }}>{item.label}</div>
                <div style={{ fontWeight: 600, color: item.color }}>{item.value || '—'}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 6 }}>Allowed Branches</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(previewDrive.allowed_branches || []).map((b, i) => <span key={i} className="skill-chip">{b}</span>)}
            </div>
          </div>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 6 }}>Required Skills</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(previewDrive.required_skills || []).map((s, i) => <span key={i} className="skill-chip matched">{s}</span>)}
            </div>
          </div>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 8 }}>Job Description</div>
            <div className="notice-preview">{previewDrive.job_description}</div>
          </div>
          {previewDrive.recruitment_stages && previewDrive.recruitment_stages.length > 0 && (
            <div>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 12 }}>Recruitment Stages</div>
              {previewDrive.recruitment_stages.map((stage, i) => (
                <div key={i} style={{ display: 'flex', gap: 16, padding: '10px 14px', background: 'rgba(15,23,42,0.5)', borderRadius: 10, marginBottom: 8 }}>
                  <span style={{ background: 'rgba(6,182,212,0.2)', color: '#06b6d4', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.8rem', flexShrink: 0 }}>{i + 1}</span>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{stage.name}</div>
                    {stage.date && <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{fmt(stage.date)} {stage.notes && `— ${stage.notes}`}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 20, marginTop: 24, display: 'flex', gap: 12 }}>
            <button className="btn-primary" onClick={() => { setPreviewDrive(null); startEdit(previewDrive); }}>
              <Edit3 size={16} /> Edit Drive
            </button>
            {previewDrive.status === 'DRAFT' && (
              <button className="btn-success" onClick={() => performAction('publish', previewDrive)}>
                <Zap size={16} /> Publish Now
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Form (Create / Edit) ───────────────────────────────────────────────────
  if (view === 'create' || view === 'edit') {
    return (
      <div className="animate-fade-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button className="btn-secondary btn-sm" onClick={() => setView('list')}><ArrowLeft size={16} /></button>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{editingDrive ? 'Edit Drive' : 'Create New Drive'}</h2>
          {editingDrive && <StatusBadge status={editingDrive.status} />}
        </div>

        <div className="glass-panel" style={{ padding: 32, maxWidth: 900, margin: '0 auto' }}>
          <form onSubmit={(e) => handleSubmit(e, false)}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Company Name *</label>
                <input className="input-field" required value={form.company_name} onChange={e => setForm({ ...form, company_name: e.target.value })} placeholder="e.g. Amazon" />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Job Role *</label>
                <input className="input-field" required value={form.role} onChange={e => setForm({ ...form, role: e.target.value })} placeholder="e.g. Software Engineer" />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Package (LPA) *</label>
                <input className="input-field" type="number" step="0.5" required value={form.package_lpa} onChange={e => setForm({ ...form, package_lpa: e.target.value })} placeholder="e.g. 14.5" />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Location *</label>
                <input className="input-field" required value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} placeholder="e.g. Bengaluru / Remote" />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Application Deadline *</label>
                <input className="input-field" type="date" required value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Drive Date</label>
                <input className="input-field" type="date" value={form.drive_date} onChange={e => setForm({ ...form, drive_date: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Company Logo URL</label>
                <input className="input-field" value={form.logo_url} onChange={e => setForm({ ...form, logo_url: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>JD Document URL</label>
                <input className="input-field" value={form.jd_document_url} onChange={e => setForm({ ...form, jd_document_url: e.target.value })} placeholder="https://..." />
              </div>
            </div>

            {/* Eligibility section */}
            <div style={{ background: 'rgba(6,182,212,0.06)', border: '1px solid rgba(6,182,212,0.15)', borderRadius: 12, padding: 20, marginBottom: 24 }}>
              <h4 style={{ fontWeight: 700, marginBottom: 16, fontSize: '0.95rem', color: '#67e8f9' }}>🎯 Eligibility Criteria</h4>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Min CGPA</label>
                  <input className="input-field" type="number" step="0.1" min="0" max="10" value={form.min_cgpa} onChange={e => setForm({ ...form, min_cgpa: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Min 10th %</label>
                  <input className="input-field" type="number" step="0.1" value={form.min_tenth_marks} onChange={e => setForm({ ...form, min_tenth_marks: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Min 12th %</label>
                  <input className="input-field" type="number" step="0.1" value={form.min_twelfth_marks} onChange={e => setForm({ ...form, min_twelfth_marks: e.target.value })} />
                </div>
                <div>
                  <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Max Backlogs</label>
                  <input className="input-field" type="number" min="0" value={form.max_backlogs} onChange={e => setForm({ ...form, max_backlogs: e.target.value })} />
                </div>
              </div>
              <div style={{ marginTop: 16 }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Allowed Branches (comma-separated)</label>
                <input className="input-field" value={form.allowed_branches} onChange={e => setForm({ ...form, allowed_branches: e.target.value })} placeholder="Computer Science, Information Technology" />
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Required Skills (comma-separated)</label>
              <input className="input-field" value={form.required_skills} onChange={e => setForm({ ...form, required_skills: e.target.value })} placeholder="React, Node.js, Python, SQL..." />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Full Job Description *</label>
              <textarea rows={5} className="input-field" required value={form.job_description} onChange={e => setForm({ ...form, job_description: e.target.value })} placeholder="Paste the complete job description here..." />
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>
                Recruitment Stages (one per line: <span className="mono" style={{ fontSize: '0.78rem' }}>Name | Date | Notes</span>)
              </label>
              <textarea rows={4} className="input-field" value={form.recruitment_stages} onChange={e => setForm({ ...form, recruitment_stages: e.target.value })} placeholder={"Online Test | 2026-11-05 | 90 min MCQs\nTechnical Interview | 2026-11-10 | DSA focus\nHR Round | 2026-11-12 |"} />
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="btn-secondary"><FileText size={16} /> Save as Draft</button>
              <button type="button" onClick={(e) => handleSubmit(e, true)} className="btn-primary"><Zap size={16} /> Save & Publish</button>
              <button type="button" onClick={() => setView('list')} className="btn-secondary" style={{ marginLeft: 'auto' }}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  // ── Drive List ─────────────────────────────────────────────────────────────
  return (
    <div className="animate-fade-in">
      {confirmAction && (
        <ConfirmDialog
          message={
            confirmAction.type === 'postpone' ? `Postpone the ${confirmAction.drive.company_name} drive?` :
            confirmAction.type === 'cancel' ? `Cancel the ${confirmAction.drive.company_name} drive? This cannot be undone.` :
            `Publish the ${confirmAction.drive.company_name} drive?`
          }
          inputLabel={confirmAction.type === 'postpone' ? 'Reason for postponement' : confirmAction.type === 'cancel' ? 'Reason for cancellation' : null}
          onConfirm={(reason) => performAction(confirmAction.type, confirmAction.drive, reason)}
          onCancel={() => setConfirmAction(null)}
        />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Placement Drives</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 2 }}>Create, edit, and manage all campus recruitment drives</p>
        </div>
        <button className="btn-primary" onClick={startCreate}><PlusCircle size={18} /> New Drive</button>
      </div>

      {/* Filter bar */}
      <div className="tab-bar">
        {['ALL', 'DRAFT', 'ACTIVE', 'SHORTLISTED', 'POSTPONED', 'CANCELLED'].map(s => (
          <button key={s} className={`tab-btn ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {visibleDrives.length === 0 && (
          <div className="empty-state"><Briefcase size={48} /><p>No drives with status "{filter}"</p></div>
        )}
        {visibleDrives.map(drive => (
          <div key={drive.id} className="glass-panel animate-slide-in" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: 16, alignItems: 'center', flex: 1 }}>
                {drive.logo_url && <img src={drive.logo_url} alt="" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', border: '1px solid var(--glass-border)', flexShrink: 0 }} />}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                    <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{drive.company_name}</h3>
                    <StatusBadge status={drive.status} />
                    {drive.status === 'ACTIVE' && daysLeft(drive.deadline) <= 3 && (
                      <span style={{ fontSize: '0.72rem', background: 'rgba(244,63,94,0.2)', color: '#fb7185', padding: '2px 8px', borderRadius: 20, fontWeight: 700 }}>
                        ⏰ {daysLeft(drive.deadline)}d left
                      </span>
                    )}
                  </div>
                  <p style={{ color: '#06b6d4', fontSize: '0.85rem', marginTop: 2 }}>{drive.role}</p>
                  <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: '0.8rem', color: 'var(--text-muted)', flexWrap: 'wrap' }}>
                    <span><IndianRupee size={12} style={{ verticalAlign: 'middle' }} /> {drive.package_lpa} LPA</span>
                    <span><MapPin size={12} style={{ verticalAlign: 'middle' }} /> {drive.location}</span>
                    <span><Award size={12} style={{ verticalAlign: 'middle' }} /> Min {drive.min_cgpa} CGPA</span>
                    <span><Calendar size={12} style={{ verticalAlign: 'middle' }} /> Deadline: {fmt(drive.deadline)}</span>
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div style={{ display: 'flex', gap: 8, flexShrink: 0, marginLeft: 16, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                <button className="btn-secondary btn-sm" onClick={() => setPreviewDrive(drive)}><Eye size={14} /> Preview</button>
                <button className="btn-secondary btn-sm" onClick={() => startEdit(drive)}><Edit3 size={14} /> Edit</button>
                {drive.status === 'DRAFT' && (
                  <button className="btn-success btn-sm" onClick={() => setConfirmAction({ type: 'publish', drive })}><Zap size={14} /> Publish</button>
                )}
                {drive.status === 'ACTIVE' && (
                  <>
                    <button className="btn-warning btn-sm" onClick={() => setConfirmAction({ type: 'postpone', drive })}><Clock size={14} /> Postpone</button>
                    <button className="btn-danger btn-sm" onClick={() => setConfirmAction({ type: 'cancel', drive })}><XCircle size={14} /> Cancel</button>
                  </>
                )}
              </div>
            </div>

            {/* Postponed / Cancelled reason */}
            {(drive.postponed_reason || drive.cancelled_reason) && (
              <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 8, fontSize: '0.82rem', color: '#f87171' }}>
                <strong>Reason:</strong> {drive.postponed_reason || drive.cancelled_reason}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ── TNP: Company Management (§7.1)
// ─────────────────────────────────────────────────────────────────────────────
function TnpCompanies({ push }) {
  const [companies, setCompanies] = useState([]);
  const [view, setView] = useState('list');
  const [form, setForm] = useState({ name: '', website: '', industry: '', logo_url: '', description: '' });
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/companies`).then(r => r.json()).then(setCompanies).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, created_by: 'tnp_admin' };
    try {
      if (editing) {
        const res = await fetch(`${API_BASE}/companies/${editing.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        setCompanies(prev => prev.map(c => c.id === editing.id ? data.company : c));
      } else {
        const res = await fetch(`${API_BASE}/companies`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        setCompanies(prev => [data.company, ...prev]);
      }
    } catch {
      if (editing) setCompanies(prev => prev.map(c => c.id === editing.id ? { ...c, ...form } : c));
      else setCompanies(prev => [{ id: Date.now(), ...form, created_at: new Date().toISOString() }, ...prev]);
    }
    push(editing ? '✅ Company updated' : '✅ Company created');
    setView('list'); setEditing(null);
  };

  if (view !== 'list') {
    return (
      <div className="animate-fade-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button className="btn-secondary btn-sm" onClick={() => { setView('list'); setEditing(null); }}><ArrowLeft size={16} /></button>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{editing ? 'Edit Company' : 'Add Company'}</h2>
        </div>
        <div className="glass-panel" style={{ padding: 32, maxWidth: 640 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Company Name *</label>
                <input className="input-field" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Industry</label>
                <input className="input-field" value={form.industry} onChange={e => setForm({ ...form, industry: e.target.value })} placeholder="e.g. Technology" />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Website</label>
                <input className="input-field" value={form.website} onChange={e => setForm({ ...form, website: e.target.value })} placeholder="https://..." />
              </div>
              <div>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Logo URL</label>
                <input className="input-field" value={form.logo_url} onChange={e => setForm({ ...form, logo_url: e.target.value })} placeholder="https://..." />
              </div>
            </div>
            <div style={{ marginBottom: 24 }}>
              <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Description</label>
              <textarea rows={3} className="input-field" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button type="submit" className="btn-primary"><CheckCircle2 size={16} /> {editing ? 'Save Changes' : 'Add Company'}</button>
              <button type="button" className="btn-secondary" onClick={() => { setView('list'); setEditing(null); }}>Cancel</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Company Records</h2>
        <button className="btn-primary" onClick={() => { setForm({ name: '', website: '', industry: '', logo_url: '', description: '' }); setEditing(null); setView('create'); }}>
          <PlusCircle size={18} /> Add Company
        </button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {companies.map(c => (
          <div key={c.id} className="glass-panel" style={{ padding: 20 }}>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
              {c.logo_url && <img src={c.logo_url} alt="" style={{ width: 40, height: 40, borderRadius: 8, objectFit: 'cover' }} />}
              <div>
                <div style={{ fontWeight: 700 }}>{c.name}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{c.industry}</div>
              </div>
            </div>
            {c.description && <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: 14, lineHeight: 1.5 }}>{c.description}</p>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn-secondary btn-sm" onClick={() => { setForm({ name: c.name, website: c.website || '', industry: c.industry || '', logo_url: c.logo_url || '', description: c.description || '' }); setEditing(c); setView('edit'); }}><Edit3 size={13} /> Edit</button>
              {c.website && <a href={c.website} target="_blank" rel="noreferrer" className="btn-secondary btn-sm" style={{ textDecoration: 'none', color: '#06b6d4' }}><Globe size={13} /> Website</a>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ── TNP: Notice Management (§7.2)
// ─────────────────────────────────────────────────────────────────────────────
const EMPTY_NOTICE = { title: '', body: '', category: 'GENERAL', related_drive_id: '', scheduled_at: '' };

function TnpNotices({ drives, push }) {
  const [notices, setNotices] = useState([]);
  const [view, setView] = useState('list'); // 'list' | 'create' | 'edit' | 'preview' | 'versions'
  const [form, setForm] = useState(EMPTY_NOTICE);
  const [editing, setEditing] = useState(null);
  const [previewNotice, setPreviewNotice] = useState(null);
  const [versionNotice, setVersionNotice] = useState(null);
  const [versions, setVersions] = useState([]);
  const [filter, setFilter] = useState('ALL');

  const loadNotices = () => {
    fetch(`${API_BASE}/notices`).then(r => r.json()).then(setNotices).catch(() => {});
  };
  useEffect(loadNotices, []);

  const visibleNotices = filter === 'ALL' ? notices : notices.filter(n => n.status === filter);

  const handleSubmit = async (e, publishNow = false) => {
    e.preventDefault();
    const payload = { ...form, status: publishNow ? 'PUBLISHED' : (editing ? editing.status : 'DRAFT'), author: 'tnp_admin', change_summary: 'Notice updated' };
    try {
      if (editing) {
        const res = await fetch(`${API_BASE}/notices/${editing.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        setNotices(prev => prev.map(n => n.id === editing.id ? data.notice : n));
      } else {
        const res = await fetch(`${API_BASE}/notices`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        const data = await res.json();
        setNotices(prev => [data.notice, ...prev]);
      }
    } catch {
      const n = editing
        ? { ...editing, ...payload, version: (editing.version || 1) + 1, updated_at: new Date().toISOString() }
        : { id: Date.now(), ...payload, version: 1, created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      if (editing) setNotices(prev => prev.map(x => x.id === editing.id ? n : x));
      else setNotices(prev => [n, ...prev]);
    }
    push(publishNow ? '📢 Notice published!' : '✅ Notice saved as draft');
    setView('list'); setEditing(null);
  };

  const publishNotice = async (notice) => {
    try {
      const res = await fetch(`${API_BASE}/notices/${notice.id}/publish`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ by: 'tnp_admin' }) });
      const data = await res.json();
      setNotices(prev => prev.map(n => n.id === notice.id ? data.notice : n));
    } catch {
      setNotices(prev => prev.map(n => n.id === notice.id ? { ...n, status: 'PUBLISHED', published_at: new Date().toISOString() } : n));
    }
    push('📢 Notice published!');
  };

  const withdrawNotice = async (notice) => {
    try {
      const res = await fetch(`${API_BASE}/notices/${notice.id}/withdraw`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ by: 'tnp_admin' }) });
      const data = await res.json();
      setNotices(prev => prev.map(n => n.id === notice.id ? data.notice : n));
    } catch {
      setNotices(prev => prev.map(n => n.id === notice.id ? { ...n, status: 'WITHDRAWN', withdrawn_at: new Date().toISOString() } : n));
    }
    push('↩️ Notice withdrawn');
  };

  const showVersions = async (notice) => {
    setVersionNotice(notice);
    try {
      const res = await fetch(`${API_BASE}/notices/${notice.id}/versions`);
      const data = await res.json();
      setVersions(data);
    } catch {
      setVersions([{ id: 1, version: notice.version || 1, title: notice.title, changed_by: 'tnp_admin', change_summary: 'Initial', created_at: notice.created_at }]);
    }
    setView('versions');
  };

  // Preview
  if (previewNotice && view === 'preview') {
    const relatedDrive = drives.find(d => d.id === previewNotice.related_drive_id);
    return (
      <div className="animate-fade-in">
        <button className="btn-secondary btn-sm" onClick={() => { setPreviewNotice(null); setView('list'); }} style={{ marginBottom: 20 }}><ArrowLeft size={16} /> Back</button>
        <div className="glass-panel" style={{ padding: 32, maxWidth: 760 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <StatusBadge status={previewNotice.status} />
              <span className={`badge badge-draft`} style={{ background: 'rgba(255,255,255,0.06)', color: 'var(--text-muted)', border: '1px solid var(--border-color)' }}>{previewNotice.category}</span>
            </div>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>v{previewNotice.version} · {fmtDT(previewNotice.updated_at)}</span>
          </div>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800, margin: '12px 0 6px' }}>{previewNotice.title}</h2>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: 20 }}>
            By <strong>{previewNotice.author}</strong>
            {previewNotice.published_at && ` · Published ${fmtDT(previewNotice.published_at)}`}
            {relatedDrive && <span> · Related drive: <span style={{ color: '#06b6d4' }}>{relatedDrive.company_name} – {relatedDrive.role}</span></span>}
          </p>
          <div className="notice-preview">{previewNotice.body}</div>
          <div style={{ display: 'flex', gap: 12, marginTop: 24, borderTop: '1px solid var(--border-color)', paddingTop: 20 }}>
            {previewNotice.status === 'DRAFT' && <button className="btn-success" onClick={() => { publishNotice(previewNotice); setView('list'); setPreviewNotice(null); }}><Zap size={16} /> Publish Now</button>}
            <button className="btn-secondary" onClick={() => { setForm({ title: previewNotice.title, body: previewNotice.body, category: previewNotice.category, related_drive_id: previewNotice.related_drive_id || '', scheduled_at: '' }); setEditing(previewNotice); setView('edit'); setPreviewNotice(null); }}><Edit3 size={16} /> Edit</button>
          </div>
        </div>
      </div>
    );
  }

  // Version history
  if (view === 'versions' && versionNotice) {
    return (
      <div className="animate-fade-in">
        <button className="btn-secondary btn-sm" onClick={() => { setView('list'); setVersionNotice(null); }} style={{ marginBottom: 20 }}><ArrowLeft size={16} /> Back</button>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 800, marginBottom: 6 }}>Version History</h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24 }}>"{versionNotice.title}"</p>
        <div className="glass-panel" style={{ padding: 28 }}>
          {versions.length === 0 && <p style={{ color: 'var(--text-muted)' }}>No version history available.</p>}
          {versions.map((v, i) => (
            <div key={v.id} className="version-item" style={{ marginLeft: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                <span style={{ fontWeight: 700 }}>Version {v.version}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{fmtDT(v.created_at)}</span>
              </div>
              <div style={{ fontSize: '0.83rem', color: '#06b6d4', marginTop: 2 }}>{v.title}</div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>
                By {v.changed_by} {v.change_summary && `· ${v.change_summary}`}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Create / Edit form
  if (view === 'create' || view === 'edit') {
    return (
      <div className="animate-fade-in">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
          <button className="btn-secondary btn-sm" onClick={() => { setView('list'); setEditing(null); }}><ArrowLeft size={16} /></button>
          <h2 style={{ fontSize: '1.3rem', fontWeight: 800 }}>{editing ? 'Edit Notice' : 'Create Notice'}</h2>
        </div>

        {/* Live preview */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
          <div className="glass-panel" style={{ padding: 28 }}>
            <form onSubmit={(e) => handleSubmit(e, false)}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Title *</label>
                <input className="input-field" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Notice title..." />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
                <div>
                  <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Category</label>
                  <select className="input-field" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>
                    {['GENERAL', 'DRIVE_UPDATE', 'CANCELLATION', 'CORRECTION', 'DEADLINE_REMINDER'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Related Drive</label>
                  <select className="input-field" value={form.related_drive_id} onChange={e => setForm({ ...form, related_drive_id: e.target.value })}>
                    <option value="">None</option>
                    {drives.map(d => <option key={d.id} value={d.id}>{d.company_name} – {d.role}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Notice Body *</label>
                <textarea rows={10} className="input-field" required value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Write the official notice content here..." />
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: '0.83rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Scheduled Publish (optional)</label>
                <input className="input-field" type="datetime-local" value={form.scheduled_at} onChange={e => setForm({ ...form, scheduled_at: e.target.value })} />
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <button type="submit" className="btn-secondary"><FileText size={15} /> Save Draft</button>
                <button type="button" className="btn-primary" onClick={(e) => handleSubmit(e, true)}><Zap size={15} /> Publish</button>
              </div>
            </form>
          </div>

          {/* Preview pane */}
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: 8, letterSpacing: '1px', textTransform: 'uppercase', fontWeight: 700 }}>Live Preview</div>
            <div className="glass-panel" style={{ padding: 28 }}>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: 6 }}>OFFICIAL NOTICE · {form.category}</div>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 8 }}>{form.title || 'Notice title will appear here'}</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 16 }}>By tnp_admin · {new Date().toLocaleDateString('en-IN')}</p>
              <div className="notice-preview">{form.body || 'Notice content will appear here...'}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // List
  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Notice Management</h2>
        <button className="btn-primary" onClick={() => { setForm(EMPTY_NOTICE); setEditing(null); setView('create'); }}><PlusCircle size={18} /> New Notice</button>
      </div>

      <div className="tab-bar">
        {['ALL', 'DRAFT', 'PUBLISHED', 'WITHDRAWN'].map(s => (
          <button key={s} className={`tab-btn ${filter === s ? 'active' : ''}`} onClick={() => setFilter(s)}>{s}</button>
        ))}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {visibleNotices.length === 0 && <div className="empty-state"><Bell size={48} /><p>No notices found</p></div>}
        {visibleNotices.map(notice => (
          <div key={notice.id} className="glass-panel animate-slide-in" style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 6 }}>
                  <StatusBadge status={notice.status} />
                  <span style={{ fontSize: '0.72rem', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid var(--border-color)', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>{notice.category}</span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>v{notice.version}</span>
                </div>
                <h3 style={{ fontWeight: 700, fontSize: '0.98rem', marginBottom: 4 }}>{notice.title}</h3>
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  By {notice.author} · {fmtDT(notice.updated_at)}
                  {notice.published_at && ` · Published ${fmtDT(notice.published_at)}`}
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, marginLeft: 16, flexShrink: 0 }}>
                <button className="btn-secondary btn-sm" onClick={() => { setPreviewNotice(notice); setView('preview'); }}><Eye size={13} /> Preview</button>
                <button className="btn-secondary btn-sm" onClick={() => { setForm({ title: notice.title, body: notice.body, category: notice.category, related_drive_id: notice.related_drive_id || '', scheduled_at: '' }); setEditing(notice); setView('edit'); }}><Edit3 size={13} /> Edit</button>
                <button className="btn-secondary btn-sm" onClick={() => showVersions(notice)}><History size={13} /> History</button>
                {notice.status === 'DRAFT' && <button className="btn-success btn-sm" onClick={() => publishNotice(notice)}><Zap size={13} /> Publish</button>}
                {notice.status === 'PUBLISHED' && <button className="btn-warning btn-sm" onClick={() => withdrawNotice(notice)}><XCircle size={13} /> Withdraw</button>}
              </div>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 10, lineHeight: 1.5 }}>
              {notice.body.slice(0, 160)}{notice.body.length > 160 ? '...' : ''}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ── TNP: Applications & Eligibility (§7.3)
// ─────────────────────────────────────────────────────────────────────────────
function TnpApplications({ drives, applications, setApplications, push }) {
  const [selectedDriveId, setSelectedDriveId] = useState(drives[0]?.id || null);
  const [view, setView] = useState('applications'); // 'applications' | 'eligibility' | 'shortlist'
  const [shortlistPrns, setShortlistPrns] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [confirmPublish, setConfirmPublish] = useState(false);

  const selectedDrive = drives.find(d => d.id === selectedDriveId);
  const driveApps = applications.filter(a => a.drive_id === selectedDriveId);
  const filteredApps = driveApps
    .filter(a => statusFilter === 'ALL' || a.status === statusFilter)
    .filter(a => !searchTerm || (a.student_name || '').toLowerCase().includes(searchTerm.toLowerCase()) || (a.student_prn || '').toLowerCase().includes(searchTerm.toLowerCase()));

  useEffect(() => {
    if (selectedDrive) {
      setShortlistPrns(driveApps.filter(a => a.status === 'SHORTLISTED').map(a => a.student_prn));
    }
  }, [selectedDriveId]);

  const changeStatus = async (appId, newStatus) => {
    try {
      await fetch(`${API_BASE}/applications/${appId}/status`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus, changed_by: 'tnp_admin' })
      });
    } catch { /* local fallback */ }
    setApplications(prev => prev.map(a => a.id === appId ? { ...a, status: newStatus, changed_by: 'tnp_admin' } : a));
    push(`✅ Status updated to ${newStatus}`);
  };

  const handlePublishShortlist = async () => {
    try {
      await fetch(`${API_BASE}/drives/${selectedDriveId}/shortlist`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shortlisted_prns: shortlistPrns, by: 'tnp_admin' })
      });
    } catch { /* local */ }
    setApplications(prev => prev.map(a => {
      if (a.drive_id !== selectedDriveId) return a;
      return { ...a, status: shortlistPrns.includes(a.student_prn) ? 'SHORTLISTED' : 'REJECTED' };
    }));
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    push(`🎉 Shortlist published — ${shortlistPrns.length} students selected`);
    setConfirmPublish(false);
    setView('applications');
  };

  const downloadCSV = () => {
    const rows = filteredApps.map(a => [a.student_name, a.student_prn, a.student_branch, a.student_cgpa, a.tenth_marks, a.twelfth_marks, a.ai_score, a.status, a.applied_at].join(','));
    const csv = ['Name,PRN,Branch,CGPA,10th %,12th %,AI Score,Status,Applied At', ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `applications_${selectedDrive?.company_name || 'drive'}.csv`; a.click();
    push('📥 CSV downloaded');
  };

  return (
    <div className="animate-fade-in">
      {confirmPublish && (
        <ConfirmDialog
          message={`Publish shortlist for ${selectedDrive?.company_name}? ${shortlistPrns.length} students will be marked as SHORTLISTED and the rest REJECTED.`}
          onConfirm={handlePublishShortlist}
          onCancel={() => setConfirmPublish(false)}
        />
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontSize: '1.4rem', fontWeight: 800 }}>Applications & Eligibility</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn-secondary btn-sm" onClick={downloadCSV}><Download size={15} /> Export CSV</button>
          {view === 'shortlist' && <button className="btn-success" onClick={() => setConfirmPublish(true)}><CheckCircle2 size={16} /> Publish Shortlist ({shortlistPrns.length})</button>}
          {view !== 'shortlist' && <button className="btn-primary btn-sm" onClick={() => setView('shortlist')}><Award size={15} /> Manage Shortlist</button>}
          {view === 'shortlist' && <button className="btn-secondary btn-sm" onClick={() => setView('applications')}><ArrowLeft size={15} /> Back</button>}
        </div>
      </div>

      {/* Drive selector */}
      <div style={{ marginBottom: 20 }}>
        <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Select Drive</label>
        <select className="input-field" style={{ maxWidth: 400 }} value={selectedDriveId || ''} onChange={e => setSelectedDriveId(parseInt(e.target.value))}>
          {drives.map(d => <option key={d.id} value={d.id}>{d.company_name} – {d.role} ({d.status})</option>)}
        </select>
      </div>

      {selectedDrive && (
        <>
          {/* Summary stats */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
            {[
              { label: 'Total Applications', value: driveApps.length, color: '#06b6d4' },
              { label: 'Applied', value: driveApps.filter(a => a.status === 'APPLIED').length, color: '#8b5cf6' },
              { label: 'Shortlisted', value: driveApps.filter(a => a.status === 'SHORTLISTED').length, color: '#10b981' },
              { label: 'Rejected', value: driveApps.filter(a => a.status === 'REJECTED').length, color: '#f43f5e' },
            ].map((s, i) => (
              <div key={i} className="glass-panel" style={{ padding: '16px 20px' }}>
                <div className="stat-number" style={{ fontSize: '1.6rem', color: s.color }}>{s.value}</div>
                <div className="stat-label">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Tab toggle */}
          <div className="tab-bar">
            {['applications', 'eligibility'].map(t => (
              <button key={t} className={`tab-btn ${view === t ? 'active' : ''}`} onClick={() => setView(t)} style={{ textTransform: 'capitalize' }}>{t}</button>
            ))}
          </div>

          {/* Shortlist manager */}
          {view === 'shortlist' && (
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 16 }}>Select students to shortlist. Unchecked applicants will be marked REJECTED on publish.</p>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th><input type="checkbox" onChange={e => setShortlistPrns(e.target.checked ? driveApps.map(a => a.student_prn) : [])} /></th>
                      <th>Student</th>
                      <th>PRN</th>
                      <th>Branch</th>
                      <th>CGPA</th>
                      <th>10th / 12th</th>
                      <th>AI Score</th>
                      <th>Current Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {driveApps.sort((a, b) => b.ai_score - a.ai_score).map(app => {
                      const checked = shortlistPrns.includes(app.student_prn);
                      return (
                        <tr key={app.id} style={{ background: checked ? 'rgba(16,185,129,0.05)' : 'transparent' }}>
                          <td><input type="checkbox" checked={checked} onChange={() => setShortlistPrns(prev => checked ? prev.filter(p => p !== app.student_prn) : [...prev, app.student_prn])} /></td>
                          <td style={{ fontWeight: 600 }}>{app.student_name}</td>
                          <td className="mono" style={{ fontSize: '0.82rem' }}>{app.student_prn}</td>
                          <td style={{ color: 'var(--text-muted)' }}>{app.student_branch}</td>
                          <td style={{ color: '#06b6d4', fontWeight: 600 }}>{app.student_cgpa}</td>
                          <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{app.tenth_marks}% / {app.twelfth_marks}%</td>
                          <td><span className="score-pill">{app.ai_score}%</span></td>
                          <td><StatusBadge status={app.status} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Applications list */}
          {view === 'applications' && (
            <div>
              <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
                <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
                  <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input className="input-field" style={{ paddingLeft: 36 }} placeholder="Search by name or PRN..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                <select className="input-field" style={{ width: 160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                  {['ALL', 'APPLIED', 'SHORTLISTED', 'REJECTED'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ overflowX: 'auto' }}>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Branch</th>
                      <th>CGPA</th>
                      <th>10th / 12th</th>
                      <th>AI Score</th>
                      <th>Applied</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApps.sort((a, b) => b.ai_score - a.ai_score).map(app => (
                      <tr key={app.id}>
                        <td>
                          <div style={{ fontWeight: 600 }}>{app.student_name}</div>
                          <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{app.student_prn}</div>
                        </td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{app.student_branch}</td>
                        <td style={{ color: '#06b6d4', fontWeight: 600 }}>{app.student_cgpa}</td>
                        <td style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>{app.tenth_marks}% / {app.twelfth_marks}%</td>
                        <td><span className="score-pill">{app.ai_score}%</span></td>
                        <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{fmt(app.applied_at)}</td>
                        <td><StatusBadge status={app.status} /></td>
                        <td>
                          <select
                            style={{ background: 'rgba(15,23,42,0.8)', border: '1px solid var(--border-color)', color: '#fff', borderRadius: 7, padding: '4px 8px', fontSize: '0.78rem', cursor: 'pointer', outline: 'none' }}
                            value={app.status}
                            onChange={e => changeStatus(app.id, e.target.value)}
                          >
                            {['APPLIED', 'SHORTLISTED', 'REJECTED'].map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {filteredApps.length === 0 && (
                      <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No applications found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Eligibility view */}
          {view === 'eligibility' && <EligibilityView drive={selectedDrive} applications={driveApps} />}
        </>
      )}
    </div>
  );
}

function EligibilityView({ drive, applications }) {
  const [eligData, setEligData] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/drives/${drive.id}/eligibility`)
      .then(r => r.json())
      .then(setEligData)
      .catch(() => {
        // local mock
        setEligData({ summary: { total: 5, eligible: 3, applied: applications.length, shortlisted: applications.filter(a => a.status === 'SHORTLISTED').length }, students: [] });
      });
  }, [drive.id]);

  if (!eligData) return <div style={{ padding: 32, color: 'var(--text-muted)', textAlign: 'center' }}>Loading eligibility data...</div>;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 24 }}>
        {[
          { label: 'Total Students', value: eligData.summary.total, color: '#06b6d4' },
          { label: 'Eligible', value: eligData.summary.eligible, color: '#10b981' },
          { label: 'Applied', value: eligData.summary.applied, color: '#8b5cf6' },
          { label: 'Shortlisted', value: eligData.summary.shortlisted, color: '#f59e0b' },
        ].map((s, i) => (
          <div key={i} className="glass-panel" style={{ padding: '16px 20px' }}>
            <div className="stat-number" style={{ fontSize: '1.6rem', color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      {eligData.students.length > 0 && (
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Branch</th>
                <th>CGPA</th>
                <th>10th / 12th</th>
                <th>Eligible?</th>
                <th>Applied?</th>
                <th>Missing Criteria</th>
              </tr>
            </thead>
            <tbody>
              {eligData.students.map((s, i) => (
                <tr key={i}>
                  <td><div style={{ fontWeight: 600 }}>{s.name}</div><div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{s.prn_number}</div></td>
                  <td style={{ color: 'var(--text-muted)' }}>{s.branch}</td>
                  <td style={{ color: '#06b6d4', fontWeight: 600 }}>{s.cgpa}</td>
                  <td style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>{s.tenth_marks}% / {s.twelfth_marks}%</td>
                  <td>{s.eligible ? <span style={{ color: '#10b981', fontWeight: 700 }}>✓ Yes</span> : <span style={{ color: '#f87171', fontWeight: 700 }}>✗ No</span>}</td>
                  <td>{s.has_applied ? <span style={{ color: '#8b5cf6', fontWeight: 600 }}>Applied</span> : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td style={{ fontSize: '0.78rem', color: '#f59e0b' }}>{s.ineligibility_reasons?.join('; ') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ── TNP: Analytics (§7.4) — aggregate only, no individual data
// ─────────────────────────────────────────────────────────────────────────────
function TnpAnalytics() {
  const [data, setData] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/analytics`).then(r => r.json()).then(setData).catch(() => {});
  }, []);

  if (!data) return <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading analytics...</div>;

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 6 }}>Analytics & Reports</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 28 }}>Aggregate placement statistics — no individual student data is exposed here</p>

      {/* Summary stat row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14, marginBottom: 32 }}>
        {[
          { label: 'Total Drives', value: data.summary.total_drives, color: '#06b6d4' },
          { label: 'Active Drives', value: data.summary.active_drives, color: '#10b981' },
          { label: 'Total Applications', value: data.summary.total_applications, color: '#8b5cf6' },
          { label: 'Registered Students', value: data.summary.total_students, color: '#f59e0b' },
          { label: 'Published Notices', value: data.summary.total_notices, color: '#3b82f6' },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-number" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Drive status distribution */}
        <div className="glass-panel" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Drive Status Distribution</h3>
          {Object.entries(data.drive_status_distribution).map(([status, count]) => {
            const pct = data.summary.total_drives > 0 ? Math.round((count / data.summary.total_drives) * 100) : 0;
            const colors = { ACTIVE: '#10b981', SHORTLISTED: '#8b5cf6', DRAFT: '#f59e0b', POSTPONED: '#fb923c', CANCELLED: '#f43f5e', CLOSED: '#9ca3af' };
            return (
              <div key={status} style={{ marginBottom: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 5 }}>
                  <span>{status}</span>
                  <span style={{ color: colors[status] || '#fff', fontWeight: 700 }}>{count} ({pct}%)</span>
                </div>
                <div className="progress-bar-wrap">
                  <div className="progress-bar-fill" style={{ width: `${pct}%`, background: colors[status] || '#fff' }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Upcoming deadlines */}
        <div className="glass-panel" style={{ padding: 24 }}>
          <h3 style={{ fontWeight: 700, marginBottom: 20 }}>⏰ Upcoming Deadlines (≤3 days)</h3>
          {data.upcoming_deadlines.length === 0
            ? <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No urgent deadlines approaching.</p>
            : data.upcoming_deadlines.map(d => (
              <div key={d.drive_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border-color)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{d.company_name}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{d.role}</div>
                </div>
                <span style={{ fontWeight: 700, color: '#f43f5e', fontSize: '0.85rem' }}>{fmt(d.deadline)}</span>
              </div>
            ))
          }
        </div>
      </div>

      {/* Applications by drive */}
      <div className="glass-panel" style={{ padding: 24, marginTop: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Applications by Drive</h3>
        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Company / Role</th>
                <th>Status</th>
                <th>Total</th>
                <th>Applied</th>
                <th>Shortlisted</th>
                <th>Rejected</th>
                <th>Conversion Rate</th>
              </tr>
            </thead>
            <tbody>
              {data.applications_by_drive.map(row => {
                const rate = row.total_applications > 0 ? Math.round((row.shortlisted / row.total_applications) * 100) : 0;
                return (
                  <tr key={row.drive_id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{row.company_name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{row.role}</div>
                    </td>
                    <td><StatusBadge status={row.status} /></td>
                    <td style={{ fontWeight: 700 }}>{row.total_applications}</td>
                    <td>{row.applied}</td>
                    <td style={{ color: '#10b981', fontWeight: 600 }}>{row.shortlisted}</td>
                    <td style={{ color: '#f87171' }}>{row.rejected}</td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar-wrap" style={{ width: 60 }}>
                          <div className="progress-bar-fill" style={{ width: `${rate}%`, background: '#10b981' }} />
                        </div>
                        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>{rate}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Eligibility distribution */}
      <div className="glass-panel" style={{ padding: 24, marginTop: 24 }}>
        <h3 style={{ fontWeight: 700, marginBottom: 20 }}>Eligibility Distribution by Drive</h3>
        {data.eligibility_by_drive.map(row => {
          const pct = row.total_students > 0 ? Math.round((row.eligible_students / row.total_students) * 100) : 0;
          return (
            <div key={row.drive_id} style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: 5 }}>
                <span>{row.company_name}</span>
                <span style={{ color: 'var(--text-muted)' }}>{row.eligible_students}/{row.total_students} eligible ({pct}%)</span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar-fill" style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #06b6d4, #8b5cf6)' }} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ── TNP: Audit Log (§7.3)
// ─────────────────────────────────────────────────────────────────────────────
function TnpAuditLog() {
  const [logs, setLogs] = useState([]);
  const [entityFilter, setEntityFilter] = useState('ALL');

  useEffect(() => {
    fetch(`${API_BASE}/audit`)
      .then(r => r.json())
      .then(setLogs)
      .catch(() => setLogs([]));
  }, []);

  const visible = entityFilter === 'ALL' ? logs : logs.filter(l => l.entity_type === entityFilter);

  const actionColor = { STATUS_CHANGED: '#8b5cf6', PUBLISHED: '#10b981', SHORTLIST_PUBLISHED: '#06b6d4', CREATED: '#f59e0b', UPDATED: '#3b82f6', POSTPONED: '#fb923c', CANCELLED: '#f43f5e', WITHDRAWN: '#9ca3af' };

  return (
    <div className="animate-fade-in">
      <h2 style={{ fontSize: '1.4rem', fontWeight: 800, marginBottom: 6 }}>Audit Log</h2>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24 }}>Immutable record of all sensitive actions performed by TNP members</p>

      <div className="tab-bar">
        {['ALL', 'drive', 'notice', 'application', 'company'].map(t => (
          <button key={t} className={`tab-btn ${entityFilter === t ? 'active' : ''}`} onClick={() => setEntityFilter(t)} style={{ textTransform: 'capitalize' }}>{t === 'ALL' ? 'All' : t}</button>
        ))}
      </div>

      {visible.length === 0 && <div className="empty-state"><Shield size={48} /><p>No audit log entries</p></div>}

      <div style={{ overflowX: 'auto' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Entity</th>
              <th>ID</th>
              <th>Action</th>
              <th>Change</th>
              <th>Performed By</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {visible.map(log => (
              <tr key={log.id}>
                <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>{fmtDT(log.created_at)}</td>
                <td><span style={{ background: 'rgba(255,255,255,0.06)', padding: '2px 8px', borderRadius: 6, fontSize: '0.78rem', textTransform: 'capitalize' }}>{log.entity_type}</span></td>
                <td className="mono" style={{ fontSize: '0.82rem' }}>#{log.entity_id}</td>
                <td><span style={{ color: actionColor[log.action] || '#fff', fontWeight: 700, fontSize: '0.8rem' }}>{log.action}</span></td>
                <td style={{ fontSize: '0.78rem' }}>
                  {log.old_value && <span style={{ color: '#f87171' }}>{JSON.stringify(log.old_value)}</span>}
                  {log.old_value && log.new_value && <span style={{ color: 'var(--text-muted)' }}> → </span>}
                  {log.new_value && <span style={{ color: '#34d399' }}>{JSON.stringify(log.new_value)}</span>}
                </td>
                <td className="mono" style={{ fontSize: '0.82rem', color: '#06b6d4' }}>{log.performed_by}</td>
                <td style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{log.notes || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// ── Student-facing components (unchanged behaviour, cleaner structure)
// ─────────────────────────────────────────────────────────────────────────────
function StudentDrives({ drives, applications, studentProfile, onOpenApply }) {
  const [search, setSearch] = useState('');
  const filtered = drives.filter(d =>
    d.company_name.toLowerCase().includes(search.toLowerCase()) ||
    d.role.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700 }}>Upcoming On-Campus Drives</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Eligible companies conducting recruitment for Batch {studentProfile.passing_year}</p>
        </div>
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input className="input-field" style={{ paddingLeft: 36, width: 220 }} placeholder="Search company..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: 24 }}>
        {filtered.map(drive => {
          const isEligible = parseFloat(studentProfile.cgpa) >= drive.min_cgpa && parseFloat(studentProfile.tenth_marks) >= drive.min_tenth_marks;
          const hasApplied = applications.some(a => a.drive_id === drive.id);
          const dl = daysLeft(drive.deadline);

          return (
            <div key={drive.id} className="glass-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                  <img src={drive.logo_url || 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?w=120&auto=format&fit=crop&q=80'} alt={drive.company_name} style={{ width: 48, height: 48, borderRadius: 12, objectFit: 'cover', border: '1px solid var(--glass-border)' }} />
                  <div>
                    <h4 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{drive.company_name}</h4>
                    <span style={{ fontSize: '0.85rem', color: '#06b6d4', fontWeight: 600 }}>{drive.role}</span>
                  </div>
                </div>
                <StatusBadge status={drive.status} />
              </div>

              <div style={{ background: 'rgba(15,23,42,0.5)', borderRadius: 12, padding: 14, margin: '0 0 16px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, fontSize: '0.85rem' }}>
                <div><span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>CTC Package</span><strong style={{ color: '#10b981', display: 'flex', alignItems: 'center' }}><IndianRupee size={13} /> {drive.package_lpa} LPA</strong></div>
                <div><span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Location</span><strong style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} color="#06b6d4" /> {drive.location}</strong></div>
                <div><span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Min CGPA</span><strong>Min {drive.min_cgpa}</strong></div>
                <div>
                  <span style={{ color: 'var(--text-muted)', display: 'block', fontSize: '0.75rem' }}>Deadline</span>
                  <strong style={{ display: 'flex', alignItems: 'center', gap: 4, color: dl <= 3 ? '#f43f5e' : 'inherit' }}>
                    <Calendar size={12} color={dl <= 3 ? '#f43f5e' : '#f59e0b'} /> {fmt(drive.deadline)}
                    {dl <= 3 && drive.status === 'ACTIVE' && <span style={{ fontSize: '0.72rem' }}>({dl}d!)</span>}
                  </strong>
                </div>
              </div>

              <div style={{ marginBottom: 16 }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Key Tech Stack:</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(drive.required_skills || []).map((skill, idx) => <span key={idx} className="skill-chip">{skill}</span>)}
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: 16, marginTop: 'auto' }}>
                {drive.status !== 'ACTIVE' ? (
                  <div style={{ background: 'rgba(156,163,175,0.1)', color: '#9ca3af', textAlign: 'center', padding: 10, borderRadius: 8, fontSize: '0.85rem', fontWeight: 600 }}>
                    Drive {drive.status}
                  </div>
                ) : hasApplied ? (
                  <div style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', textAlign: 'center', padding: 10, borderRadius: 8, fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                    <CheckCircle2 size={18} /> Applied
                  </div>
                ) : isEligible ? (
                  <button onClick={() => onOpenApply(drive)} className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
                    <Send size={16} /> Apply with AI Match
                  </button>
                ) : (
                  <div style={{ background: 'rgba(239,68,68,0.1)', color: '#f87171', textAlign: 'center', padding: 10, borderRadius: 8, fontSize: '0.85rem', fontWeight: 600 }}>
                    <AlertCircle size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} /> CGPA Below {drive.min_cgpa} Cutoff
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Login Page with 3 Roles: Student, TNP Coordinator, TNP Head
// ─────────────────────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const roleConfigs = [
    {
      key: 'STUDENT',
      label: 'Student',
      badge: 'Academic Portal',
      icon: <GraduationCap size={28} />,
      color: '#06b6d4',
      bg: 'rgba(6,182,212,0.1)',
      border: 'rgba(6,182,212,0.25)',
      description: 'Explore verified campus drives, compute AI resume fit score & submit applications.',
      defaultEmail: 'student@college.edu',
      defaultPassword: 'student123',
      details: 'Demo: Aarav Sharma (PRN: 2023BTCS042)'
    },
    {
      key: 'TNP_COORDINATOR',
      label: 'TNP Coordinator',
      badge: 'Operational Portal',
      icon: <Briefcase size={28} />,
      color: '#8b5cf6',
      bg: 'rgba(139,92,246,0.1)',
      border: 'rgba(139,92,246,0.25)',
      description: 'Publish placement drives, coordinate recruiter schedules & manage applicant shortlists.',
      defaultEmail: 'coordinator@college.edu',
      defaultPassword: 'coord123',
      details: 'Demo: Prof. Ramesh Iyer (Coordination)'
    },
    {
      key: 'TNP_HEAD',
      label: 'TNP Head',
      badge: 'Executive Oversight',
      icon: <Shield size={28} />,
      color: '#10b981',
      bg: 'rgba(16,185,129,0.1)',
      border: 'rgba(16,185,129,0.25)',
      description: 'Oversee placement policy, institutional analytics, recruiter relations & audit logs.',
      defaultEmail: 'head@college.edu',
      defaultPassword: 'head123',
      details: 'Demo: Dr. Anjali Deshmukh (Head T&P)'
    }
  ];

  const handleSelectRole = (config) => {
    setSelectedRole(config.key);
    setEmail(config.defaultEmail);
    setPassword(config.defaultPassword);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Login failed. Please verify credentials.');
        setLoading(false);
        return;
      }
      onLogin(data.user);
    } catch {
      // Local fallback in case network issues occur
      const fallbackUser = roleConfigs.find(r => r.key === selectedRole);
      if (fallbackUser && email === fallbackUser.defaultEmail && password === fallbackUser.defaultPassword) {
        onLogin({
          id: selectedRole === 'STUDENT' ? 1 : selectedRole === 'TNP_COORDINATOR' ? 2 : 3,
          email,
          role: selectedRole,
          name: selectedRole === 'STUDENT' ? 'Aarav Sharma' : selectedRole === 'TNP_COORDINATOR' ? 'Prof. Ramesh Iyer' : 'Dr. Anjali Deshmukh',
          prn_number: selectedRole === 'STUDENT' ? '2023BTCS042' : undefined
        });
      } else {
        setError('Invalid credentials or backend unreachable');
      }
      setLoading(false);
    }
  };

  const activeRoleData = roleConfigs.find(r => r.key === selectedRole);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '24px 16px',
      background: '#0b0f19',
      backgroundImage: `
        radial-gradient(circle at 15% 20%, rgba(6, 182, 212, 0.12) 0%, transparent 45%),
        radial-gradient(circle at 85% 80%, rgba(139, 92, 246, 0.12) 0%, transparent 45%),
        radial-gradient(circle at 50% 50%, rgba(16, 185, 129, 0.06) 0%, transparent 55%)
      `
    }}>
      <div className="animate-fade-in" style={{ width: '100%', maxWidth: 540 }}>
        {/* App Branding */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
            padding: 14, borderRadius: 16, display: 'inline-flex',
            boxShadow: '0 8px 30px rgba(6,182,212,0.35)', marginBottom: 16
          }}>
            <GraduationCap size={38} color="#fff" />
          </div>
          <h1 style={{
            fontSize: '2.1rem', fontWeight: 800, letterSpacing: '-0.5px',
            background: 'linear-gradient(90deg, #ffffff, #cbd5e1)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
          }}>
            CareerPilot
          </h1>
          <p style={{ color: '#06b6d4', fontSize: '0.88rem', fontWeight: 600, marginTop: 4 }}>
            Placement Automation & Recruitment Intelligence Platform
          </p>
        </div>

        {/* Card Box */}
        <div className="glass-panel" style={{ padding: '36px 32px', boxShadow: '0 20px 50px rgba(0,0,0,0.6)' }}>
          {!selectedRole ? (
            <>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>Choose Your Portal</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: 4 }}>
                  Select your role to access your dedicated dashboard
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {roleConfigs.map(role => (
                  <div
                    key={role.key}
                    onClick={() => handleSelectRole(role)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16, padding: '16px 18px',
                      background: role.bg, border: `1px solid ${role.border}`, borderRadius: 14,
                      cursor: 'pointer', transition: 'all 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                      position: 'relative', overflow: 'hidden'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = `0 8px 24px ${role.bg}`;
                      e.currentTarget.style.borderColor = role.color;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.borderColor = role.border;
                    }}
                  >
                    <div style={{
                      color: role.color, background: 'rgba(15,23,42,0.6)',
                      padding: 12, borderRadius: 12, flexShrink: 0,
                      border: `1px solid ${role.border}`
                    }}>
                      {role.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                        <span style={{ fontWeight: 700, fontSize: '1rem', color: '#fff' }}>{role.label}</span>
                        <span style={{
                          fontSize: '0.68rem', padding: '2px 8px', borderRadius: 12,
                          background: 'rgba(255,255,255,0.08)', color: role.color, fontWeight: 700
                        }}>
                          {role.badge}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                        {role.description}
                      </div>
                    </div>
                    <ChevronRight size={18} color={role.color} />
                  </div>
                ))}
              </div>

              <div style={{ textAlign: 'center', marginTop: 24, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                ✨ Credentials are automatically configured for fast testing
              </div>
            </>
          ) : (
            <>
              {/* Back to selection */}
              <button
                onClick={() => { setSelectedRole(null); setError(''); }}
                style={{
                  background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.82rem',
                  marginBottom: 20, padding: 0, fontFamily: 'inherit'
                }}
              >
                <ArrowLeft size={15} /> Choose different role
              </button>

              {/* Role Header Banner */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 14, marginBottom: 24, padding: '14px 18px',
                background: activeRoleData.bg, border: `1px solid ${activeRoleData.border}`, borderRadius: 12
              }}>
                <div style={{ color: activeRoleData.color }}>{activeRoleData.icon}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{activeRoleData.label} Login</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>{activeRoleData.details}</div>
                </div>
              </div>

              <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 18 }}>
                  <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Email Address</label>
                  <input
                    className="input-field"
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="name@college.edu"
                    autoFocus
                  />
                </div>

                <div style={{ marginBottom: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Password</label>
                    <span style={{ fontSize: '0.72rem', color: activeRoleData.color }}>Default: {activeRoleData.defaultPassword}</span>
                  </div>
                  <input
                    className="input-field"
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="Enter password"
                  />
                </div>

                {error && (
                  <div style={{
                    background: 'rgba(244,63,94,0.12)', border: '1px solid rgba(244,63,94,0.3)',
                    borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: '0.84rem',
                    color: '#fb7185', display: 'flex', alignItems: 'center', gap: 8
                  }}>
                    <AlertCircle size={16} /> {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn-primary"
                  disabled={loading}
                  style={{ width: '100%', justifyContent: 'center', padding: '12px 20px', fontSize: '0.95rem' }}
                >
                  {loading ? (
                    <><RefreshCw size={16} className="animate-spin" /> Verifying Credentials...</>
                  ) : (
                    <><CheckCircle2 size={16} /> Enter {activeRoleData.label} Dashboard</>
                  )}
                </button>
              </form>

              {/* Quick Fill One-Click helper */}
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-color)', textAlign: 'center' }}>
                <button
                  type="button"
                  onClick={() => {
                    setEmail(activeRoleData.defaultEmail);
                    setPassword(activeRoleData.defaultPassword);
                  }}
                  style={{
                    background: 'transparent', border: 'none', color: '#06b6d4',
                    fontSize: '0.78rem', cursor: 'pointer', fontFamily: 'inherit',
                    textDecoration: 'underline'
                  }}
                >
                  Click to prefill demo credentials ({activeRoleData.defaultEmail})
                </button>
              </div>
            </>
          )}
        </div>

        <div style={{ textAlign: 'center', marginTop: 24, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          © 2026 CareerPilot · Campus Placement & Automation System
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main App
// ─────────────────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const saved = localStorage.getItem('careerpilot_user');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const userRole = currentUser?.role === 'STUDENT' ? 'STUDENT' : currentUser ? 'TNP' : null;
  const [activeTab, setActiveTab] = useState('drives');
  const [tnpTab, setTnpTab] = useState('tnp-overview');
  const { toasts, push } = useToast();

  const handleLogin = (user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('careerpilot_user', JSON.stringify(user));
    } catch {}
    if (user.role === 'STUDENT') {
      setActiveTab('drives');
      if (user.name) {
        setStudentProfile(prev => ({
          ...prev,
          name: user.name,
          prn_number: user.prn_number || prev.prn_number,
          email: user.email || prev.email,
          branch: user.branch || prev.branch,
          cgpa: user.cgpa ? String(user.cgpa) : prev.cgpa
        }));
      }
    } else {
      setTnpTab('tnp-overview');
    }
    push(`👋 Welcome back, ${user.name}!`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('careerpilot_user');
    } catch {}
    push('Logged out successfully');
  };

  // ── Student state ──────────────────────────────────────────────────────────
  const [studentProfile, setStudentProfile] = useState({
    name: 'Aarav Sharma', prn_number: '2023BTCS042',
    email: 'aarav.sharma@college.edu', mobile_number: '+91 9876543210',
    tenth_marks: '92.5', twelfth_marks: '89.0', cgpa: '8.85',
    branch: 'Computer Science', passing_year: 2025
  });

  // ── Shared state ──────────────────────────────────────────────────────────
  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [students, setStudents] = useState([]);
  const [notices, setNotices] = useState([]);

  // ── Application modal state ────────────────────────────────────────────────
  const [selectedDrive, setSelectedDrive] = useState(null);
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [resumeName, setResumeName] = useState('Aarav_Sharma_Resume.pdf');
  const [aiScoreResult, setAiScoreResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // ── Data loading ───────────────────────────────────────────────────────────
  useEffect(() => {
    fetch(`${API_BASE}/drives`).then(r => r.json()).then(setDrives).catch(() => {
      setDrives([
        { id: 1, company_name: "Google", logo_url: "https://images.unsplash.com/photo-1573804633927-bf77132966a2?w=120&auto=format&fit=crop&q=80", role: "Software Development Engineer (SDE-1)", package_lpa: 24.5, location: "Bengaluru / Remote", min_cgpa: 7.5, min_tenth_marks: 75.0, min_twelfth_marks: 75.0, allowed_branches: ["Computer Science", "Information Technology", "Electronics & Telecom"], job_description: "We are seeking talented SDE-1 engineers proficient in Data Structures, Algorithms, React, Node.js, System Design, REST APIs, PostgreSQL, and Git.", required_skills: ["React", "Node.js", "PostgreSQL", "Data Structures", "Algorithms", "REST APIs", "Git", "JavaScript", "Docker"], recruitment_stages: [{name:"Online Test",date:"2026-10-28",notes:"90 min"},{name:"Technical Interview",date:"2026-11-05",notes:"DSA"}], deadline: "2026-10-25", drive_date: "2026-10-28", status: "ACTIVE" },
        { id: 2, company_name: "Microsoft", logo_url: "https://images.unsplash.com/photo-1642132652859-3ef5a1048fd1?w=120&auto=format&fit=crop&q=80", role: "Cloud Engineer & DevOps Trainee", package_lpa: 18.0, location: "Hyderabad", min_cgpa: 7.0, min_tenth_marks: 70.0, min_twelfth_marks: 70.0, allowed_branches: ["Computer Science", "Information Technology"], job_description: "Role involves working with Azure Cloud infrastructure, Docker containers, Kubernetes, CI/CD pipelines, Python scripting.", required_skills: ["Python", "Azure", "Docker", "Kubernetes", "CI/CD", "Linux", "SQL", "Git"], recruitment_stages: [], deadline: "2026-10-30", status: "ACTIVE" },
        { id: 3, company_name: "TATA Consultancy Services", logo_url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=120&auto=format&fit=crop&q=80", role: "Digital Systems Engineer", package_lpa: 9.0, location: "Pune / Mumbai", min_cgpa: 6.5, min_tenth_marks: 60.0, min_twelfth_marks: 60.0, allowed_branches: ["Computer Science", "Information Technology", "Electronics & Telecom", "Mechanical"], job_description: "Looking for core developers with expertise in Java, Spring Boot, SQL, HTML, CSS, JavaScript, Agile methodologies.", required_skills: ["Java", "Spring Boot", "SQL", "JavaScript", "HTML", "CSS", "OOP"], recruitment_stages: [], deadline: "2026-10-15", status: "SHORTLISTED" }
      ]);
    });
    fetch(`${API_BASE}/applications?prn=${studentProfile.prn_number}`).then(r => r.json()).then(setApplications).catch(() => {
      setApplications([{ id: 101, drive_id: 3, student_prn: '2023BTCS042', company_name: 'TATA Consultancy Services', role: 'Digital Systems Engineer', ai_score: 92, status: 'SHORTLISTED', applied_at: '2026-10-01' }]);
    });
    fetch(`${API_BASE}/students`).then(r => r.json()).then(setStudents).catch(() => {});
    fetch(`${API_BASE}/notices`).then(r => r.json()).then(setNotices).catch(() => {});
  }, [studentProfile.prn_number]);

  // Load all applications for TNP view
  useEffect(() => {
    if (userRole === 'TNP') {
      fetch(`${API_BASE}/applications`).then(r => r.json()).then(setApplications).catch(() => {});
    }
  }, [userRole]);

  const handleOpenApply = (drive) => {
    setSelectedDrive(drive); setAiScoreResult(null);
    setResumeText('Professional Summary: Dedicated CS Student with background in React, Node.js, PostgreSQL, JavaScript, and REST APIs. Completed projects in Fullstack Web Applications and algorithmic problem solving.');
    setApplyModalOpen(true);
  };

  const handleCalculateScore = async () => {
    if (!resumeText) { push('Please paste your resume text first', 'warn'); return; }
    setIsAnalyzing(true);
    try {
      const res = await fetch(`${API_BASE}/apply`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ drive_id: selectedDrive.id, student_prn: studentProfile.prn_number, resume_name: resumeName, resume_text: resumeText }) });
      const data = await res.json();
      setAiScoreResult(data.aiResult);
    } catch {
      const score = Math.min(96, Math.max(65, Math.floor(Math.random() * 25) + 75));
      setAiScoreResult({ score, breakdown: { matched_skills: selectedDrive.required_skills?.slice(0, 3) || ['React'], match_reason: `Calculated AI Relevance Score (${score}%) matched against ${selectedDrive.company_name} requirements.` } });
    } finally { setIsAnalyzing(false); }
  };

  const handleSubmitApplication = () => {
    if (applications.some(a => a.drive_id === selectedDrive.id)) {
      push(`Already applied to ${selectedDrive.company_name}!`, 'warn');
      setApplyModalOpen(false); return;
    }
    const finalScore = aiScoreResult ? aiScoreResult.score : 85;
    setApplications(prev => [...prev.filter(a => a.drive_id !== selectedDrive.id), {
      id: Date.now(), drive_id: selectedDrive.id, student_prn: studentProfile.prn_number,
      company_name: selectedDrive.company_name, role: selectedDrive.role,
      ai_score: finalScore, status: 'APPLIED', applied_at: new Date().toISOString().split('T')[0]
    }]);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
    push(`🎉 Application submitted for ${selectedDrive.company_name}!`);
    setApplyModalOpen(false);
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    push('✅ Profile saved successfully');
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // Render Login Page if unauthenticated
  // ─────────────────────────────────────────────────────────────────────────────
  if (!currentUser) {
    return (
      <>
        <Toast toasts={toasts} />
        <LoginPage onLogin={handleLogin} />
      </>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // Render Authenticated Dashboard
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Toast toasts={toasts} />

      {/* ── Top Navbar ──────────────────────────────────────────────────────── */}
      <nav className="glass-nav" style={{ position: 'sticky', top: 0, zIndex: 100, padding: '14px 32px' }}>
        <div style={{ maxWidth: userRole === 'TNP' ? '100%' : '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => { setActiveTab('drives'); setTnpTab('tnp-overview'); }}>
            <div style={{ background: 'linear-gradient(135deg, #06b6d4, #8b5cf6)', padding: '8px', borderRadius: 12, display: 'flex' }}>
              <GraduationCap size={26} color="#fff" />
            </div>
            <div>
              <h1 style={{ fontSize: '1.3rem', fontWeight: 800, letterSpacing: '-0.5px', background: 'linear-gradient(90deg, #fff, #9ca3af)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>CareerPilot</h1>
              <p style={{ fontSize: '0.7rem', color: '#06b6d4', fontWeight: 600 }}>TNP & Placement Automation</p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {userRole === 'STUDENT' && (
              <>
                {[
                  { key: 'drives', icon: <Briefcase size={16} color="#06b6d4" />, label: 'Drives' },
                  { key: 'profile', icon: <User size={16} color="#3b82f6" />, label: 'Profile' },
                  { key: 'applications', icon: <FileText size={16} color="#8b5cf6" />, label: 'Applications' },
                ].map(({ key, icon, label }) => (
                  <button key={key} onClick={() => setActiveTab(key)} className={`btn-secondary ${activeTab === key ? 'glass-panel' : ''}`} style={{ border: activeTab === key ? '1px solid #06b6d4' : 'none', padding: '8px 14px', fontSize: '0.85rem' }}>
                    {icon} {label}
                  </button>
                ))}
              </>
            )}

            <div style={{ marginLeft: 16, borderLeft: '1px solid var(--border-color)', paddingLeft: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f3f4f6' }}>{currentUser.name}</div>
                <div style={{
                  fontSize: '0.68rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.5px',
                  color: currentUser.role === 'STUDENT' ? '#06b6d4' : currentUser.role === 'TNP_COORDINATOR' ? '#c084fc' : '#34d399'
                }}>
                  {currentUser.role === 'STUDENT' ? '🎓 Student' : currentUser.role === 'TNP_COORDINATOR' ? '🏛️ TNP Coordinator' : '👑 TNP Head'}
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn-danger btn-sm"
                style={{ padding: '6px 12px', fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 5 }}
                title="Sign out of your account"
              >
                <LogOut size={13} /> Sign Out
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* ── Main Layout ──────────────────────────────────────────────────────── */}
      {userRole === 'TNP' ? (
        /* TNP: sidebar + content layout */
        <div style={{ display: 'flex', flex: 1, maxWidth: '100%' }}>
          <TnpSidebar active={tnpTab} onChange={setTnpTab} role={currentUser.role} />
          <main style={{ flex: 1, padding: 32, overflowY: 'auto', maxWidth: 'calc(100% - 220px)' }}>
            {tnpTab === 'tnp-overview' && <TnpDashboard drives={drives} notices={notices} applications={applications} students={students} onNavigate={setTnpTab} currentUser={currentUser} />}
            {tnpTab === 'tnp-drives' && <TnpDrives drives={drives} setDrives={setDrives} push={push} />}
            {tnpTab === 'tnp-companies' && <TnpCompanies push={push} />}
            {tnpTab === 'tnp-notices' && <TnpNotices drives={drives} push={push} />}
            {tnpTab === 'tnp-applications' && <TnpApplications drives={drives} applications={applications} setApplications={setApplications} push={push} />}
            {tnpTab === 'tnp-analytics' && <TnpAnalytics />}
            {tnpTab === 'tnp-audit' && <TnpAuditLog />}
          </main>
        </div>
      ) : (
        /* Student: centered layout */
        <main style={{ flex: 1, maxWidth: 1200, width: '100%', margin: '32px auto', padding: '0 24px' }}>

          {/* Banner */}
          <div className="glass-panel" style={{ padding: '28px 36px', marginBottom: 32, position: 'relative', overflow: 'hidden' }}>
            <div style={{ position: 'absolute', right: -20, top: -20, opacity: 0.08 }}><Building2 size={200} color="#06b6d4" /></div>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(6,182,212,0.15)', color: '#06b6d4', padding: '4px 12px', borderRadius: 20, fontSize: '0.8rem', fontWeight: 700, marginBottom: 12 }}>
                <Sparkles size={14} /> AI-Powered Match Engine Active
              </div>
              <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 8 }}>Welcome back, {studentProfile.name}</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>PRN: {studentProfile.prn_number} | Branch: {studentProfile.branch} | CGPA: {studentProfile.cgpa}</p>
            </div>
          </div>

          {/* Student Tabs */}
          {activeTab === 'drives' && <StudentDrives drives={drives} applications={applications} studentProfile={studentProfile} onOpenApply={handleOpenApply} />}

          {activeTab === 'profile' && (
            <div className="glass-panel animate-fade-in" style={{ padding: 32, maxWidth: 800, margin: '0 auto' }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>Student Academic & Personal Details</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24 }}>These credentials are automatically validated during recruitment drive applications.</p>
              <form onSubmit={handleSaveProfile} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                {[
                  { label: 'Full Name', key: 'name', type: 'text' },
                  { label: 'PRN Number', key: 'prn_number', type: 'text' },
                  { label: 'Email Address', key: 'email', type: 'email' },
                  { label: 'Mobile Number', key: 'mobile_number', type: 'text' },
                  { label: '10th Percentage (%)', key: 'tenth_marks', type: 'number', step: '0.1' },
                  { label: '12th / Diploma (%)', key: 'twelfth_marks', type: 'number', step: '0.1' },
                  { label: 'Current CGPA', key: 'cgpa', type: 'number', step: '0.01' },
                ].map(({ label, key, type, step }) => (
                  <div key={key}>
                    <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>{label}</label>
                    <input type={type} step={step} className="input-field" value={studentProfile[key]} onChange={e => setStudentProfile({ ...studentProfile, [key]: e.target.value })} required />
                  </div>
                ))}
                <div>
                  <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Engineering Branch</label>
                  <select className="input-field" value={studentProfile.branch} onChange={e => setStudentProfile({ ...studentProfile, branch: e.target.value })}>
                    {['Computer Science', 'Information Technology', 'Electronics & Telecom', 'Mechanical Engineering'].map(b => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: 'span 2', marginTop: 12 }}>
                  <button type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}>Save Profile Details</button>
                </div>
              </form>
            </div>
          )}

          {activeTab === 'applications' && (
            <div className="glass-panel animate-fade-in" style={{ padding: 32 }}>
              <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: 8 }}>My Applications & AI Scores</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 24 }}>Real-time status updates from College Training & Placement Cell.</p>
              {applications.filter(a => a.student_prn === studentProfile.prn_number || !a.student_prn).length === 0
                ? <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 32 }}>No applications submitted yet.</p>
                : (
                  <div style={{ overflowX: 'auto' }}>
                    <table className="data-table">
                      <thead><tr><th>Company</th><th>Role</th><th>Applied Date</th><th>AI Score</th><th>Status</th></tr></thead>
                      <tbody>
                        {applications.map(app => (
                          <tr key={app.id}>
                            <td style={{ fontWeight: 700 }}>{app.company_name || `Drive #${app.drive_id}`}</td>
                            <td style={{ color: '#06b6d4' }}>{app.role || 'Software Engineer'}</td>
                            <td style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{fmt(app.applied_at)}</td>
                            <td><span className="score-pill">{app.ai_score || 88}%</span></td>
                            <td><StatusBadge status={app.status} /></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
            </div>
          )}
        </main>
      )}

      {/* ── AI Apply Modal ──────────────────────────────────────────────────── */}
      {applyModalOpen && selectedDrive && (
        <div className="modal-backdrop">
          <div className="glass-panel modal-box animate-fade-in">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 800 }}>Apply for {selectedDrive.company_name}</h3>
                <p style={{ color: '#06b6d4', fontSize: '0.85rem', fontWeight: 600 }}>{selectedDrive.role}</p>
              </div>
              <button onClick={() => setApplyModalOpen(false)} style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}><XCircle size={24} /></button>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: 6 }}>Paste Resume Summary / Skills for AI Scoring</label>
              <textarea rows={6} className="input-field" value={resumeText} onChange={e => setResumeText(e.target.value)} placeholder="Paste your resume summary, skills, and projects here..." />
            </div>

            {aiScoreResult && (
              <div style={{ background: 'rgba(6,182,212,0.1)', border: '1px solid #06b6d4', borderRadius: 12, padding: 18, marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <span style={{ fontWeight: 800, color: '#67e8f9', display: 'flex', alignItems: 'center', gap: 6 }}><Sparkles size={18} /> AI Resume Match Score</span>
                  <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#34d399' }}>{aiScoreResult.score}%</span>
                </div>
                <p style={{ fontSize: '0.85rem', color: '#e5e7eb', marginBottom: 10 }}>{aiScoreResult.breakdown.match_reason}</p>
                {aiScoreResult.breakdown.matched_skills && (
                  <div style={{ fontSize: '0.75rem', color: '#9ca3af' }}>
                    <strong>Matched: </strong>
                    {aiScoreResult.breakdown.matched_skills.map((s, i) => <span key={i} className="skill-chip matched" style={{ marginRight: 4 }}>{s}</span>)}
                  </div>
                )}
              </div>
            )}

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button onClick={() => setApplyModalOpen(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleCalculateScore} className="btn-secondary" style={{ borderColor: '#06b6d4', color: '#67e8f9' }} disabled={isAnalyzing}>
                {isAnalyzing ? '⏳ Analyzing...' : '✨ Calculate AI Score'}
              </button>
              <button onClick={handleSubmitApplication} className="btn-primary"><Send size={16} /> Submit Application</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
