"use client";

import React, { useState, useEffect } from "react";
import { Sidebar, Header } from "@/components/Navigation";
import { fetchQuiz, submitQuiz, QuizQuestion, QuizSubmissionResult } from "@/lib/api";
import { Sparkles, CheckCircle2, XCircle, ArrowRight, RefreshCw, Trophy } from "lucide-react";

export default function QuizzesPage() {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<QuizSubmissionResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    async function loadQuiz() {
      try {
        const res = await fetchQuiz();
        setQuestions(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadQuiz();
  }, []);

  const handleSelectAnswer = (questionId: number, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const formattedAnswers: Record<number, string> = {};
      Object.entries(answers).forEach(([qId, oIdx]) => {
        const q = questions.find((x) => x.id === Number(qId));
        if (q) formattedAnswers[Number(qId)] = q.options[oIdx];
      });

      const res = await submitQuiz(formattedAnswers);
      setResult(res);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-4xl mx-auto w-full space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 clay-card">
            <div>
              <div className="flex items-center space-x-2 text-indigo-600 text-xs font-mono font-bold mb-1">
                <Sparkles className="w-4 h-4" />
                <span>AI Automated Assessment</span>
              </div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">AI Quiz Engine</h1>
              <p className="text-xs text-slate-600 mt-1">
                Testing your recall across all digitized notes and knowledge graph concepts.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="p-12 clay-card text-center text-slate-500 font-mono text-xs">
              Generating personalized AI quiz...
            </div>
          ) : result ? (
            <div className="p-8 clay-card space-y-6 text-center">
              <Trophy className="w-16 h-16 text-amber-500 mx-auto" />
              <div>
                <h2 className="text-2xl font-bold text-slate-900">Quiz Completed!</h2>
                <p className="text-3xl font-extrabold text-emerald-600 font-mono mt-2">{result.score}% Score</p>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 text-xs text-slate-600 max-w-md mx-auto">
                {result.feedback}
              </div>

              <button
                onClick={() => {
                  setResult(null);
                  setAnswers({});
                }}
                className="px-6 py-3 clay-button-primary text-xs font-bold uppercase tracking-wider"
              >
                Retake Quiz
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {questions.map((q, qIdx) => (
                <div key={q.id} className="p-6 clay-card space-y-4">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-emerald-700">Question {qIdx + 1}</span>
                    <span className="text-slate-400">{q.subject}</span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-relaxed">{q.question}</h3>

                  <div className="space-y-2 pt-2">
                    {q.options?.map((opt, oIdx) => {
                      const isSelected = answers[q.id] === oIdx;
                      return (
                        <div
                          key={oIdx}
                          onClick={() => handleSelectAnswer(q.id, oIdx)}
                          className={`p-3.5 rounded-xl border text-xs font-semibold cursor-pointer transition flex items-center justify-between ${
                            isSelected
                              ? "bg-emerald-50 border-emerald-500 text-emerald-900 shadow-sm"
                              : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          <span>{opt}</span>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${isSelected ? "border-emerald-600 bg-emerald-600" : "border-slate-300"}`}>
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-4 clay-button-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition"
              >
                {submitting ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>Submit Answers for AI Grading</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
