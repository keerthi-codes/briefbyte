"use client";

import React, { useState, useEffect } from "react";
import { Sidebar, Header } from "@/components/Navigation";
import { fetchFlashcards, reviewFlashcard, Flashcard } from "@/lib/api";
import {
  Zap,
  RotateCw,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ArrowRight,
  Clock,
  ThumbsUp,
  ThumbsDown,
  Layers
} from "lucide-react";

export default function FlashcardsPage() {
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetchFlashcards();
        setCards(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const currentCard = cards[currentIndex];

  const handleReview = async (rating: "easy" | "medium" | "hard") => {
    if (!currentCard) return;
    await reviewFlashcard(currentCard.id, rating);
    setReviewedCount((prev) => prev + 1);
    setIsFlipped(false);

    if (currentIndex < cards.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      // Completed deck
      setCurrentIndex(cards.length);
    }
  };

  return (
    <div className="flex min-h-screen bg-background text-zinc-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-4xl mx-auto w-full space-y-8 animate-fadeIn">
          {/* Header Title */}
          <div className="flex items-center justify-between">
            <div>
              <div className="inline-flex items-center space-x-2 px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-400 text-xs font-semibold mb-2">
                <Zap className="w-3.5 h-3.5" />
                <span>SuperMemo SM-2 Spaced Repetition</span>
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Flashcard Review Deck
              </h1>
              <p className="text-sm text-zinc-400 mt-1">
                Optimized memory retention with automated spaced repetition intervals.
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs font-mono text-zinc-400">Reviewed Today</span>
              <p className="text-2xl font-extrabold text-indigo-400 font-mono">{reviewedCount} Cards</p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs font-mono text-zinc-400">
              <span>Card {Math.min(currentIndex + 1, cards.length)} of {cards.length}</span>
              <span>{Math.round(((currentIndex) / Math.max(cards.length, 1)) * 100)}% Completed</span>
            </div>
            <div className="w-full bg-zinc-800 h-2 rounded-full overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-cyan-400 h-full transition-all duration-300 rounded-full"
                style={{ width: `${((currentIndex) / Math.max(cards.length, 1)) * 100}%` }}
              />
            </div>
          </div>

          {/* Flashcard Area */}
          {currentIndex < cards.length && currentCard ? (
            <div className="space-y-6">
              {/* Interactive Flip Card */}
              <div
                onClick={() => setIsFlipped(!isFlipped)}
                className="w-full min-h-[320px] rounded-3xl bg-surface border border-white/10 hover:border-indigo-500/40 p-8 flex flex-col justify-between cursor-pointer transition-all duration-300 shadow-glass relative select-none group"
              >
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="uppercase tracking-wider px-2.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-semibold">
                    {currentCard.card_type} • {currentCard.category}
                  </span>
                  <span className="text-zinc-500 flex items-center">
                    <RotateCw className="w-3.5 h-3.5 mr-1 group-hover:rotate-180 transition transform duration-500" />
                    Click card to flip
                  </span>
                </div>

                {/* Card Content (Question / Answer) */}
                <div className="py-8 text-center space-y-4">
                  {!isFlipped ? (
                    <div>
                      <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest block mb-2">QUESTION</span>
                      <h3 className="text-xl md:text-2xl font-bold text-white leading-relaxed max-w-xl mx-auto">
                        {currentCard.question}
                      </h3>
                    </div>
                  ) : (
                    <div className="animate-fadeIn">
                      <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block mb-2">ANSWER</span>
                      <p className="text-lg md:text-xl font-semibold text-zinc-200 leading-relaxed max-w-xl mx-auto">
                        {currentCard.answer}
                      </p>
                    </div>
                  )}
                </div>

                <div className="text-center text-xs text-zinc-500 font-mono">
                  {isFlipped ? "Select recall difficulty below ⬇" : "Tap anywhere to reveal answer"}
                </div>
              </div>

              {/* SM-2 Feedback Rating Buttons */}
              {isFlipped && (
                <div className="grid grid-cols-3 gap-4 animate-fadeIn">
                  <button
                    onClick={() => handleReview("hard")}
                    className="p-4 rounded-2xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 font-semibold text-xs transition space-y-1 text-center"
                  >
                    <div className="font-bold text-sm">🔴 Hard</div>
                    <div className="text-[10px] font-mono text-rose-400 opacity-80">Review tomorrow (1 day)</div>
                  </button>

                  <button
                    onClick={() => handleReview("medium")}
                    className="p-4 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-semibold text-xs transition space-y-1 text-center"
                  >
                    <div className="font-bold text-sm">🟡 Good</div>
                    <div className="text-[10px] font-mono text-amber-400 opacity-80">Review in 3 days</div>
                  </button>

                  <button
                    onClick={() => handleReview("easy")}
                    className="p-4 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 font-semibold text-xs transition space-y-1 text-center"
                  >
                    <div className="font-bold text-sm">🟢 Easy</div>
                    <div className="text-[10px] font-mono text-emerald-400 opacity-80">Review in 6 days</div>
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Completed Deck Screen */
            <div className="p-12 rounded-3xl bg-surface border border-border text-center space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto mb-2">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white">Flashcard Session Completed! 🎉</h3>
              <p className="text-sm text-zinc-400 max-w-md mx-auto">
                You've reviewed all scheduled flashcards for today. Your updated recall intervals have been saved to your Study Map.
              </p>

              <button
                onClick={() => {
                  setCurrentIndex(0);
                  setIsFlipped(false);
                }}
                className="mt-4 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition inline-flex items-center space-x-2 shadow-glow"
              >
                <RotateCw className="w-4 h-4" />
                <span>Restart Flashcard Review</span>
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
