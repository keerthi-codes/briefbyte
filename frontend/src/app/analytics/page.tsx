"use client";

import React, { useState, useEffect } from "react";
import { Sidebar, Header } from "@/components/Navigation";
import { fetchAnalytics, AnalyticsData } from "@/lib/api";
import {
  BarChart3,
  TrendingUp,
  Clock,
  Award,
  BookOpen,
  CheckCircle2,
  AlertCircle
} from "lucide-react";

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    async function loadStats() {
      try {
        const stats = await fetchAnalytics();
        setData(stats);
      } catch (err) {
        console.error(err);
      }
    }
    loadStats();
  }, []);

  return (
    <div className="flex min-h-screen bg-background text-zinc-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-7xl mx-auto w-full space-y-8 animate-fadeIn">
          <div>
            <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2">
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Learning Telemetry</span>
            </div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              AI Learning Analytics
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Empirical breakdown of notes processed, study time, concept mastery trends, and weak topic alerts.
            </p>
          </div>

          {/* Top Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 rounded-2xl bg-surface border border-border">
              <span className="text-xs text-zinc-400 font-medium">Total Study Time</span>
              <p className="text-3xl font-extrabold text-white mt-2">{data?.study_time_hours || 18.4} <span className="text-sm text-zinc-400 font-normal">hrs</span></p>
            </div>

            <div className="p-5 rounded-2xl bg-surface border border-border">
              <span className="text-xs text-zinc-400 font-medium">Overall Mastery Score</span>
              <p className="text-3xl font-extrabold text-cyan-400 mt-2">{data?.overall_mastery_percentage || 78.5}%</p>
            </div>

            <div className="p-5 rounded-2xl bg-surface border border-border">
              <span className="text-xs text-zinc-400 font-medium">Notes Processed</span>
              <p className="text-3xl font-extrabold text-indigo-400 mt-2">{data?.notes_processed || 8}</p>
            </div>

            <div className="p-5 rounded-2xl bg-surface border border-border">
              <span className="text-xs text-zinc-400 font-medium">Study Streak</span>
              <p className="text-3xl font-extrabold text-amber-400 mt-2">{data?.study_streak_days || 14} <span className="text-sm text-zinc-400 font-normal">days</span></p>
            </div>
          </div>

          {/* Subject Mastery Visual Progress Bars */}
          <div className="p-6 rounded-2xl bg-surface border border-border space-y-6">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono text-indigo-400">
              Mastery Score Breakdown by Subject
            </h3>

            <div className="space-y-4">
              {data?.mastery_by_subject.map((item, idx) => (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-zinc-200">{item.subject}</span>
                    <span className="font-mono text-indigo-400">{item.score}%</span>
                  </div>
                  <div className="w-full bg-zinc-800 h-3 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-indigo-500 via-purple-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activity Log */}
          <div className="p-6 rounded-2xl bg-surface border border-border space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono text-cyan-400">
              Recent Activity Timeline
            </h3>

            <div className="space-y-3">
              {data?.recent_activity.map((act, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-surface-elevated border border-border flex items-center justify-between text-xs">
                  <div className="flex items-center space-x-3">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <div>
                      <p className="font-bold text-white">{act.action}</p>
                      <span className="text-[10px] text-zinc-500 font-mono">{act.subject}</span>
                    </div>
                  </div>
                  <span className="text-zinc-500 font-mono">{act.time}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
