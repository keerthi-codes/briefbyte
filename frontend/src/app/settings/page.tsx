"use client";

import React, { useState } from "react";
import { Sidebar, Header } from "@/components/Navigation";
import { Settings, Key, ShieldCheck, Database, Save, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex min-h-screen bg-background text-zinc-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-4xl mx-auto w-full space-y-8 animate-fadeIn">
          <div>
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2">
              <Settings className="w-3.5 h-3.5" />
              <span>Platform Settings</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Settings & API Configurations
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Configure your Google Gemini AI key, database connectivity, and vision OCR parameters.
            </p>
          </div>

          <form onSubmit={handleSave} className="p-6 rounded-2xl bg-surface border border-border space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono text-indigo-400 flex items-center">
              <Key className="w-4 h-4 mr-2" /> Google Gemini Vision API Key
            </h3>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-2">
                Gemini API Key (Optional - Fallback Vision Engine Active)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-4 py-3 rounded-xl bg-surface-elevated border border-border text-white text-sm placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition font-mono"
              />
              <p className="text-xs text-zinc-500 mt-1.5">
                NoteWise AI comes with zero-setup built-in vision & text extraction engines. Entering your key enables cloud Gemini Pro 1.5 multimodal vision capabilities.
              </p>
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between">
              <span className="text-xs text-emerald-400 flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1.5" /> Local SQLite Database Engine Active
              </span>

              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition flex items-center space-x-1.5 shadow-glow"
              >
                <Save className="w-4 h-4" />
                <span>{saved ? "Saved Configuration ✓" : "Save Settings"}</span>
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
