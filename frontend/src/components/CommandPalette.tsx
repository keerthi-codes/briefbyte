"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Search, BookOpen, Zap, X, ArrowRight } from "lucide-react";
import Link from "next/link";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        isOpen ? onClose() : null;
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`http://localhost:8000/api/search?query=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results || []);
        } else {
          setResults(getFallbackSearch(query));
        }
      } catch {
        setResults(getFallbackSearch(query));
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [query]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!isOpen || !mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-slate-900/40 backdrop-blur-md transition-all animate-fadeIn">
      <div className="w-full max-w-2xl bg-white border border-slate-300 rounded-3xl shadow-2xl overflow-hidden font-sans">
        {/* Search Input Bar */}
        <div className="flex items-center px-5 py-4 border-b border-slate-200 bg-slate-50">
          <Search className="w-5 h-5 text-emerald-600 mr-3 flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, OCR text, formulas, flashcards, concepts... (Cmd+K)"
            className="w-full bg-transparent text-slate-900 placeholder-slate-500 focus:outline-none text-sm font-bold tracking-tight"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-xl hover:bg-slate-200 transition ml-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-4 space-y-2">
          {loading ? (
            <div className="py-8 text-center text-slate-600 text-xs font-mono font-bold animate-pulse">
              Searching knowledge graph & OCR text...
            </div>
          ) : results.length > 0 ? (
            results.map((item, idx) => (
              <Link
                key={idx}
                href={item.type === "note" ? `/notes/${item.id}` : "/flashcards"}
                onClick={onClose}
                className="flex items-start justify-between p-4 rounded-2xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition group shadow-sm"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-700 mt-0.5 font-bold">
                    {item.type === "note" ? (
                      <BookOpen className="w-4 h-4" />
                    ) : (
                      <Zap className="w-4 h-4 text-emerald-600" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 group-hover:text-emerald-700 transition">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-600 line-clamp-1 mt-0.5 font-medium">{item.snippet}</p>
                    <span className="inline-block text-[10px] uppercase font-mono font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800 mt-2 border border-slate-300">
                      {item.subject}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-600 transition transform group-hover:translate-x-1" />
              </Link>
            ))
          ) : query ? (
            <div className="py-8 text-center text-slate-600 text-xs font-mono font-bold">
              No direct matches found for "{query}". Try "neural", "calculus", or "perceptron".
            </div>
          ) : (
            <div className="py-4 px-2 space-y-3">
              <span className="text-[11px] font-extrabold font-mono text-slate-700 uppercase tracking-wider">Quick Suggestions</span>
              <div className="flex flex-wrap gap-2.5">
                {[
                  "Neural Networks",
                  "Activation Functions",
                  "Gradient Vector",
                  "BST Properties",
                  "Backpropagation"
                ].map((term) => (
                  <button
                    key={term}
                    onClick={() => setQuery(term)}
                    className="px-4 py-2 bg-slate-100 hover:bg-emerald-600 text-slate-800 hover:text-white text-xs font-bold rounded-xl border border-slate-300 transition shadow-sm"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-600 font-mono font-semibold">
          <span>Tip: Semantic Search searches OCR text + summaries</span>
          <span className="bg-slate-200 px-2 py-0.5 rounded-md text-slate-800 font-bold">ESC to close</span>
        </div>
      </div>
    </div>,
    document.body
  );
};

function getFallbackSearch(q: string) {
  const queryLower = q.toLowerCase();
  const mockItems = [
    {
      id: 1,
      type: "note",
      title: "Neural Networks & Deep Learning Fundamentals",
      snippet: "Perceptron architecture, Sigmoid vs ReLU activation functions, and backpropagation loss optimization.",
      subject: "Artificial Intelligence"
    },
    {
      id: 2,
      type: "note",
      title: "Multivariable Calculus & Partial Derivatives",
      snippet: "Gradient vector grad(f), directional derivatives, and Lagrange Multipliers.",
      subject: "Mathematics"
    },
    {
      id: 3,
      type: "flashcard",
      title: "Perceptron Linear Formula",
      snippet: "z = w^T * x + b equation for activation calculation.",
      subject: "Artificial Intelligence"
    }
  ];

  return mockItems.filter(
    (item) => item.title.toLowerCase().includes(queryLower) || item.snippet.toLowerCase().includes(queryLower)
  );
}
