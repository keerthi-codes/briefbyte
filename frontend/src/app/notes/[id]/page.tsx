"use client";

import React, { useState, useEffect, use } from "react";
import Link from "next/link";
import { Sidebar, Header } from "@/components/Navigation";
import { KatexRenderer } from "@/components/KatexRenderer";
import {
  fetchNoteById,
  fetchSummary,
  fetchChatHistory,
  sendTutorMessage,
  updateOCRText,
  Note,
  SummaryData,
  ChatMessage
} from "@/lib/api";
import {
  FileText,
  Bot,
  Sparkles,
  Save,
  Volume2,
  Download,
  Send,
  CheckCircle2,
  ChevronLeft,
  Eye,
  Edit3
} from "lucide-react";

export default function NoteViewerPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  const noteId = Number(resolvedParams.id);

  const [note, setNote] = useState<Note | null>(null);
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [editedText, setEditedText] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [activeRightTab, setActiveRightTab] = useState<"insights" | "tutor">("insights");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [sendingChat, setSendingChat] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [nData, sData, cData] = await Promise.all([
          fetchNoteById(noteId),
          fetchSummary(noteId),
          fetchChatHistory(noteId)
        ]);
        setNote(nData);
        setEditedText(nData.edited_text || nData.raw_text || "");
        setSummary(sData);
        setChatMessages(cData);
      } catch (err) {
        console.error(err);
      }
    }
    loadData();
  }, [noteId]);

  const handleSaveText = async () => {
    setSaving(true);
    try {
      await updateOCRText(noteId, editedText);
      const updatedSum = await fetchSummary(noteId);
      setSummary(updatedSum);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 2000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleSendChat = async (messageText?: string) => {
    const textToSend = messageText || chatInput;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = { role: "user", content: textToSend };
    setChatMessages((prev) => [...prev, userMsg]);
    if (!messageText) setChatInput("");

    setSendingChat(true);
    try {
      const reply = await sendTutorMessage(noteId, textToSend);
      setChatMessages((prev) => [...prev, reply]);
    } catch (err) {
      console.error(err);
    } finally {
      setSendingChat(false);
    }
  };

  const handleAudioPlay = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (isPlayingAudio) {
      window.speechSynthesis.cancel();
      setIsPlayingAudio(false);
    } else {
      const textToSpeak = summary?.executive_summary || editedText.slice(0, 300);
      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utterance.onend = () => setIsPlayingAudio(false);
      utterance.onerror = () => setIsPlayingAudio(false);
      setIsPlayingAudio(true);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleExportMarkdown = () => {
    const content = `# ${note?.title || "Note"}\n\n## Summary\n${summary?.executive_summary}\n\n## Extracted Text\n${editedText}`;
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${note?.title || "note"}.md`;
    a.click();
  };

  if (!note) {
    return (
      <div className="flex min-h-screen bg-[#f1f3f8] text-slate-800 items-center justify-center font-sans">
        <p className="text-slate-500 text-xs font-mono">Loading note workspace...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#f1f3f8] text-slate-800 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        {/* Note Action Header */}
        <div className="border-b border-slate-200 bg-[#ffffff] px-6 py-3 flex items-center justify-between sticky top-16 z-20 shadow-sm">
          <div className="flex items-center space-x-3">
            <Link
              href="/dashboard"
              className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-bold text-sm text-slate-900 leading-none flex items-center">
                {note.title}
                <span className="ml-2.5 text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 border border-emerald-500/20">
                  {note.subject_name}
                </span>
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleAudioPlay}
              className={`px-3 py-1.5 clay-button-secondary text-xs font-medium flex items-center space-x-1.5 transition ${
                isPlayingAudio ? "bg-emerald-50 text-emerald-700 border-emerald-300" : ""
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>{isPlayingAudio ? "Stop Audio" : "Audio Read"}</span>
            </button>

            <button
              onClick={handleExportMarkdown}
              className="px-3 py-1.5 clay-button-secondary text-xs font-medium flex items-center space-x-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 text-slate-600" />
              <span>Export Markdown</span>
            </button>

            <button
              onClick={handleSaveText}
              disabled={saving}
              className="px-4 py-1.5 clay-button-primary text-xs font-bold flex items-center space-x-1.5 transition disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? "Saving..." : savedSuccess ? "Saved ✓" : "Save Changes"}</span>
            </button>
          </div>
        </div>

        {/* 3-Column Split View */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-0 min-h-[calc(100vh-7rem)]">
          {/* Left Column: Image Viewer (4 Cols) */}
          <div className="lg:col-span-4 border-r border-slate-200 p-5 bg-[#f8fafc] flex flex-col space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
              <span className="flex items-center space-x-1">
                <Eye className="w-3.5 h-3.5 text-emerald-600" />
                <span>Original Handwritten Image</span>
              </span>
            </div>

            <div className="flex-1 clay-card p-4 flex items-center justify-center overflow-auto max-h-[75vh]">
              {note.original_image_url ? (
                <img
                  src={note.original_image_url}
                  alt="Original Note"
                  className="max-w-full max-h-full object-contain rounded-xl shadow-sm"
                />
              ) : (
                <div className="text-slate-400 text-xs">No image preview</div>
              )}
            </div>
          </div>

          {/* Center Column: OCR Editor (4 Cols) */}
          <div className="lg:col-span-4 border-r border-slate-200 p-5 bg-[#f8fafc] flex flex-col space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 font-mono">
              <span className="flex items-center space-x-1">
                <Edit3 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Extracted Markdown Text</span>
              </span>
            </div>

            <textarea
              value={editedText}
              onChange={(e) => setEditedText(e.target.value)}
              className="flex-1 w-full p-4 clay-input font-mono text-xs leading-relaxed focus:outline-none transition resize-none min-h-[75vh]"
            />
          </div>

          {/* Right Column: AI Insights & AI Tutor (4 Cols) */}
          <div className="lg:col-span-4 p-5 bg-[#ffffff] flex flex-col space-y-4">
            <div className="flex rounded-2xl bg-slate-100 p-1 border border-slate-200">
              <button
                onClick={() => setActiveRightTab("insights")}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
                  activeRightTab === "insights" ? "clay-button-primary text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                AI Insights
              </button>
              <button
                onClick={() => setActiveRightTab("tutor")}
                className={`flex-1 py-1.5 text-xs font-bold rounded-xl transition ${
                  activeRightTab === "tutor" ? "clay-button-primary text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                AI Tutor Chat
              </button>
            </div>

            {/* Tab 1: AI Insights */}
            {activeRightTab === "insights" && (
              <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                <div className="p-4 clay-card space-y-2">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                    Executive Summary
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {summary?.executive_summary}
                  </p>
                </div>

                <div className="p-4 clay-card space-y-2">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                    Key Concepts
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700">
                    {summary?.key_points?.map((pt, i) => (
                      <li key={i} className="flex items-start space-x-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 clay-card space-y-2">
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider font-mono">
                    Extracted Formulas
                  </h3>
                  <div className="space-y-2">
                    {summary?.formulas?.map((f, i) => (
                      <KatexRenderer key={i} math={f} block />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: AI Tutor Chat */}
            {activeRightTab === "tutor" && (
              <div className="flex-1 flex flex-col justify-between min-h-0 space-y-3">
                <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-[55vh]">
                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                        msg.role === "user"
                          ? "clay-button-primary text-white ml-6"
                          : "clay-card text-slate-700 mr-6"
                      }`}
                    >
                      <div className="font-semibold text-[10px] uppercase font-mono opacity-70 mb-1">
                        {msg.role === "user" ? "You" : "AI Tutor"}
                      </div>
                      <div className="whitespace-pre-line">{msg.content}</div>
                    </div>
                  ))}
                  {sendingChat && (
                    <div className="p-3.5 clay-card text-slate-500 text-xs font-mono animate-pulse">
                      Analyzing note context...
                    </div>
                  )}
                </div>

                {/* Quick Prompts */}
                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      "Explain in simple words",
                      "Real-world example",
                      "Key concepts",
                      "Exam questions"
                    ].map((chip) => (
                      <button
                        key={chip}
                        onClick={() => handleSendChat(chip)}
                        className="px-2.5 py-1 clay-button-secondary text-[11px] font-medium transition"
                      >
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input box */}
                <div className="flex items-center space-x-2 pt-1">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSendChat()}
                    placeholder="Ask tutor about this note..."
                    className="flex-1 px-3.5 py-2.5 clay-input text-xs text-slate-900 placeholder-slate-400 focus:outline-none transition"
                  />
                  <button
                    onClick={() => handleSendChat()}
                    disabled={sendingChat}
                    className="p-2.5 clay-button-primary text-white transition disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
