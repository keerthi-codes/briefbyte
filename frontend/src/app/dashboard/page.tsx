"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Sidebar, Header } from "@/components/Navigation";
import { fetchNotes, fetchAnalytics, Note, AnalyticsData } from "@/lib/api";
import {
  FileText,
  Plus,
  Network,
  Zap,
  Sparkles,
  ArrowUpRight,
  UploadCloud
} from "lucide-react";

export default function DashboardPage() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [notesData, statsData] = await Promise.all([fetchNotes(), fetchAnalytics()]);
        setNotes(notesData);
        setAnalytics(statsData);
      } catch (e) {
        console.error(e);
      }
    }
    loadData();
  }, []);

  return (
    <div className="flex min-h-screen bg-[#f1f3f8] text-slate-800 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-6xl mx-auto w-full space-y-8">
          {/* Header Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 clay-card">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Student Dashboard</h1>
              <p className="text-xs text-slate-600 mt-1">
                Digitized handwritten notes, interactive study map, and spaced repetition queue.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <Link
                href="/upload"
                className="px-4 py-2.5 clay-button-primary text-xs font-bold transition flex items-center space-x-2"
              >
                <Plus className="w-4 h-4" />
                <span>Upload Note</span>
              </Link>
              <Link
                href="/study-map"
                className="px-4 py-2.5 clay-button-secondary text-xs font-semibold transition flex items-center space-x-2"
              >
                <Network className="w-4 h-4 text-emerald-600" />
                <span>Knowledge Map</span>
              </Link>
            </div>
          </div>

          {/* Stats Clay Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-5">
            <div className="p-5 clay-card">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Digitized Notes</span>
              <p className="text-3xl font-extrabold text-slate-900 mt-2">{notes.length}</p>
            </div>

            <div className="p-5 clay-card">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Concept Mastery</span>
              <p className="text-3xl font-extrabold text-emerald-600 mt-2">{notes.length > 0 ? (analytics?.overall_mastery_percentage || 78.5) : 0}%</p>
            </div>

            <div className="p-5 clay-card">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Study Streak</span>
              <p className="text-3xl font-extrabold text-amber-600 mt-2">{notes.length > 0 ? (analytics?.study_streak_days || 1) : 0} <span className="text-xs font-normal text-slate-500">days</span></p>
            </div>

            <div className="p-5 clay-card">
              <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Review Overdue</span>
              <p className="text-3xl font-extrabold text-rose-600 mt-2">0</p>
            </div>
          </div>

          {/* Module Links */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Link href="/study-map" className="p-5 clay-card flex items-center space-x-4 group">
              <div className="p-3 rounded-2xl bg-emerald-500/15 text-emerald-600 clay-badge">
                <Network className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-600 transition">Knowledge Map</h3>
                <p className="text-xs text-slate-500 mt-0.5">Subject & concept dependencies</p>
              </div>
            </Link>

            <Link href="/flashcards" className="p-5 clay-card flex items-center space-x-4 group">
              <div className="p-3 rounded-2xl bg-teal-500/15 text-teal-600 clay-badge">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-teal-600 transition">Flashcards Deck</h3>
                <p className="text-xs text-slate-500 mt-0.5">Spaced repetition recall</p>
              </div>
            </Link>

            <Link href="/quizzes" className="p-5 clay-card flex items-center space-x-4 group">
              <div className="p-3 rounded-2xl bg-indigo-500/15 text-indigo-600 clay-badge">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition">AI Quiz Engine</h3>
                <p className="text-xs text-slate-500 mt-0.5">MCQs & short answer tests</p>
              </div>
            </Link>
          </div>

          {/* Notes Grid Section */}
          <div id="notes" className="space-y-4">
            <h2 className="text-xs font-bold text-slate-600 uppercase tracking-wider font-mono">
              Digitized Notes
            </h2>

            {notes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {notes.map((note) => (
                  <div key={note.id} className="p-6 clay-card space-y-4 flex flex-col justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                          {note.subject_name || "General"}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-600 font-bold bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                          OCR Accuracy: {Math.round(note.ocr_confidence * 100)}%
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900">
                        {note.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {note.description || note.raw_text?.slice(0, 120)}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs">
                      <span className="text-slate-500 font-mono text-[11px]">
                        Created {new Date(note.created_at).toLocaleDateString()}
                      </span>

                      <Link
                        href={`/notes/${note.id}`}
                        className="px-3.5 py-1.5 clay-button-secondary text-xs font-bold transition flex items-center space-x-1.5"
                      >
                        <span>Open Note</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              /* Empty State when no notes have been uploaded yet */
              <div className="p-12 clay-card text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-600 flex items-center justify-center mx-auto clay-badge">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">No Digitized Notes Yet</h3>
                <p className="text-xs text-slate-600 max-w-sm mx-auto">
                  Upload your handwritten note image or PDF to start digitizing, generating flashcards, and building your study map.
                </p>
                <Link
                  href="/upload"
                  className="inline-flex items-center space-x-2 px-5 py-2.5 clay-button-primary text-xs font-bold transition"
                >
                  <Plus className="w-4 h-4" />
                  <span>Upload Your First Note</span>
                </Link>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
