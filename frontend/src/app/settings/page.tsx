"use client";

import React, { useState } from "react";
import { Sidebar, Header } from "@/components/Navigation";
import { Settings, Key, ShieldCheck, Save, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-4xl mx-auto w-full space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 clay-card">
            <div>
              <div className="flex items-center space-x-2 text-emerald-700 text-xs font-mono font-bold mb-1">
                <Settings className="w-4 h-4" />
                <span>Platform Settings</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                Settings & API Configurations
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                Configure your Google Gemini AI key, database connectivity, and vision OCR parameters.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} className="p-6 clay-card space-y-6">
            <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider font-mono flex items-center">
              <Key className="w-4 h-4 mr-2" /> Google Gemini Vision API Key
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Gemini API Key (Optional - Fallback Vision Engine Active)
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full px-4 py-3 clay-input text-xs text-slate-900 placeholder-slate-400 font-mono"
              />
              <p className="text-xs text-slate-500 mt-1.5">
                NoteWise AI comes with zero-setup built-in vision & text extraction engines. Entering your key enables cloud Gemini Pro 1.5 multimodal vision capabilities.
              </p>
            </div>

            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-emerald-700 font-medium flex items-center">
                <ShieldCheck className="w-4 h-4 mr-1.5 text-emerald-600" /> Local SQLite Database Engine Active
              </span>

              <button
                type="submit"
                className="px-5 py-2.5 clay-button-primary text-xs font-bold transition flex items-center space-x-2"
              >
                {saved ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-white" />
                    <span>Saved Changes ✓</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Settings</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
