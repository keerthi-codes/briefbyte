"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Sidebar, Header } from "@/components/Navigation";
import { KatexRenderer } from "@/components/KatexRenderer";
import { fetchStudyMap, StudyMapData, ConceptNode } from "@/lib/api";
import { Network, Zap, Sparkles, Brain, CheckCircle2, BookOpen } from "lucide-react";

export default function StudyMapPage() {
  const [data, setData] = useState<StudyMapData | null>(null);
  const [selectedNode, setSelectedNode] = useState<ConceptNode | null>(null);
  const [activeSubjectFilter, setActiveSubjectFilter] = useState<string>("All");

  useEffect(() => {
    async function loadMap() {
      try {
        const res = await fetchStudyMap();
        setData(res);
        if (res.nodes.length > 0) setSelectedNode(res.nodes[0]);
      } catch (err) {
        console.error(err);
      }
    }
    loadMap();
  }, []);

  const getStatusBadge = (status: ConceptNode["mastery_status"]) => {
    switch (status) {
      case "mastered":
        return <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 text-[10px] font-mono font-bold">Mastered</span>;
      case "needs_revision":
        return <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700 border border-amber-500/20 text-[10px] font-mono font-bold">Needs Revision</span>;
      case "weak_area":
        return <span className="px-2.5 py-0.5 rounded-full bg-rose-500/10 text-rose-700 border border-rose-500/20 text-[10px] font-mono font-bold">Weak Area</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-mono font-bold">Not Studied</span>;
    }
  };

  const filteredNodes = data?.nodes.filter(
    (n) => activeSubjectFilter === "All" || n.subject === activeSubjectFilter
  ) || [];

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-6xl mx-auto w-full space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 clay-card">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Personalized Knowledge Map</h1>
              <p className="text-xs text-slate-600 mt-1">
                Visualizing relationships between Subject → Chapters → Concepts with AI summarized content & real-time mastery scores.
              </p>
            </div>

            <div className="flex rounded-2xl bg-slate-200/60 p-1 border border-slate-300">
              {["All", "Artificial Intelligence", "Mathematics", "Computer Science"].map((subj) => (
                <button
                  key={subj}
                  onClick={() => setActiveSubjectFilter(subj)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-xl transition ${
                    activeSubjectFilter === subj ? "clay-button-primary text-white" : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {subj === "Artificial Intelligence" ? "AI" : subj === "Computer Science" ? "CS" : subj}
                </button>
              ))}
            </div>
          </div>



          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Graph Node Cards (7 Cols) */}
            <div className="lg:col-span-7 p-6 clay-card space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-500 pb-2 border-b border-slate-200">
                <span>Concept Nodes</span>
                <span>Click node for AI summarized content</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredNodes.map((node) => {
                  const isSelected = selectedNode?.id === node.id;
                  return (
                    <div
                      key={node.id}
                      onClick={() => setSelectedNode(node)}
                      className={`p-4 rounded-2xl border transition cursor-pointer space-y-2 ${
                        isSelected
                          ? "bg-emerald-50/90 border-emerald-500 shadow-md ring-2 ring-emerald-500/20"
                          : "bg-white border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-500 uppercase">{node.chapter}</span>
                        {getStatusBadge(node.mastery_status)}
                      </div>

                      <h4 className="font-bold text-slate-900 text-sm">{node.name}</h4>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{node.description}</p>

                      <div className="pt-2 border-t border-slate-100 flex justify-between text-xs font-mono text-slate-500">
                        <span>Mastery</span>
                        <span className="font-bold text-slate-900">{node.mastery_score}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Selected Node Details Drawer: AI Summarized Content (5 Cols) */}
            <div className="lg:col-span-5 p-6 clay-card space-y-6">
              {selectedNode ? (
                <>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-emerald-700 font-bold">{selectedNode.chapter}</span>
                      {getStatusBadge(selectedNode.mastery_status)}
                    </div>
                    <h3 className="text-lg font-bold text-slate-900">{selectedNode.name}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{selectedNode.description}</p>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-200">
                    <div className="p-3 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] font-mono text-slate-500">Mastery Score</span>
                      <p className="text-lg font-bold text-slate-900 font-mono mt-0.5">{selectedNode.mastery_score}%</p>
                    </div>

                    <div className="p-3 rounded-xl bg-white border border-slate-200">
                      <span className="text-[10px] font-mono text-slate-500">Exam Probability</span>
                      <p className="text-lg font-bold text-slate-900 mt-0.5">{selectedNode.exam_relevance}</p>
                    </div>
                  </div>

                  {/* 🌟 AI SUMMARIZED CONTENT FEATURE (Exclusively inside Knowledge Map) */}
                  <div className="space-y-4 pt-4 border-t border-slate-200">
                    <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wider font-mono flex items-center">
                      <Brain className="w-4 h-4 mr-1.5 text-emerald-600" /> AI Summarized Content
                    </h4>

                    {/* Executive Summary */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">Concept Executive Summary</span>
                      <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 leading-relaxed">
                        {selectedNode.name.includes("Derivative") || selectedNode.name.includes("Partial")
                          ? "Calculates instantaneous rate of change w.r.t a single variable while holding all other variables constant. Forms the mathematical foundation for multivariable gradient vectors."
                          : selectedNode.name.includes("Gradient")
                          ? "The gradient vector grad(f) combines all partial derivatives into a vector pointing in the direction of steepest rate of increase for multivariable scalar fields."
                          : "Constrained mathematical optimization technique for finding local maxima or minima of a function subject to equality constraints using scalar multiplier lambda."}
                      </div>
                    </div>

                    {/* Key Formula */}
                    <div className="space-y-1">
                      <span className="text-[10px] font-mono font-bold text-slate-500 uppercase">Key Formula (KaTeX)</span>
                      <div className="p-3 rounded-xl bg-white border border-slate-200 text-xs text-slate-700">
                        {selectedNode.name.includes("Gradient") ? (
                          <KatexRenderer math="\nabla f(x, y) = \begin{bmatrix} \frac{\partial f}{\partial x} \\ \frac{\partial f}{\partial y} \end{bmatrix}" block />
                        ) : selectedNode.name.includes("Lagrange") ? (
                          <KatexRenderer math="\nabla f = \lambda \nabla g" block />
                        ) : (
                          <KatexRenderer math="\frac{\partial f}{\partial x} = \lim_{h \to 0} \frac{f(x+h, y) - f(x, y)}{h}" block />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-200">
                    <Link
                      href="/flashcards"
                      className="w-full py-2.5 clay-button-primary text-xs font-bold transition flex items-center justify-center space-x-2"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Review Flashcards</span>
                    </Link>

                    <Link
                      href="/quizzes"
                      className="w-full py-2.5 clay-button-secondary text-xs font-bold transition flex items-center justify-center space-x-2"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Start Quiz</span>
                    </Link>
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-slate-400 text-xs">
                  Select a concept node to inspect AI summarized content.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
