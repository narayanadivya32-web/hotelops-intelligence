import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  UploadCloud, CheckCircle2, XCircle, FileText, Activity, 
  RefreshCw, Server, Database, AlertTriangle, Bot, Send, Sparkles
} from 'lucide-react';
import clsx from 'clsx';

// --- TYPES ---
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

// --- COMPONENTS ---
const Card = ({ children, className, delay = 0 }: { children: React.ReactNode, className?: string, delay?: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className={clsx("bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl shadow-xl overflow-hidden", className)}
  >
    {children}
  </motion.div>
);

const StatBadge = ({ label, value, icon, color }: { label: string, value: string | number, icon: React.ReactNode, color: string }) => (
  <div className="flex items-center gap-3 bg-gray-900/50 p-3 rounded-lg border border-gray-700/50">
    <div className={`p-2 rounded-md ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-bold text-lg text-gray-100">{value}</p>
    </div>
  </div>
);

function App() {
  const [completeness, setCompleteness] = useState<CompletenessData[]>([]);
  const [failures, setFailures] = useState<DiagnosticData[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // AI Assistant state
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [asking, setAsking] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- API CALLS ---
  const fetchData = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const [statusRes, diagRes] = await Promise.all([
        axios.get('http://localhost:8082/api/status/completeness'),
        axios.get('http://localhost:8083/api/diagnostics/failures')
      ]);
      setCompleteness(statusRes.data);
      setFailures(diagRes.data);
    } catch (error) {
      console.error("Error fetching data", error);
      setErrorMsg("Could not reach G3 Status (8082) or Diagnostic Service (8083). Make sure they are running.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // --- FILE UPLOAD ---
  const handleFileUpload = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    setErrorMsg(null);
    try {
      // Do NOT manually set Content-Type; Axios sets the multipart boundary automatically
      await axios.post('http://localhost:8080/api/files/upload', formData);
      await fetchData();
    } catch (error: any) {
      console.error("Upload failed", error);
      const status = error?.response?.status;
      const msg = error?.response?.data?.message || error?.response?.data || error?.message;
      setErrorMsg(`Upload failed (${status || 'network'}): ${typeof msg === 'string' ? msg : JSON.stringify(msg)}`);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }, []);

  // --- AI ASSISTANT ---
  const askAI = async (customQuestion?: string) => {
    const q = customQuestion ?? question;
    if (!q.trim()) return;

    setAsking(true);
    setAnswer('');
    setQuestion(q);
    try {
      const res = await axios.post('http://localhost:8084/api/ai/ask', { question: q });
      setAnswer(res.data?.answer || JSON.stringify(res.data));
    } catch (error) {
      console.error("AI request failed", error);
      setAnswer("Could not reach AI Assistant on port 8084. Check that the service is running and OPENAI_API_KEY is set.");
    } finally {
      setAsking(false);
    }
  };

  // --- DERIVED METRICS ---
  const totalFiles = completeness.length;
  const totalRecordsProcessed = completeness.reduce((acc, curr) => acc + curr.processedRecords, 0);
  const successfulFiles = completeness.filter(f => f.completenessPercentage === 100).length;
  const failedJobsCount = failures.length;

  return (
    <div className="min-h-screen bg-[#0B1120] text-slate-200 font-sans selection:bg-blue-500/30 pb-12">
      
      {/* HEADER */}
      <header className="border-b border-gray-800/60 bg-[#0B1120]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500/20 p-2 rounded-lg">
              <Server className="text-blue-400" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">HotelOps <span className="text-blue-400 font-normal">Intelligence</span></h1>
              <p className="text-xs text-gray-400">Microservices Architecture Dashboard</p>
            </div>
          </div>
          <button 
            onClick={fetchData}
            className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors bg-gray-800/50 px-3 py-2 rounded-lg border border-gray-700/50"
          >
            <RefreshCw size={16} className={isLoading ? "animate-spin" : ""} />
            Refresh Data
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-8 space-y-8">
        
        {/* ERROR BANNER */}
        <AnimatePresence>
          {errorMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="bg-red-900/30 border border-red-700/50 text-red-200 px-4 py-3 rounded-lg text-sm flex items-center justify-between gap-3"
            >
              <span className="flex items-center gap-2"><AlertTriangle size={16} /> {errorMsg}</span>
              <button onClick={() => setErrorMsg(null)} className="text-red-300 hover:text-white text-xs">Dismiss</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* METRICS ROW */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatBadge label="Total Files" value={totalFiles} icon={<FileText size={20} className="text-blue-400"/>} color="bg-blue-500/10" />
          <StatBadge label="Processed Records" value={totalRecordsProcessed.toLocaleString()} icon={<Database size={20} className="text-green-400"/>} color="bg-green-500/10" />
          <StatBadge label="100% Complete" value={successfulFiles} icon={<CheckCircle2 size={20} className="text-emerald-400"/>} color="bg-emerald-500/10" />
          <StatBadge label="Active Failures" value={failedJobsCount} icon={<AlertTriangle size={20} className="text-red-400"/>} color="bg-red-500/10" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* LEFT COLUMN: UPLOAD & FAILURES */}
          <div className="space-y-6">
            
            {/* UPLOAD CARD */}
            <Card>
              <div className="p-6 border-b border-gray-800/60">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <UploadCloud className="text-blue-400" size={20} /> Upload Data
                </h2>
              </div>
              <div className="p-6">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={clsx(
                    "border-2 border-dashed rounded-xl p-8 text-center transition-all duration-200 cursor-pointer flex flex-col items-center justify-center gap-3",
                    "border-gray-700 hover:border-gray-500 hover:bg-gray-800/50",
                    isUploading && "opacity-50 pointer-events-none"
                  )}
                >
                  <input 
                    type="file" 
                    accept=".csv,.zip" 
                    className="hidden" 
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                  />
                  <div className="p-3 rounded-full transition-colors bg-gray-800 text-gray-400">
                    <UploadCloud size={28} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-200">
                      {isUploading ? "Processing..." : "Click to upload CSV or ZIP"}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">Max file size 50MB</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* FAILURES CARD */}
            <Card delay={0.1}>
              <div className="p-6 border-b border-gray-800/60 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                  <XCircle className="text-red-400" size={20} /> Processing Failures
                </h2>
                <span className="bg-red-500/20 text-red-400 text-xs font-bold px-2 py-1 rounded-full">{failures.length}</span>
              </div>
              <div className="p-4 max-h-[400px] overflow-y-auto">
                <AnimatePresence>
                  {failures.length === 0 ? (
                    <motion.div 
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                      className="text-center py-6 text-gray-500 flex flex-col items-center gap-2"
                    >
                      <CheckCircle2 className="text-green-500/50" size={32} />
                      <p>No failures detected. System healthy.</p>
                    </motion.div>
                  ) : (
                    failures.map((fail) => (
                      <motion.div 
                        key={fail.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mb-3 bg-red-900/20 border border-red-900/50 p-4 rounded-lg"
                      >
                        <div className="flex items-start gap-3">
                          <XCircle className="text-red-400 mt-0.5 flex-shrink-0" size={16} />
                          <div>
                            <p className="text-sm font-semibold text-red-200">{fail.fileName}</p>
                            <p className="text-xs text-red-300/80 mt-1 line-clamp-2">{fail.errorMessage || "Unknown processing error"}</p>
                            <p className="text-xs text-red-400 font-medium mt-2">{fail.failedRecords} rows failed</p>
                          </div>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </Card>
          </div>

          {/* RIGHT COLUMN: COMPLETENESS TABLE */}
          <Card delay={0.2} className="lg:col-span-2">
            <div className="p-6 border-b border-gray-800/60 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Activity className="text-emerald-400" size={20} /> Data Completeness Monitor
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-900/30 text-gray-400 text-sm border-b border-gray-800/60">
                    <th className="py-4 px-6 font-medium">File Name</th>
                    <th className="py-4 px-6 font-medium">Total</th>
                    <th className="py-4 px-6 font-medium">Processed</th>
                    <th className="py-4 px-6 font-medium w-1/3">Completeness</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800/60">
                  <AnimatePresence>
                    {isLoading ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-gray-500">
                          <RefreshCw className="animate-spin inline mr-2" size={20} /> Loading data...
                        </td>
                      </tr>
                    ) : completeness.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-gray-500">
                          No files found. Upload a file to begin.
                        </td>
                      </tr>
                    ) : (
                      completeness.map((file, idx) => (
                        <motion.tr 
                          key={file.fileId}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="hover:bg-gray-800/30 transition-colors group"
                        >
                          <td className="py-4 px-6 font-medium text-gray-200 flex items-center gap-2">
                            <FileText size={16} className="text-gray-500 group-hover:text-blue-400 transition-colors" />
                            {file.fileName}
                          </td>
                          <td className="py-4 px-6 text-gray-400">{file.totalRecords}</td>
                          <td className="py-4 px-6 text-gray-400">{file.processedRecords}</td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-full bg-gray-800 rounded-full h-2 overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${file.completenessPercentage}%` }}
                                  transition={{ duration: 1, ease: "easeOut" }}
                                  className={clsx(
                                    "h-full rounded-full",
                                    file.completenessPercentage === 100 ? "bg-gradient-to-r from-emerald-500 to-green-400" : 
                                    file.completenessPercentage > 50 ? "bg-gradient-to-r from-yellow-500 to-yellow-400" : 
                                    "bg-gradient-to-r from-red-500 to-red-400"
                                  )}
                                />
                              </div>
                              <span className="text-xs font-bold text-gray-400 w-12 text-right">
                                {file.completenessPercentage.toFixed(1)}%
                              </span>
                            </div>
                          </td>
                        </motion.tr>
                      ))
                    )}
                  </AnimatePresence>
                </tbody>
              </table>
            </div>
          </Card>

        </div>

        {/* AI ASSISTANT CARD */}
        <Card delay={0.3}>
          <div className="p-6 border-b border-gray-800/60 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2">
              <Bot className="text-purple-400" size={20} /> AI Operations Assistant
            </h2>
            <span className="text-xs text-gray-500 flex items-center gap-1">
              <Sparkles size={12} className="text-purple-400" /> Powered by Spring AI
            </span>
          </div>
          <div className="p-6 space-y-4">
            {/* Quick prompts */}
            <div className="flex flex-wrap gap-2">
              {[
                "How many files were uploaded?",
                "Which files failed processing?",
                "Give me a completeness summary.",
                "What is the current system status?"
              ].map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => askAI(prompt)}
                  disabled={asking}
                  className="text-xs bg-gray-900 hover:bg-gray-800 border border-gray-700 text-gray-300 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="flex gap-2">
              <input
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && askAI()}
                placeholder="Ask anything about your hotel operations data..."
                className="flex-1 bg-gray-900 border border-gray-700 rounded-lg px-4 py-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
              />
              <button
                onClick={() => askAI()}
                disabled={asking || !question.trim()}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-700 disabled:text-gray-500 px-5 py-3 rounded-lg text-sm font-medium transition-colors flex items-center gap-2"
              >
                {asking ? (
                  <>
                    <RefreshCw size={16} className="animate-spin" /> Thinking...
                  </>
                ) : (
                  <>
                    <Send size={16} /> Ask
                  </>
                )}
              </button>
            </div>

            {/* Answer */}
            <AnimatePresence>
              {answer && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-gray-900/70 border border-purple-700/40 rounded-lg p-4 text-sm text-gray-200 whitespace-pre-wrap leading-relaxed"
                >
                  {answer}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </Card>

      </main>
    </div>
  );
}

export default App;