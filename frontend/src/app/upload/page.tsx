"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Sidebar, Header } from "@/components/Navigation";
import { uploadNote, preprocessPreview, fetchSubjects, createSubject, Subject } from "@/lib/api";
import {
  UploadCloud,
  Sliders,
  Sparkles,
  RefreshCw,
  ArrowRight,
  FileText,
  Plus,
  X as CloseIcon
} from "lucide-react";

export default function UploadPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState(1);
  const [customSubject, setCustomSubject] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [origPreviewUrl, setOrigPreviewUrl] = useState<string>("");
  const [procPreviewUrl, setProcPreviewUrl] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [processingOpenCV, setProcessingOpenCV] = useState(false);
  const [subjectsList, setSubjectsList] = useState<Subject[]>([]);

  useEffect(() => {
    fetchSubjects().then(setSubjectsList);
  }, []);

  const [options, setOptions] = useState({
    denoise: true,
    denoise_strength: 12,
    deskew: true,
    contrast_boost: 1.6,
    brightness: 10,
    binarization: true,
    adaptive_threshold_block_size: 11
  });

  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    if (!title) {
      setTitle(selectedFile.name.replace(/\.[^/.]+$/, "").replace(/[-_]/g, " "));
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setOrigPreviewUrl(url);
      triggerOpenCVPreview(selectedFile, options);
    };
    reader.readAsDataURL(selectedFile);
  };

  const triggerOpenCVPreview = async (targetFile: File, opts: typeof options) => {
    setProcessingOpenCV(true);
    try {
      const procUrl = await preprocessPreview(targetFile, opts);
      setProcPreviewUrl(procUrl || origPreviewUrl);
    } catch {
      setProcPreviewUrl(origPreviewUrl);
    } finally {
      setProcessingOpenCV(false);
    }
  };

  const handleOptionChange = (key: string, value: any) => {
    const newOpts = { ...options, [key]: value };
    setOptions(newOpts);
    if (file) {
      triggerOpenCVPreview(file, newOpts);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      const newNote = await uploadNote(title, description, subjectId, customSubject, file || undefined);
      router.push(`/notes/${newNote.id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />

        <main className="p-8 max-w-6xl mx-auto w-full space-y-8">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Digitize Handwritten Note</h1>
            <p className="text-xs text-slate-600 mt-1">
              Upload handwritten images or PDFs. OpenCV will deskew, denoise, and binarize for high OCR precision.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-6">
              <div className="p-6 clay-card space-y-4">
                <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider font-mono">
                  1. Note Details
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Note Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Neural Networks & Deep Learning"
                    className="w-full px-4 py-2.5 clay-input text-xs text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Subject</label>
                  {subjectId !== 0 ? (
                    <div className="flex items-center space-x-2">
                      <select
                        value={subjectId}
                        onChange={(e) => setSubjectId(Number(e.target.value))}
                        className="flex-1 px-4 py-2.5 clay-input text-xs text-slate-900"
                      >
                        {subjectsList.map((subj) => (
                          <option key={subj.id} value={subj.id}>{subj.name}</option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setSubjectId(0)}
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 hover:bg-emerald-200 hover:shadow-sm transition"
                        title="Add Custom Subject"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-2 animate-fadeIn">
                      <div className="relative flex-1">
                        <input
                          type="text"
                          required
                          value={customSubject}
                          onChange={(e) => setCustomSubject(e.target.value)}
                          onKeyDown={async (e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (!customSubject.trim()) return;
                              const newSubj = await createSubject(customSubject.trim());
                              setSubjectsList((prev) => [...prev, newSubj]);
                              setSubjectId(newSubj.id);
                              setCustomSubject("");
                            }
                          }}
                          placeholder="Type & press Enter to save..."
                          className="w-full pl-4 pr-10 py-2.5 clay-input text-xs text-slate-900"
                          autoFocus
                        />
                        <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                          <Plus className="w-4 h-4 text-emerald-600" />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => { setSubjectId(1); setCustomSubject(""); }}
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center rounded-xl bg-slate-200 text-slate-600 hover:bg-slate-300 hover:text-slate-900 transition"
                        title="Cancel"
                      >
                        <CloseIcon className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={2}
                    placeholder="Lecture notes summary..."
                    className="w-full px-4 py-2.5 clay-input text-xs text-slate-900 resize-none"
                  />
                </div>
              </div>

              {/* OpenCV Controls */}
              <div className="p-6 clay-card space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-emerald-700 uppercase tracking-wider font-mono flex items-center">
                    <Sliders className="w-4 h-4 mr-2" /> 2. OpenCV Preprocessor
                  </h3>
                  {processingOpenCV && <RefreshCw className="w-3.5 h-3.5 text-emerald-600 animate-spin" />}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">Fast NLM Denoising</span>
                    <input
                      type="checkbox"
                      checked={options.denoise}
                      onChange={(e) => handleOptionChange("denoise", e.target.checked)}
                      className="accent-emerald-600 rounded"
                    />
                  </div>
                  {options.denoise && (
                    <input
                      type="range"
                      min={1}
                      max={30}
                      value={options.denoise_strength}
                      onChange={(e) => handleOptionChange("denoise_strength", Number(e.target.value))}
                      className="w-full accent-emerald-600"
                    />
                  )}
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
                  <span className="font-semibold text-slate-700">Affine Deskew Alignment</span>
                  <input
                    type="checkbox"
                    checked={options.deskew}
                    onChange={(e) => handleOptionChange("deskew", e.target.checked)}
                    className="accent-emerald-600 rounded"
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">Contrast Boost</span>
                    <span className="font-mono text-emerald-700 font-bold">{options.contrast_boost}x</span>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={3.0}
                    step={0.1}
                    value={options.contrast_boost}
                    onChange={(e) => handleOptionChange("contrast_boost", Number(e.target.value))}
                    className="w-full accent-emerald-600"
                  />
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-200">
                  <span className="font-semibold text-slate-700">Adaptive Binarization</span>
                  <input
                    type="checkbox"
                    checked={options.binarization}
                    onChange={(e) => handleOptionChange("binarization", e.target.checked)}
                    className="accent-emerald-600 rounded"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 clay-button-primary text-xs font-bold uppercase tracking-wider flex items-center justify-center space-x-2 transition disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Processing Vision...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Save Note & Open Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Drag and drop zone & OpenCV Vision Preview */}
            <div className="lg:col-span-2 space-y-6">
              <div
                onClick={() => fileInputRef.current?.click()}
                className="clay-card p-10 text-center cursor-pointer group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) handleFileSelect(e.target.files[0]);
                  }}
                />
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center mx-auto mb-4 clay-badge">
                  <UploadCloud className="w-8 h-8" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  {file ? file.name : "Click or drag & drop handwritten note image"}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Supports PNG, JPG, WebP, PDF notes up to 25MB
                </p>
              </div>

              <div className="p-6 clay-card space-y-4">
                <h3 className="text-xs font-bold text-slate-700 font-mono uppercase flex items-center justify-between">
                  <span>Real-Time OpenCV Vision Preview</span>
                  {processingOpenCV && <span className="text-emerald-600 text-[11px] font-sans">Processing OpenCV...</span>}
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="text-xs font-mono text-slate-600">Original Input</span>
                    <div className="h-64 rounded-2xl bg-[#ffffff] border border-slate-200 flex items-center justify-center overflow-hidden p-2 shadow-inner">
                      {origPreviewUrl ? (
                        <img src={origPreviewUrl} alt="Original Note" className="max-h-full object-contain rounded-xl" />
                      ) : (
                        <FileText className="w-8 h-8 text-slate-400" />
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-mono text-emerald-700 font-bold">OpenCV Preprocessed</span>
                    <div className="h-64 rounded-2xl bg-[#ffffff] border border-slate-200 flex items-center justify-center overflow-hidden p-2 shadow-inner">
                      {procPreviewUrl ? (
                        <img src={procPreviewUrl} alt="Preprocessed Note" className="max-h-full object-contain rounded-xl" />
                      ) : (
                        <Sliders className="w-8 h-8 text-emerald-600" />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
