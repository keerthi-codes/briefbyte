"use client";

import React, { useState, useEffect } from "react";
import { Search, BookOpen, Layers, Zap, X, ArrowRight } from "lucide-react";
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

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/70 backdrop-blur-sm transition-all animate-fadeIn">
      <div className="w-full max-w-2xl bg-surface border border-white/10 rounded-2xl shadow-glass overflow-hidden">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-border bg-surface-elevated/50">
          <Search className="w-5 h-5 text-indigo-400 mr-3" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, OCR text, formulas, flashcards, concepts... (Cmd+K)"
            className="w-full bg-transparent text-white placeholder-zinc-500 focus:outline-none text-sm font-medium"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-white/5 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-2">
          {loading ? (
            <div className="py-8 text-center text-zinc-400 text-sm animate-pulse">
              Searching knowledge graph & OCR text...
            </div>
          ) : results.length > 0 ? (
            results.map((item, idx) => (
              <Link
                key={idx}
                href={item.type === "note" ? `/notes/${item.id}` : "/flashcards"}
                onClick={onClose}
                className="flex items-start justify-between p-3 rounded-xl hover:bg-white/5 border border-transparent hover:border-white/10 transition group"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 mt-0.5">
                    {item.type === "note" ? (
                      <BookOpen className="w-4 h-4" />
                    ) : (
                      <Zap className="w-4 h-4 text-emerald-400" />
                    )}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white group-hover:text-indigo-300 transition">
                      {item.title}
                    </h4>
                    <p className="text-xs text-zinc-400 line-clamp-1 mt-0.5">{item.snippet}</p>
                    <span className="inline-block text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 mt-1.5">
                      {item.subject}
                    </span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition transform group-hover:translate-x-1" />
              </Link>
            ))
          ) : query ? (
            <div className="py-8 text-center text-zinc-500 text-sm">
              No direct matches found for "{query}". Try "neural", "calculus", or "perceptron".
            </div>
          ) : (
            <div className="py-6 px-3">
              <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Quick Suggestions</span>
              <div className="mt-3 flex flex-wrap gap-2">
                {["Neural Networks", "Activation Functions", "Gradient Vector", "BST Properties", "Backpropagation"].map(
                  (tag) => (
                    <button
                      key={tag}
                      onClick={() => setQuery(tag)}
                      className="px-3 py-1.5 rounded-lg bg-surface-elevated text-xs font-medium text-zinc-300 border border-border hover:border-indigo-500/50 hover:text-white transition"
                    >
                      {tag}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 bg-zinc-950/80 border-t border-border flex items-center justify-between text-xs text-zinc-500 font-mono">
          <span>Tip: Semantic Search searches OCR text + summaries</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
};

function getFallbackSearch(query: string) {
  const q = query.toLowerCase();
  const items = [
    { type: "note", id: 1, title: "Neural Networks & Deep Learning Fundamentals", snippet: "Perceptron architecture, Sigmoid vs ReLU, loss functions", subject: "Artificial Intelligence" },
    { type: "note", id: 2, title: "Multivariable Calculus & Partial Derivatives", snippet: "Gradient vectors grad(f) = [df/dx, df/dy]^T", subject: "Mathematics" },
    { type: "flashcard", id: 1, title: "What is Perceptron linear combination formula?", snippet: "Answer: z = w^T * x + b", subject: "Architecture" },
    { type: "flashcard", id: 2, title: "Why use ReLU over Sigmoid?", snippet: "Answer: Prevents vanishing gradient issue", subject: "Activations" }
  ];
  return items.filter((i) => i.title.toLowerCase().includes(q) || i.snippet.toLowerCase().includes(q));
}
