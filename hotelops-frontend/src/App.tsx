import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
  UploadCloud, CheckCircle2, XCircle, FileText, Activity,
  RefreshCw, Database, AlertTriangle, Bot, Send, Sparkles,
  Layers, ShieldCheck, Cpu, Command, LogIn, LogOut, Lock,
  ChevronLeft, ChevronRight, Image as ImageIcon, X
} from 'lucide-react';
import clsx from 'clsx';

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:8085';
const ROWS_PER_PAGE = 5;

interface CompletenessData {
  fileId: number;
  fileName: string;
  totalRecords: number;
  processedRecords: number;
  completenessPercentage: number;
}

interface DiagnosticData {
  id: number;
  fileName: string;
  errorMessage: string;
  failedRecords: number;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/* ---------- Small reusable components ---------- */

const Panel = ({ children, className, delay = 0, id }: { children: React.ReactNode; className?: string; delay?: number; id?: string }) => (
  <motion.div
    id={id}
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    className={clsx(
      'relative rounded-2xl bg-white/70 backdrop-blur-xl border border-white/60',
      'shadow-[0_8px_30px_-12px_rgba(15,23,42,0.12)] overflow-hidden',
      className
    )}
  >
    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
    {children}
  </motion.div>
);

const Metric = ({ label, value, icon, accent, sub, onClick }: {
  label: string; value: string | number; icon: React.ReactNode;
  accent: string; sub?: string; onClick?: () => void;
}) => (
  <motion.div
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    whileHover={{ y: -3 }}
    onClick={onClick}
    className={clsx(
      'group relative rounded-2xl bg-white/70 backdrop-blur-xl border border-white/60 p-5 overflow-hidden',
      'shadow-[0_8px_30px_-12px_rgba(15,23,42,0.12)]',
      onClick && 'cursor-pointer hover:border-orange-300 transition-colors'
    )}
  >
    <div className={clsx('absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-25 transition-opacity group-hover:opacity-45', accent)} />
    <div className="relative flex items-start justify-between">
      <div>
        <p className="text-[11px] uppercase tracking-[0.14em] text-slate-500 font-semibold">{label}</p>
        <p className="mt-2 text-3xl font-bold text-slate-900 tracking-tight">{value}</p>
        {sub && <p className="mt-1 text-xs text-slate-500">{sub}</p>}
      </div>
      <div className={clsx('p-2.5 rounded-xl bg-white border border-slate-200 shadow-sm', accent.replace('bg-', 'text-'))}>
        {icon}
      </div>
    </div>
  </motion.div>
);

const Ring = ({ pct }: { pct: number }) => {
  const size = 52, stroke = 4;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  const color = pct === 100 ? '#10b981' : pct > 50 ? '#f59e0b' : '#ef4444';
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(15,23,42,0.08)" strokeWidth={stroke} fill="none" />
      <motion.circle
        cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
        strokeDasharray={c}
        initial={{ strokeDashoffset: c }}
        animate={{ strokeDashoffset: offset }}
        transition={{ duration: 1.1, ease: 'easeOut' }}
      />
    </svg>
  );
};

/* ---------- Login screen ---------- */

const LoginScreen = ({ onLogin }: { onLogin: (token: string) => void }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/api/auth/login`, { username, password });
      localStorage.setItem('hotelops_token', res.data.token);
      onLogin(res.data.token);
    } catch (err: any) {
      const status = err?.response?.status;
      setError(status === 401 ? 'Invalid username or password' : `Could not reach auth service (${API_BASE})`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md"
      >
        <Panel className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-400/30 blur-lg rounded-xl" />
              <div className="relative bg-gradient-to-br from-orange-400 to-amber-400 p-2.5 rounded-xl shadow-md">
                <Layers className="text-white" size={20} />
              </div>
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                HotelOps <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">Intelligence</span>
              </h1>
              <p className="text-[11px] text-slate-500 font-mono">secure access required</p>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5">Username</label>
              <input
                value={username}
                onChange={e => setUsername(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && submit()}
                autoComplete="username"
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider text-slate-500 font-semibold mb-1.5">Password</label>
              <input
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && submit()}
                type="password"
                autoComplete="current-password"
                className="w-full bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-400/20"
              />
            </div>

            {error && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            <button
              onClick={submit}
              disabled={loading}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 text-white px-4 py-2.5 rounded-lg text-sm font-semibold shadow-md shadow-orange-500/20 flex items-center justify-center gap-2 transition-all"
            >
              {loading ? <><RefreshCw size={14} className="animate-spin" /> Signing in…</> : <><LogIn size={14} /> Sign In</>}
            </button>

            <p className="text-[11px] text-slate-400 text-center font-mono pt-1">
              Demo credentials: admin / admin123
            </p>
          </div>
        </Panel>

        <div className="mt-4 text-center text-[11px] text-slate-400 font-mono flex items-center justify-center gap-1.5">
          <Lock size={11} /> Protected by JWT authentication
        </div>
      </motion.div>
    </div>
  );
};

/* ---------- Main app ---------- */

function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('hotelops_token'));

  if (!token) {
    return (
      <div className="min-h-screen text-slate-900">
        <LoginScreen onLogin={setToken} />
      </div>
    );
  }

  return <Dashboard token={token} onLogout={() => {
    localStorage.removeItem('hotelops_token');
    setToken(null);
  }} />;
}

/* ---------- Dashboard ---------- */

function Dashboard({ token, onLogout }: { token: string; onLogout: () => void }) {
  const [completeness, setCompleteness] = useState<CompletenessData[]>([]);
  const [failures, setFailures] = useState<DiagnosticData[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // AI state
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [aiImage, setAiImage] = useState<File | null>(null);
  const [aiImagePreview, setAiImagePreview] = useState<string | null>(null);

  // Pagination state
  const [tablePage, setTablePage] = useState(0);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const aiImageInputRef = useRef<HTMLInputElement>(null);

  /* Resilient fetch — one failing service doesn't blank the dashboard */
  const fetchData = async () => {
    setIsLoading(true);
    setErrorMsg(null);

    const results = await Promise.allSettled([
      axios.get(`${API_BASE}/api/status/completeness`),
      axios.get(`${API_BASE}/api/diagnostics/failures`),
    ]);

    const [statusRes, diagRes] = results;

    if (statusRes.status === 'fulfilled') {
      setCompleteness(statusRes.value.data);
    }
    if (diagRes.status === 'fulfilled') {
      setFailures(diagRes.value.data);
    }

    if (statusRes.status === 'rejected' || diagRes.status === 'rejected') {
      const failed: string[] = [];
      if (statusRes.status === 'rejected') failed.push('G3 Status (8082)');
      if (diagRes.status === 'rejected') failed.push('Diagnostics (8083)');
      setErrorMsg(`Partial outage: ${failed.join(', ')} unreachable via ${API_BASE}. Other data still shown.`);
    }

    setIsLoading(false);
  };

  useEffect(() => { fetchData(); }, []);
  useEffect(() => { setTablePage(0); }, [completeness.length]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setIsUploading(true);
    setErrorMsg(null);
    try {
      await axios.post(`${API_BASE}/api/files/upload`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchData();
    } catch (error: any) {
      const status = error?.response?.status;
      if (status === 401 || status === 403) {
        setErrorMsg('Session expired — please sign in again.');
        onLogout();
      } else {
        const msg = error?.response?.data?.message || error?.response?.data || error?.message;
        setErrorMsg(`Upload failed (${status || 'network'}): ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
      }
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, [token, onLogout]);

  const handleAiImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAiImage(file);
    const url = URL.createObjectURL(file);
    setAiImagePreview(url);
  };

  const clearAiImage = () => {
    if (aiImagePreview) URL.revokeObjectURL(aiImagePreview);
    setAiImage(null);
    setAiImagePreview(null);
    if (aiImageInputRef.current) aiImageInputRef.current.value = '';
  };

  const askAI = async (customQuestion?: string) => {
    const q = customQuestion ?? question;
    if (!q.trim() && !aiImage) return;

    setAsking(true);
    setQuestion(q);

    // Append user message to history
    setChatHistory(prev => [...prev, { role: 'user', content: q || '(image attached)' }]);

    try {
      let answerText: string;

      if (aiImage) {
        const fd = new FormData();
        fd.append('image', aiImage);
        if (q.trim()) fd.append('question', q);
        const res = await axios.post(`${API_BASE}/api/ai/ask-image`, fd);
        answerText = res.data?.answer || JSON.stringify(res.data);
        clearAiImage();
      } else {
        const res = await axios.post(`${API_BASE}/api/ai/ask`, { question: q });
        answerText = res.data?.answer || JSON.stringify(res.data);
      }

      setChatHistory(prev => [...prev, { role: 'assistant', content: answerText }]);
      setQuestion('');
    } catch (e) {
      console.error(e);
      setChatHistory(prev => [...prev, { role: 'assistant', content: `Could not reach AI Assistant via gateway (${API_BASE}).` }]);
    } finally {
      setAsking(false);
    }
  };

  const totalFiles = completeness.length;
  const totalRecordsProcessed = completeness.reduce((a, c) => a + c.processedRecords, 0);
  const successfulFiles = completeness.filter(f => f.completenessPercentage === 100).length;
  const failedJobsCount = failures.length;
  const healthScore = totalFiles === 0 ? 100 : Math.round((successfulFiles / totalFiles) * 100);

  const totalTablePages = Math.max(1, Math.ceil(completeness.length / ROWS_PER_PAGE));
  const pagedCompleteness = completeness.slice(
    tablePage * ROWS_PER_PAGE,
    (tablePage + 1) * ROWS_PER_PAGE
  );

  return (
    <div className="min-h-screen text-slate-900 pb-20">

      {/* HEADER */}
      <header className="sticky top-0 z-20 border-b border-slate-200/60 bg-[#f5f4f1]/70 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 h-[68px] flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-400/30 blur-lg rounded-xl" />
              <div className="relative bg-gradient-to-br from-orange-400 to-amber-400 p-2.5 rounded-xl shadow-md">
                <Layers className="text-white" size={20} />
              </div>
            </div>
            <div>
              <h1 className="text-[17px] font-bold tracking-tight text-slate-900">
                HotelOps <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">Intelligence</span>
              </h1>
              <p className="text-[11px] text-slate-500 tracking-wide font-mono">microservices · v1.0</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="text-xs text-emerald-700 font-medium">Authenticated</span>
            </div>
            <button
              onClick={fetchData}
              className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors bg-white/70 hover:bg-white px-3.5 py-2 rounded-lg border border-slate-200 shadow-sm"
            >
              <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
              Sync
            </button>
            <button
              onClick={onLogout}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 px-3 py-2 transition-colors"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 pt-8 space-y-6">

        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-2"><AlertTriangle size={15} /> {errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="text-red-600 hover:text-red-800 text-xs">Dismiss</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* HERO */}
        <div className="grid grid-cols-12 gap-5">
          <Panel className="col-span-12 lg:col-span-4 p-6 flex items-center gap-5">
            <div className="relative flex-shrink-0">
              <Ring pct={healthScore} />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-slate-900">{healthScore}</span>
              </div>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-slate-500 font-semibold">System Health</p>
              <p className="mt-1 text-lg font-semibold text-slate-900">
                {healthScore === 100 ? 'All pipelines healthy' : healthScore > 50 ? 'Minor issues detected' : 'Attention required'}
              </p>
              <p className="mt-1 text-xs text-slate-500 font-mono">
                {successfulFiles}/{totalFiles || 0} jobs fully complete
              </p>
            </div>
          </Panel>

          <div className="col-span-12 lg:col-span-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Metric label="Total Files" value={totalFiles} sub="uploaded this cycle"
              icon={<FileText size={18} />} accent="bg-orange-400"
              onClick={() => scrollTo('completeness-section')} />
            <Metric label="Records" value={totalRecordsProcessed.toLocaleString()} sub="processed rows"
              icon={<Database size={18} />} accent="bg-emerald-400"
              onClick={() => scrollTo('completeness-section')} />
            <Metric label="Complete" value={successfulFiles} sub="100% processed"
              icon={<CheckCircle2 size={18} />} accent="bg-indigo-400"
              onClick={() => scrollTo('completeness-section')} />
            <Metric label="Failures" value={failedJobsCount} sub="needs attention"
              icon={<AlertTriangle size={18} />} accent="bg-rose-400"
              onClick={() => scrollTo('failure-section')} />
          </div>
        </div>

        {/* MAIN SPLIT */}
        <div className="grid grid-cols-12 gap-5">
          <div className="col-span-12 lg:col-span-4 space-y-5">

            <Panel>
              <div className="px-6 pt-6 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-orange-50 border border-orange-200">
                    <UploadCloud className="text-orange-600" size={17} />
                  </div>
                  <h2 className="font-semibold text-slate-900 text-[15px]">Ingest Data</h2>
                </div>
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">POST /upload</span>
              </div>
              <div className="px-6 pb-6">
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={clsx(
                    'group border border-dashed rounded-xl p-7 text-center cursor-pointer transition-all duration-300',
                    'border-slate-300 hover:border-orange-400 hover:bg-orange-50/50',
                    isUploading && 'opacity-60 pointer-events-none'
                  )}
                >
                  <input type="file" accept=".csv,.zip" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                  <div className="mx-auto w-12 h-12 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 border border-orange-200 flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                    <UploadCloud className="text-orange-600" size={22} />
                  </div>
                  <p className="text-sm font-medium text-slate-700">
                    {isUploading ? 'Processing…' : 'Drop CSV or ZIP here'}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 font-mono">or click to browse · max 50MB</p>
                </div>
              </div>
            </Panel>

            <Panel delay={0.1} id="failure-section">
              <div className="px-6 pt-6 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-rose-50 border border-rose-200">
                    <XCircle className="text-rose-500" size={17} />
                  </div>
                  <h2 className="font-semibold text-slate-900 text-[15px]">Failure Stream</h2>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200">
                  {failures.length}
                </span>
              </div>
              <div className="px-6 pb-6 max-h-[360px] overflow-y-auto space-y-3">
                <AnimatePresence>
                  {failures.length === 0 ? (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="py-8 text-center flex flex-col items-center gap-2">
                      <ShieldCheck className="text-emerald-400" size={32} />
                      <p className="text-sm text-slate-500">No failures in the pipeline</p>
                    </motion.div>
                  ) : failures.map(f => (
                    <motion.div
                      key={f.id}
                      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                      className="rounded-xl border border-rose-200 bg-rose-50/60 p-4"
                    >
                      <div className="flex items-start gap-3">
                        <XCircle className="text-rose-500 mt-0.5 flex-shrink-0" size={15} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-rose-900 truncate">{f.fileName}</p>
                          <p className="text-xs text-rose-700/70 mt-1 line-clamp-2">{f.errorMessage || 'Unknown error'}</p>
                          <p className="text-[10px] font-mono text-rose-600 mt-2">{f.failedRecords} rows failed</p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </Panel>
          </div>

          <Panel delay={0.2} className="col-span-12 lg:col-span-8" id="completeness-section">
            <div className="px-6 pt-6 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
                  <Activity className="text-emerald-600" size={17} />
                </div>
                <h2 className="font-semibold text-slate-900 text-[15px]">Completeness Monitor</h2>
              </div>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">GET /status/completeness</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-y border-slate-200/80 bg-slate-50/60 text-[11px] uppercase tracking-[0.12em] text-slate-500">
                    <th className="py-3.5 px-6 font-semibold">File</th>
                    <th className="py-3.5 px-4 font-semibold">Total</th>
                    <th className="py-3.5 px-4 font-semibold">Processed</th>
                    <th className="py-3.5 px-6 font-semibold text-right">Completeness</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70">
                  <AnimatePresence>
                    {isLoading ? (
                      <tr><td colSpan={4} className="py-14 text-center text-slate-500 text-sm">
                        <RefreshCw className="inline animate-spin mr-2" size={16} /> Loading…
                      </td></tr>
                    ) : completeness.length === 0 ? (
                      <tr><td colSpan={4} className="py-14 text-center text-slate-500 text-sm">
                        No files yet — ingest one to begin.
                      </td></tr>
                    ) : pagedCompleteness.map((file, idx) => (
                      <motion.tr
                        key={file.fileId}
                        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.04 }}
                        className="hover:bg-orange-50/40 transition-colors group"
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2.5">
                            <FileText size={15} className="text-slate-400 group-hover:text-orange-500 transition-colors" />
                            <span className="text-sm font-medium text-slate-800">{file.fileName}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4 text-sm text-slate-600 font-mono">{file.totalRecords}</td>
                        <td className="py-4 px-4 text-sm text-slate-600 font-mono">{file.processedRecords}</td>
                        <td className="py-4 px-6">
                          <div className="flex items-center justify-end gap-3">
                            <div className="w-28 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${file.completenessPercentage}%` }}
                                transition={{ duration: 1, ease: 'easeOut' }}
                                className={clsx(
                                  'h-full rounded-full',
                                  file.completenessPercentage === 100
                                    ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                                    : file.completenessPercentage > 50
                                      ? 'bg-gradient-to-r from-amber-500 to-yellow-400'
                                      : 'bg-gradient-to-r from-rose-500 to-red-400'
                                )}
                              />
                            </div>
                            <span className="text-xs font-mono text-slate-600 w-12 text-right">
                              {file.completenessPercentage.toFixed(0)}%
                            </span>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>

            {totalTablePages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200/70 bg-slate-50/30">
                <span className="text-xs text-slate-500 font-mono">
                  Page {tablePage + 1} of {totalTablePages} · {completeness.length} files
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setTablePage(p => Math.max(0, p - 1))}
                    disabled={tablePage === 0}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-orange-50 hover:border-orange-300 transition-colors"
                  >
                    <ChevronLeft size={14} /> Previous
                  </button>
                  <button
                    onClick={() => setTablePage(p => Math.min(totalTablePages - 1, p + 1))}
                    disabled={tablePage >= totalTablePages - 1}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white disabled:opacity-40 hover:bg-orange-50 hover:border-orange-300 transition-colors"
                  >
                    Next <ChevronRight size={14} />
                  </button>
                </div>
              </div>
            )}
          </Panel>
        </div>

        {/* AI PANEL — enhanced with image upload + chat history */}
        <Panel delay={0.3} className="relative">
          <div className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-300/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-orange-300/20 blur-3xl" />

          <div className="relative px-6 pt-6 pb-4 flex items-center justify-between border-b border-slate-200/70">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-gradient-to-br from-indigo-500 to-violet-500 shadow-md">
                <Bot className="text-white" size={17} />
              </div>
              <div>
                <h2 className="font-semibold text-slate-900 text-[15px]">Operations Copilot</h2>
                <p className="text-[11px] text-slate-500 font-mono">Spring AI · tool-calling · vision</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {chatHistory.length > 0 && (
                <button
                  onClick={() => setChatHistory([])}
                  className="text-[11px] text-slate-400 hover:text-slate-600 px-2.5 py-1 rounded-full border border-slate-200"
                >
                  Clear chat
                </button>
              )}
              <span className="hidden sm:flex items-center gap-1.5 text-[11px] text-indigo-700 bg-indigo-50 border border-indigo-200 px-2.5 py-1 rounded-full">
                <Sparkles size={11} /> LLM-driven
              </span>
            </div>
          </div>

          <div className="relative p-6 space-y-4">

            {/* Quick prompts */}
            <div className="flex flex-wrap gap-2">
              {[
                'How many files were uploaded?',
                'Which files failed processing?',
                'Give me a completeness summary.',
                'What is the current system status?',
              ].map(p => (
                <button
                  key={p}
                  onClick={() => askAI(p)}
                  disabled={asking}
                  className="group text-xs bg-white hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-slate-600 hover:text-indigo-700 px-3.5 py-1.5 rounded-full transition-all disabled:opacity-40 flex items-center gap-1.5 shadow-sm"
                >
                  <Command size={11} className="text-indigo-500" />
                  {p}
                </button>
              ))}
            </div>

            {/* Chat history */}
            {chatHistory.length > 0 && (
              <div className="max-h-[400px] overflow-y-auto space-y-3 pr-1">
                <AnimatePresence>
                  {chatHistory.map((msg, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className={clsx(
                        'rounded-xl p-4 text-sm',
                        msg.role === 'user'
                          ? 'bg-slate-100 border border-slate-200 ml-12'
                          : 'bg-gradient-to-br from-indigo-50 to-violet-50 border border-indigo-200'
                      )}
                    >
                      <div className="flex items-start gap-3">
                        <div className={clsx(
                          'p-1.5 rounded-lg flex-shrink-0',
                          msg.role === 'user'
                            ? 'bg-slate-200'
                            : 'bg-indigo-100 border border-indigo-200'
                        )}>
                          {msg.role === 'user'
                            ? <Command size={13} className="text-slate-600" />
                            : <Cpu size={13} className="text-indigo-600" />}
                        </div>
                        <p className="whitespace-pre-wrap leading-relaxed text-slate-800">{msg.content}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Image preview */}
            <AnimatePresence>
              {aiImagePreview && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="relative inline-block"
                >
                  <img
                    src={aiImagePreview}
                    alt="Attached"
                    className="max-h-32 rounded-lg border border-slate-200 shadow-sm"
                  />
                  <button
                    onClick={clearAiImage}
                    className="absolute -top-2 -right-2 bg-white border border-slate-200 rounded-full p-1 shadow-md hover:bg-rose-50"
                  >
                    <X size={12} className="text-rose-500" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Input row */}
            <div className="flex gap-2">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={aiImageInputRef}
                onChange={handleAiImageSelect}
              />
              <button
                onClick={() => aiImageInputRef.current?.click()}
                disabled={asking}
                title="Attach image"
                className="px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-300 transition-colors flex items-center"
              >
                <ImageIcon size={17} className="text-indigo-500" />
              </button>

              <input
                value={question}
                onChange={e => setQuestion(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && askAI()}
                placeholder={aiImage ? 'Ask about this image…' : 'Ask about uploads, failures, or system health…'}
                className="flex-1 bg-white border border-slate-200 focus:border-indigo-400 rounded-xl px-4 py-3.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all font-mono shadow-sm"
              />
              <button
                onClick={() => askAI()}
                disabled={asking || (!question.trim() && !aiImage)}
                className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 px-5 py-3.5 rounded-xl text-sm font-semibold text-white transition-all flex items-center gap-2 shadow-lg shadow-indigo-500/25"
              >
                {asking ? <><RefreshCw size={15} className="animate-spin" /> Thinking</> : <><Send size={15} /> Ask</>}
              </button>
            </div>
          </div>
        </Panel>

        <footer className="pt-4 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>HotelOps Intelligence · microservices platform</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Secure session · 7 containers
          </span>
        </footer>
      </main>
    </div>
  );
}

export default App;