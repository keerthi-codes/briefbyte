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
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-6xl mx-auto w-full space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 clay-card">
            <div>
              <div className="flex items-center space-x-2 text-emerald-700 text-xs font-mono font-bold mb-1">
                <BarChart3 className="w-4 h-4" />
                <span>Learning Telemetry</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                AI Learning Analytics
              </h1>
              <p className="text-xs text-slate-600 mt-1">
                Empirical breakdown of notes processed, study time, concept mastery trends, and weak topic alerts.
              </p>
            </div>
          </div>

          {/* Top Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="p-5 clay-card">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Total Study Time</span>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">{data?.study_time_hours || 18.4} <span className="text-xs text-slate-500 font-normal">hrs</span></p>
            </div>

            <div className="p-5 clay-card">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Overall Mastery Score</span>
              <p className="text-3xl font-extrabold text-emerald-600 mt-2">{data?.overall_mastery_percentage || 78.5}%</p>
            </div>

            <div className="p-5 clay-card">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Notes Processed</span>
              <p className="text-3xl font-extrabold text-indigo-600 mt-2">{data?.notes_processed || 1}</p>
            </div>

            <div className="p-5 clay-card">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Study Streak</span>
              <p className="text-3xl font-extrabold text-amber-600 mt-2">{data?.study_streak_days || 14} <span className="text-xs text-slate-500 font-normal">days</span></p>
            </div>
          </div>

          {/* Subject Breakdown Progress Bars */}
          <div className="p-6 clay-card space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
              Mastery Score Breakdown by Subject
            </h3>

            <div className="space-y-4 pt-2">
              <div>
                <div className="flex justify-between text-xs font-bold text-slate-800 mb-1.5">
                  <span>Artificial Intelligence</span>
                  <span className="font-mono text-emerald-700">82%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 w-[82%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-800 mb-1.5">
                  <span>Mathematics</span>
                  <span className="font-mono text-teal-700">74%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-teal-500 to-cyan-500 w-[74%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-bold text-slate-800 mb-1.5">
                  <span>Computer Science</span>
                  <span className="font-mono text-indigo-700">92%</span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 w-[92%]" />
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity Timeline */}
          <div className="p-6 clay-card space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
              Recent Activity Timeline
            </h3>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Reviewed 12 Flashcards</h4>
                    <p className="text-[11px] text-slate-500 font-mono">Artificial Intelligence</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-400">2 hours ago</span>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">Scored 85% on Calculus Quiz</h4>
                    <p className="text-[11px] text-slate-500 font-mono">Mathematics</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-slate-400">Yesterday</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
