"use client";

import { useState } from "react";

const TONES = [
  { value: "warm", label: "Warm & Empathetic" },
  { value: "professional", label: "Professional & Direct" },
  { value: "apologetic", label: "Apologetic & Generous" },
];

export default function Home() {
  const [form, setForm] = useState({
    complaint: "",
    tone: "",
    product: "",
    action: "",
  });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const generate = async () => {
    if (!form.complaint.trim()) {
      setError("Please describe the customer's message.");
      return;
    }
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }
      setResult(data.result);
    } catch {
      setError("Failed to connect to the generation service.");
    } finally {
      setLoading(false);
    }
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatResult = (text: string) =>
    text
      .replace(/## ✉️ Reply 1/g, '<h2 style="color:#15803d;font-weight:800;font-size:0.95rem;margin-top:22px;margin-bottom:12px;padding-bottom:5px;border-bottom:2px solid #dcfce7">✉️ Reply 1 — Warm & Empathetic</h2>')
      .replace(/## ✉️ Reply 2/g, '<h2 style="color:#1d4ed8;font-weight:800;font-size:0.95rem;margin-top:22px;margin-bottom:12px;padding-bottom:5px;border-bottom:2px solid #dbeafe">✉️ Reply 2 — Professional & Solution-Focused</h2>')
      .replace(/## ✉️ Reply 3/g, '<h2 style="color:#b45309;font-weight:800;font-size:0.95rem;margin-top:22px;margin-bottom:12px;padding-bottom:5px;border-bottom:2px solid #fef3c7">✉️ Reply 3 — Apologetic & Generous</h2>')
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:#374151">$1</strong>')
      .replace(/\n/g, '<br/>');

  return (
    <main className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50">
      <header className="bg-white/80 backdrop-blur-sm border-b border-teal-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">🎧</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900">AI Support Reply Generator</h1>
            <p className="text-xs text-gray-400">Empathetic support replies in seconds · Powered by DeepSeek</p>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="text-center mb-10 space-y-1">
          <h2 className="text-4xl font-extrabold text-gray-900">Handle every customer with care 🎧</h2>
          <p className="text-gray-500 text-sm max-w-lg mx-auto">
            Paste a customer complaint — get 3 tailored support replies at different empathy levels, ready to copy and send.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Input */}
          <div className="bg-white rounded-2xl shadow-lg border border-teal-100 p-6 space-y-5">
            <h3 className="font-bold text-gray-800 text-sm uppercase tracking-wide">Customer Message</h3>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Customer Complaint / Message *</label>
              <textarea name="complaint" value={form.complaint} onChange={handleChange}
                placeholder="Paste the customer's message here:&#10;&#10;e.g. I've been charged twice for my subscription and no one has responded to my emails. This is completely unacceptable and I want a refund immediately."
                rows={5}
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent resize-none transition-all" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Preferred Tone</label>
              <div className="flex gap-3">
                {TONES.map((t) => (
                  <button key={t.value} onClick={() => setForm((p) => ({ ...p, tone: t.value }))}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-medium transition-all ${form.tone === t.value ? "bg-teal-600 text-white shadow" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}>
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Product / Service</label>
              <input type="text" name="product" value={form.product} onChange={handleChange}
                placeholder="e.g. Luna Pro subscription, Acme SaaS"
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1.5">Action Taken</label>
              <input type="text" name="action" value={form.action} onChange={handleChange}
                placeholder="e.g. Issued full refund, escalated to billing team, sent redemption link"
                className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 focus:border-transparent transition-all" />
            </div>

            <button onClick={generate} disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600 text-white font-bold text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? (
                <span><span className="animate-spin">⚙️</span> Writing replies...</span>
              ) : (
                <span>🎧 Generate Support Replies</span>
              )}
            </button>

            {error && <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-600">{error}</div>}
          </div>

          {/* Output */}
          <div>
            {result ? (
              <div className="bg-white rounded-2xl shadow-lg border border-teal-100 overflow-hidden h-full">
                <div className="bg-gradient-to-r from-teal-500 to-cyan-500 px-6 py-4 flex items-center justify-between">
                  <h3 className="text-white font-bold text-sm">🎧 Support Replies</h3>
                  <button onClick={copyResult}
                    className="text-xs text-white/90 hover:text-white bg-white/20 hover:bg-white/30 px-3 py-1.5 rounded-lg transition-all">
                    {copied ? "✅ Copied!" : "📋 Copy"}
                  </button>
                </div>
                <div className="px-6 py-5 overflow-y-auto max-h-[70vh]">
                  <div className="text-gray-700 text-sm" style={{ fontSize: "0.88rem", lineHeight: "1.85" }}
                    dangerouslySetInnerHTML={{ __html: formatResult(result) }} />
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-2xl shadow-lg border border-teal-100 p-8 text-center h-full flex flex-col justify-center items-center">
                <span className="text-5xl mb-4">🎧</span>
                <p className="text-base font-medium text-gray-500">No replies yet</p>
                <p className="text-xs text-gray-400 mt-1">Paste a customer message and click Generate</p>
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-10 pb-4">AI Support Reply Generator · {new Date().getFullYear()}</p>
      </div>
    </main>
  );
}
