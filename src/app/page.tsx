"use client";

import { useState, useEffect } from "react";

interface LogEntry {
  id: string;
  timestamp: string;
  app: string;
  endpoint: string;
  model: string;
  tokens: number;
  latency: number;
  status: "success" | "error" | "timeout";
  cost: number;
}

const MOCK_LOGS: LogEntry[] = [
  { id: "1", timestamp: "12:23:01", app: "ai-agent-orchestrator", endpoint: "/api/orchestrate", model: "deepseek-chat", tokens: 3200, latency: 2400, status: "success", cost: 0.0032 },
  { id: "2", timestamp: "12:22:58", app: "ai-memory-manager", endpoint: "/api/search", model: "deepseek-chat", tokens: 890, latency: 1200, status: "success", cost: 0.0009 },
  { id: "3", timestamp: "12:22:45", app: "ai-rag-knowledge-base", endpoint: "/api/rag", model: "deepseek-chat", tokens: 4100, latency: 3800, status: "success", cost: 0.0041 },
  { id: "4", timestamp: "12:22:30", app: "ai-code-interpreter", endpoint: "/api/interpret", model: "deepseek-chat", tokens: 2900, latency: 2100, status: "success", cost: 0.0029 },
  { id: "5", timestamp: "12:22:15", app: "ai-multimodal-analyzer", endpoint: "/api/analyze", model: "deepseek-chat", tokens: 1800, latency: 1900, status: "success", cost: 0.0018 },
  { id: "6", timestamp: "12:22:00", app: "ai-voice-interface", endpoint: "/api/chat", model: "deepseek-chat", tokens: 1400, latency: 1600, status: "success", cost: 0.0014 },
  { id: "7", timestamp: "12:21:40", app: "ai-agent-dashboard", endpoint: "/api/stats", model: "—", tokens: 0, latency: 50, status: "success", cost: 0 },
  { id: "8", timestamp: "12:21:20", app: "ai-data-agent", endpoint: "/api/query", model: "deepseek-chat", tokens: 3600, latency: 2900, status: "success", cost: 0.0036 },
  { id: "9", timestamp: "12:20:55", app: "ai-agent-orchestrator", endpoint: "/api/orchestrate", model: "deepseek-chat", tokens: 2800, latency: 2200, status: "success", cost: 0.0028 },
  { id: "10", timestamp: "12:20:30", app: "ai-career-change", endpoint: "/api/generate", model: "deepseek-chat", tokens: 4200, latency: 3500, status: "error", cost: 0.0042 },
  { id: "11", timestamp: "12:20:10", app: "ai-social-analytics", endpoint: "/api/generate", model: "deepseek-chat", tokens: 3100, latency: 2600, status: "success", cost: 0.0031 },
  { id: "12", timestamp: "12:19:45", app: "ai-feature-matrix", endpoint: "/api/generate", model: "deepseek-chat", tokens: 2500, latency: 2000, status: "success", cost: 0.0025 },
  { id: "13", timestamp: "12:19:20", app: "ai-invoice-reminder", endpoint: "/api/generate", model: "deepseek-chat", tokens: 1900, latency: 1700, status: "success", cost: 0.0019 },
  { id: "14", timestamp: "12:18:55", app: "ai-landing-page", endpoint: "/api/generate", model: "deepseek-chat", tokens: 5100, latency: 4100, status: "timeout", cost: 0.0051 },
  { id: "15", timestamp: "12:18:30", app: "ai-code-review", endpoint: "/api/review", model: "deepseek-chat", tokens: 4700, latency: 3900, status: "success", cost: 0.0047 },
];

const APPS = ["all", "ai-agent-orchestrator", "ai-memory-manager", "ai-rag-knowledge-base", "ai-code-interpreter", "ai-multimodal-analyzer", "ai-voice-interface", "ai-data-agent"];

export default function Home() {
  const [logs, setLogs] = useState<LogEntry[]>(MOCK_LOGS);
  const [filterApp, setFilterApp] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const filtered = logs.filter((l) => {
    if (filterApp !== "all" && l.app !== filterApp) return false;
    if (filterStatus !== "all" && l.status !== filterStatus) return false;
    return true;
  });

  const totalTokens = filtered.reduce((s, l) => s + l.tokens, 0);
  const totalCost = filtered.reduce((s, l) => s + l.cost, 0);
  const avgLatency = filtered.filter((l) => l.latency > 0).reduce((s, l, _, a) => s + l.latency / a.length, 0);
  const errorCount = filtered.filter((l) => l.status !== "success").length;
  const successRate = Math.round(((filtered.length - errorCount) / filtered.length) * 100);

  const latencyByApp: Record<string, number> = {};
  const tokensByApp: Record<string, number> = {};
  filtered.forEach((l) => {
    latencyByApp[l.app] = Math.max(latencyByApp[l.app] || 0, l.latency);
    tokensByApp[l.app] = (tokensByApp[l.app] || 0) + l.tokens;
  });
  const topApps = Object.entries(tokensByApp).sort((a, b) => b[1] - a[1]).slice(0, 6);

  const statusColor = (s: string) => {
    if (s === "success") return "bg-emerald-500/20 text-emerald-300";
    if (s === "error") return "bg-red-500/20 text-red-300";
    if (s === "timeout") return "bg-amber-500/20 text-amber-300";
    return "text-slate-400";
  };

  return (
    <main className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-white/10 bg-slate-950/90 sticky top-0 z-10 backdrop-blur">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🔍</span>
            <div>
              <h1 className="text-white font-bold text-lg">AI Observability Panel</h1>
              <p className="text-slate-500 text-xs">LLM traces · Token tracking · Latency · DeepSeek</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-white font-mono text-sm">{time.toLocaleTimeString()}</p>
              <p className="text-slate-500 text-xs">Pacific Time</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-5 gap-4">
          {[
            { label: "Total Tokens", value: totalTokens.toLocaleString(), sub: "DeepSeek API", emoji: "🔢", color: "text-violet-300" },
            { label: "Est. Cost", value: `$${totalCost.toFixed(4)}`, sub: "@ $0.001/1K tokens", emoji: "💰", color: "text-amber-300" },
            { label: "Avg Latency", value: `${Math.round(avgLatency)}ms`, sub: "per request", emoji: "⚡", color: "text-cyan-300" },
            { label: "Success Rate", value: `${successRate}%`, sub: `${errorCount} failed/timeout`, emoji: "✅", color: errorCount > 0 ? "text-amber-300" : "text-emerald-300" },
            { label: "Requests", value: String(filtered.length), sub: "in current view", emoji: "📨", color: "text-blue-300" },
          ].map((kpi) => (
            <div key={kpi.label} className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xl">{kpi.emoji}</span>
                <span className={`text-xl font-bold ${kpi.color}`}>{kpi.value}</span>
              </div>
              <p className="text-white font-semibold text-xs">{kpi.label}</p>
              <p className="text-slate-500 text-xs">{kpi.sub}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-xl px-5 py-3">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wide">� Filter:</span>
          <select value={filterApp} onChange={(e) => setFilterApp(e.target.value)}
            className="bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400">
            {APPS.map((a) => <option key={a} value={a}>{a === "all" ? "All Apps" : a}</option>)}
          </select>
          <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-white/10 border border-white/10 rounded-lg px-3 py-1.5 text-white text-xs focus:outline-none focus:ring-2 focus:ring-indigo-400">
            <option value="all">All Statuses</option>
            <option value="success">Success</option>
            <option value="error">Error</option>
            <option value="timeout">Timeout</option>
          </select>
          <button onClick={() => { setFilterApp("all"); setFilterStatus("all"); }}
            className="ml-auto px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 text-xs border border-white/10 transition-all">
            Reset
          </button>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Latency Bar Chart */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <p className="text-white font-bold text-xs mb-4 uppercase tracking-wide">⚡ Latency by App (ms)</p>
            <div className="space-y-2.5">
              {topApps.map(([app, tokens]) => {
                const lat = latencyByApp[app] || 0;
                const max = Math.max(...topApps.map(([, t]) => latencyByApp[t] || 0), 1);
                return (
                  <div key={app} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400 truncate max-w-32">{app}</span>
                      <span className="text-cyan-300 font-mono">{lat}ms</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full" style={{ width: `${(lat / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Token Bar Chart */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <p className="text-white font-bold text-xs mb-4 uppercase tracking-wide">🔢 Tokens by App</p>
            <div className="space-y-2.5">
              {topApps.map(([app, tokens]) => {
                const max = Math.max(...topApps.map(([, t]) => t), 1);
                return (
                  <div key={app} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400 truncate max-w-32">{app}</span>
                      <span className="text-violet-300 font-mono">{Number(tokens).toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-2">
                      <div className="bg-gradient-to-r from-violet-500 to-purple-500 h-2 rounded-full" style={{ width: `${(Number(tokens) / max) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Status Breakdown */}
          <div className="bg-white/5 border border-white/10 rounded-2xl p-5">
            <p className="text-white font-bold text-xs mb-4 uppercase tracking-wide">📊 Status Breakdown</p>
            <div className="space-y-3">
              {[
                { label: "Success", count: filtered.filter((l) => l.status === "success").length, color: "bg-emerald-500", pct: `${Math.round((filtered.filter((l) => l.status === "success").length / filtered.length) * 100)}%` },
                { label: "Error", count: filtered.filter((l) => l.status === "error").length, color: "bg-red-500", pct: `${Math.round((filtered.filter((l) => l.status === "error").length / filtered.length) * 100)}%` },
                { label: "Timeout", count: filtered.filter((l) => l.status === "timeout").length, color: "bg-amber-500", pct: `${Math.round((filtered.filter((l) => l.status === "timeout").length / filtered.length) * 100)}%` },
              ].map(({ label, count, color, pct }) => (
                <div key={label} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">{label}</span>
                    <span className="text-white font-semibold">{count} ({pct})</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-2">
                    <div className={`${color} h-2 rounded-full`} style={{ width: pct }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trace Log */}
        <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 bg-white/5 border-b border-white/10">
            <p className="text-white font-bold text-xs uppercase tracking-wide">📨 LLM Request Log</p>
            <span className="text-slate-500 text-xs">{filtered.length} requests</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {["Time", "App", "Endpoint", "Model", "Tokens", "Latency", "Cost", "Status"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-slate-400 font-semibold uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((log, i) => (
                  <tr key={log.id} className={`border-b border-white/5 ${i % 2 === 0 ? "" : "bg-white/[0.02]"}`}>
                    <td className="px-4 py-3 text-xs text-slate-400 font-mono">{log.timestamp}</td>
                    <td className="px-4 py-3 text-xs text-slate-200 max-w-36 truncate">{log.app}</td>
                    <td className="px-4 py-3 text-xs text-slate-400 font-mono">{log.endpoint}</td>
                    <td className="px-4 py-3 text-xs text-slate-400">{log.model}</td>
                    <td className="px-4 py-3 text-xs text-violet-300 font-mono">{log.tokens > 0 ? log.tokens.toLocaleString() : "—"}</td>
                    <td className="px-4 py-3 text-xs font-mono" style={{ color: log.latency > 3000 ? "#fbbf24" : log.latency > 1000 ? "#60a5fa" : "#34d399" }}>
                      {log.latency > 0 ? `${log.latency}ms` : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-amber-300 font-mono">{log.cost > 0 ? `$${log.cost.toFixed(4)}` : "—"}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${statusColor(log.status)}`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-slate-600 pb-8">AI Observability Panel · {new Date().getFullYear()} · Self-hosted LLM tracing</p>
    </main>
  );
}
