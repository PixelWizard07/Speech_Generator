"use client";

import { useState, useRef, useCallback } from "react";
import {
  Mic,
  FileText,
  Upload,
  Sparkles,
  Copy,
  Download,
  CheckCheck,
  ChevronRight,
  X,
  ArrowLeft,
  Zap,
  Clock,
  Users,
  Volume2,
} from "lucide-react";

type Step = 1 | 2 | 3 | 4;

const TONES = [
  "Professional & Authoritative",
  "Inspirational & Motivational",
  "Conversational & Friendly",
  "Formal & Academic",
  "Humorous & Light-hearted",
  "Emotional & Heartfelt",
];

const DURATIONS = ["2 minutes", "5 minutes", "10 minutes", "15 minutes", "20 minutes"];

const AUDIENCES = [
  "General Public",
  "Corporate Executives",
  "Students & Youth",
  "Industry Professionals",
  "Wedding / Social Event",
  "Political / Civic",
];

export default function Home() {
  const [step, setStep] = useState<Step>(1);
  const [topic, setTopic] = useState("");
  const [description, setDescription] = useState("");
  const [tone, setTone] = useState(TONES[0]);
  const [duration, setDuration] = useState(DURATIONS[1]);
  const [audience, setAudience] = useState(AUDIENCES[0]);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [speech, setSpeech] = useState("");
  const [wordCount, setWordCount] = useState(0);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) setFile(dropped);
  }, []);

  const handleGenerate = async () => {
    setGenerating(true);
    setError("");
    setSpeech("");
    const fd = new FormData();
    fd.append("topic", topic);
    fd.append("description", description);
    fd.append("tone", tone);
    fd.append("duration", duration);
    fd.append("audience", audience);
    if (file) fd.append("file", file);

    try {
      const res = await fetch("/api/generate-speech", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setSpeech(data.speech);
      setWordCount(data.wordCount);
      setStep(4);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(speech);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadSpeech = () => {
    const blob = new Blob([speech], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `speech-${topic.slice(0, 30).replace(/\s+/g, "-").toLowerCase()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setStep(1);
    setTopic("");
    setDescription("");
    setTone(TONES[0]);
    setDuration(DURATIONS[1]);
    setAudience(AUDIENCES[0]);
    setFile(null);
    setSpeech("");
    setError("");
  };

  return (
    <div className="min-h-screen" style={{ background: "linear-gradient(135deg, #0f0f1a 0%, #1a0f2e 50%, #0f1a2e 100%)" }}>
      {/* Ambient blobs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-96 h-96 rounded-full opacity-20" style={{ background: "radial-gradient(circle, #667eea, transparent 70%)" }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-80 h-80 rounded-full opacity-15" style={{ background: "radial-gradient(circle, #f093fb, transparent 70%)" }} />
        <div className="absolute top-[40%] left-[60%] w-64 h-64 rounded-full opacity-10" style={{ background: "radial-gradient(circle, #764ba2, transparent 70%)" }} />
      </div>

      {/* Header */}
      <header className="relative z-10 border-b border-white/10 glass-card">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl btn-primary flex items-center justify-center">
              <Mic size={18} className="text-white" />
            </div>
            <span className="text-xl font-bold text-white">
              SpeechCraft <span className="gradient-text">AI</span>
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-6 text-sm text-white/50">
            <span className="flex items-center gap-1.5">
              <Zap size={14} className="text-yellow-400" /> Powered by Claude AI
            </span>
            <span className="flex items-center gap-1.5">
              <Sparkles size={14} className="text-purple-400" /> Pro Quality
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-3xl mx-auto px-4 py-12">
        {step === 1 && <LandingHero onStart={() => setStep(2)} />}

        {step === 2 && (
          <div className="fade-in">
            <StepIndicator current={1} total={3} />
            <div className="glass-card rounded-2xl p-8 mt-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl btn-primary flex items-center justify-center">
                  <FileText size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">What&apos;s your speech about?</h2>
                  <p className="text-sm text-white/50">Give your speech a clear topic</p>
                </div>
              </div>

              <label className="block text-sm font-medium text-white/70 mb-2">
                Speech Topic <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Leadership in the Age of AI"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                maxLength={120}
                className="w-full px-4 py-3 rounded-xl text-white placeholder-white/30 border border-white/10 focus:border-purple-500 transition-colors"
                style={{ background: "rgba(255,255,255,0.06)" }}
              />
              <p className="text-xs text-white/30 mt-1.5 text-right">{topic.length}/120</p>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">
                    <Clock size={14} className="inline mr-1.5" />Duration
                  </label>
                  <select
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl text-white border border-white/10 focus:border-purple-500 transition-colors appearance-none"
                    style={{ background: "rgba(255,255,255,0.06)" }}
                  >
                    {DURATIONS.map((d) => (
                      <option key={d} value={d} style={{ background: "#1a1a2e" }}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-white/70 mb-2">
                    <Users size={14} className="inline mr-1.5" />Audience
                  </label>
                  <select
                    value={audience}
                    onChange={(e) => setAudience(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl text-white border border-white/10 focus:border-purple-500 transition-colors appearance-none"
                    style={{ background: "rgba(255,255,255,0.06)" }}
                  >
                    {AUDIENCES.map((a) => (
                      <option key={a} value={a} style={{ background: "#1a1a2e" }}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-white/70 mb-2">
                  <Volume2 size={14} className="inline mr-1.5" />Tone
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {TONES.map((t) => (
                    <button
                      key={t}
                      onClick={() => setTone(t)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium transition-all border ${
                        tone === t
                          ? "btn-primary text-white border-transparent"
                          : "text-white/60 border-white/10 hover:border-purple-400/50"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setStep(3)}
                disabled={!topic.trim()}
                className="btn-primary w-full mt-8 py-3.5 rounded-xl text-white font-semibold flex items-center justify-center gap-2"
              >
                Continue <ChevronRight size={18} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="fade-in">
            <StepIndicator current={2} total={3} />
            <div className="glass-card rounded-2xl p-8 mt-6">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-1.5 text-sm text-white/40 hover:text-white/70 transition-colors mb-6"
              >
                <ArrowLeft size={15} /> Back
              </button>

              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl btn-primary flex items-center justify-center">
                  <Sparkles size={18} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">Tell us more about your speech</h2>
                  <p className="text-sm text-white/50">The more context you give, the better the output</p>
                </div>
              </div>

              <label className="block text-sm font-medium text-white/70 mb-2">Description &amp; Key Points</label>
              <textarea
                rows={6}
                placeholder={`Describe what you want your speech to cover. For example:\n• Main arguments or stories you want to include\n• Specific examples or data to reference\n• The emotion you want the audience to feel\n• Any key phrases or quotes to incorporate`}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-4 py-3 rounded-xl text-white placeholder-white/25 border border-white/10 focus:border-purple-500 transition-colors resize-none"
                style={{ background: "rgba(255,255,255,0.06)" }}
              />
              <p className="text-xs text-white/30 mt-1 text-right">{description.length} chars</p>

              {/* File Upload */}
              <div className="mt-6">
                <label className="block text-sm font-medium text-white/70 mb-2">
                  <Upload size={14} className="inline mr-1.5" />
                  Attach Reference File{" "}
                  <span className="text-white/30 font-normal">(optional)</span>
                </label>
                <div
                  className={`upload-zone rounded-xl p-6 text-center cursor-pointer ${dragging ? "drag-over" : ""}`}
                  onClick={() => fileRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={handleDrop}
                >
                  {file ? (
                    <div className="flex items-center justify-center gap-3">
                      <FileText size={20} className="text-purple-400" />
                      <span className="text-white/80 text-sm font-medium">{file.name}</span>
                      <span className="text-white/40 text-xs">({(file.size / 1024).toFixed(1)} KB)</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFile(null);
                        }}
                        className="ml-2 text-white/30 hover:text-red-400 transition-colors"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Upload size={24} className="text-white/30 mx-auto mb-2" />
                      <p className="text-white/50 text-sm">
                        Drop a file here or{" "}
                        <span className="text-purple-400 underline">browse</span>
                      </p>
                      <p className="text-white/25 text-xs mt-1">TXT, PDF, DOCX, MD — max 10 MB</p>
                    </>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".txt,.pdf,.docx,.md,.rtf"
                  className="hidden"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                />
              </div>

              {error && (
                <div className="mt-4 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
                  {error}
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={generating}
                className={`btn-primary w-full mt-8 py-3.5 rounded-xl text-white font-semibold flex items-center justify-center gap-2 ${
                  generating ? "generating" : ""
                }`}
              >
                {generating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full spinner" />
                    Crafting your speech…
                  </>
                ) : (
                  <>
                    <Sparkles size={18} /> Generate Speech
                  </>
                )}
              </button>
              <p className="text-center text-xs text-white/30 mt-3">Usually takes 10–20 seconds</p>
            </div>
          </div>
        )}

        {step === 4 && speech && (
          <div className="fade-in">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Your Speech is Ready <span className="gradient-text">✨</span>
                </h2>
                <p className="text-white/50 text-sm mt-1">
                  {wordCount} words · ~{Math.round(wordCount / 130)} min read aloud
                </p>
              </div>
              <button
                onClick={reset}
                className="text-sm text-white/40 hover:text-white/70 transition-colors flex items-center gap-1.5"
              >
                <ArrowLeft size={15} /> New Speech
              </button>
            </div>

            {/* Metadata badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              <span
                className="px-3 py-1 rounded-full text-xs font-medium border border-purple-400/30 text-purple-300"
                style={{ background: "rgba(102,126,234,0.15)" }}
              >
                {topic}
              </span>
              <span className="px-3 py-1 rounded-full text-xs border border-white/10 text-white/40">{tone}</span>
              <span className="px-3 py-1 rounded-full text-xs border border-white/10 text-white/40">{duration}</span>
              <span className="px-3 py-1 rounded-full text-xs border border-white/10 text-white/40">{audience}</span>
            </div>

            <div className="glass-card rounded-2xl p-6 mb-4">
              <pre className="whitespace-pre-wrap text-white/85 leading-relaxed text-sm font-sans">{speech}</pre>
            </div>

            <div className="flex gap-3">
              <button
                onClick={copyToClipboard}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all border border-white/10 hover:border-purple-400/50 text-white/70 hover:text-white text-sm"
                style={{ background: "rgba(255,255,255,0.05)" }}
              >
                {copied ? (
                  <>
                    <CheckCheck size={16} className="text-green-400" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy size={16} /> Copy Speech
                  </>
                )}
              </button>
              <button
                onClick={downloadSpeech}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium text-sm btn-primary text-white"
              >
                <Download size={16} /> Download .txt
              </button>
            </div>

            <button
              onClick={() => {
                setStep(3);
                setSpeech("");
              }}
              className="w-full mt-3 py-2.5 rounded-xl text-sm text-white/40 hover:text-white/60 transition-colors border border-white/5 hover:border-white/10"
            >
              Regenerate with same inputs
            </button>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 text-white/25 text-xs">
        SpeechCraft AI · Powered by Claude · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

function LandingHero({ onStart }: { onStart: () => void }) {
  return (
    <div className="text-center fade-in">
      <div
        className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium mb-8 border border-purple-400/30 text-purple-300"
        style={{ background: "rgba(102,126,234,0.1)" }}
      >
        <Sparkles size={13} /> AI-Powered Speech Generation
      </div>

      <h1 className="text-5xl sm:text-6xl font-bold text-white leading-tight mb-6">
        Craft Powerful
        <br />
        <span className="gradient-text">Speeches in Seconds</span>
      </h1>

      <p className="text-lg text-white/55 max-w-xl mx-auto mb-10 leading-relaxed">
        Tell us your topic, describe your vision, and let AI write a professional speech
        tailored perfectly to your audience and style.
      </p>

      <button
        onClick={onStart}
        className="btn-primary inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl text-white font-semibold text-lg"
      >
        <Mic size={20} /> Start Writing My Speech <ChevronRight size={18} />
      </button>

      <p className="text-white/25 text-sm mt-4">No signup required · Free to try</p>

      {/* Feature cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-16">
        {[
          {
            icon: <Zap size={20} />,
            title: "Instant Generation",
            desc: "Professional speeches ready in under 30 seconds",
          },
          {
            icon: <FileText size={20} />,
            title: "File Context",
            desc: "Upload references, notes, or outlines for richer speeches",
          },
          {
            icon: <Volume2 size={20} />,
            title: "Multiple Styles",
            desc: "From wedding toasts to boardroom presentations",
          },
        ].map((f) => (
          <div key={f.title} className="glass-card rounded-xl p-5 text-left">
            <div className="w-9 h-9 rounded-lg btn-primary flex items-center justify-center text-white mb-3">
              {f.icon}
            </div>
            <h3 className="font-semibold text-white text-sm mb-1">{f.title}</h3>
            <p className="text-white/45 text-xs leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center justify-center gap-2 mb-2">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all ${
              i + 1 <= current
                ? "btn-primary text-white"
                : "border border-white/20 text-white/30"
            }`}
          >
            {i + 1}
          </div>
          {i < total - 1 && (
            <div
              className="w-12 h-0.5 rounded"
              style={
                i + 1 < current
                  ? { background: "linear-gradient(135deg, #667eea, #764ba2)" }
                  : { background: "rgba(255,255,255,0.1)" }
              }
            />
          )}
        </div>
      ))}
      <span className="ml-3 text-sm text-white/40">
        Step {current} of {total}
      </span>
    </div>
  );
}
