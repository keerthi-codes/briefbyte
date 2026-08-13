"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight, Lock, Mail, UserCheck } from "lucide-react";

export default function StudentLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("student@notewise.ai");
  const [password, setPassword] = useState("••••••••");
  const [remember, setRemember] = useState(true);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-[#f1f3f8] text-slate-800 flex flex-col justify-center items-center p-6 select-none relative overflow-hidden font-sans">
      {/* Background soft ambient bright glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-400/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-teal-400/20 rounded-full blur-[120px] pointer-events-none" />

      {/* Brand Icon Header */}
      <div className="text-center mb-8 space-y-2">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 p-0.5 mx-auto shadow-md flex items-center justify-center clay-badge">
          <div className="w-full h-full bg-white rounded-[22px] flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-emerald-600" />
          </div>
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">NoteWise AI</h1>
        <p className="text-xs text-slate-600 font-medium">Student Study Portal & Notes Digitizer</p>
      </div>

      {/* Bright Claymorphic Login Card */}
      <div className="w-full max-w-md clay-card p-8 space-y-6 relative z-10">
        <div className="text-center space-y-1">
          <h2 className="text-xl font-bold text-slate-900">Student Sign In</h2>
          <p className="text-xs text-slate-500">Access your digitized notes & study map</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 ml-1">Student Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@university.edu"
                className="w-full pl-11 pr-4 py-3 clay-input text-xs text-slate-900 placeholder-slate-400 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5 ml-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-4 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-11 pr-4 py-3 clay-input text-xs text-slate-900 font-medium"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-slate-600 px-1">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="accent-emerald-600 rounded"
              />
              <span>Remember me</span>
            </label>
            <a href="#" className="hover:text-emerald-600 font-medium transition">Forgot password?</a>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 clay-button-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition"
          >
            <span>Sign In to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-slate-200/60 text-center">
          <button
            onClick={() => router.push("/dashboard")}
            className="w-full py-3 clay-button-secondary text-xs font-semibold flex items-center justify-center space-x-2"
          >
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>Instant Demo Quick Access ➔</span>
          </button>
        </div>
      </div>

      <footer className="mt-8 text-center text-xs text-slate-500 font-mono">
        Protected by NoteWise Student Auth Security
      </footer>
    </div>
  );
}
