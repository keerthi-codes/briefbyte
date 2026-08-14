"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Upload,
  Network,
  Zap,
  Sparkles,
  BarChart2,
  Settings,
  Search
} from "lucide-react";
import { CommandPalette } from "./CommandPalette";

const navigationItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Upload & Preprocess", href: "/upload", icon: Upload },
  { name: "Knowledge Map", href: "/study-map", icon: Network },
  { name: "Flashcards Queue", href: "/flashcards", icon: Zap },
  { name: "AI Quiz", href: "/quizzes", icon: Sparkles },
  { name: "Analytics", href: "/analytics", icon: BarChart2 },
  { name: "Settings", href: "/settings", icon: Settings },
];

export const Sidebar = () => {
  const pathname = usePathname();

  return (
    <aside className="w-64 bg-[#f8fafc] border-r border-slate-200 min-h-screen flex flex-col justify-between p-5 flex-shrink-0 font-sans">
      <div className="space-y-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center space-x-3 px-2 py-1">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-extrabold text-white text-sm clay-badge">
            N
          </div>
          <span className="font-bold text-lg text-slate-900 tracking-tight">
            NoteWise <span className="text-emerald-600 font-mono text-xs font-semibold">AI</span>
          </span>
        </Link>

        {/* Navigation Items */}
        <nav className="space-y-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center space-x-3 px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition ${
                  isActive
                    ? "clay-button-primary text-white shadow-md"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? "text-white" : "text-slate-500"}`} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User profile */}
      <div className="pt-4 border-t border-slate-200">
        <div className="flex items-center space-x-3 p-3 clay-card">
          <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center clay-badge">
            S
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold text-slate-900 truncate">Student Portal</p>
            <p className="text-[10px] text-emerald-600 font-semibold truncate">Active Session</p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export const Header = () => {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="h-16 border-b border-slate-200 bg-[#ffffff]/90 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-30 font-sans">
      <button
        onClick={() => setSearchOpen(true)}
        className="flex items-center space-x-3 px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 shadow-sm text-slate-500 hover:text-slate-900 text-xs transition w-72 justify-between focus:outline-none"
      >
        <div className="flex items-center space-x-2">
          <Search className="w-4 h-4 text-emerald-600" />
          <span>Search notes, formulas...</span>
        </div>
        <kbd className="px-2 py-0.5 text-[10px] font-mono bg-slate-200 text-slate-600 rounded-lg">⌘K</kbd>
      </button>

      <div className="flex items-center space-x-3">
        <Link
          href="/upload"
          className="px-4 py-2 clay-button-primary text-xs font-bold transition flex items-center space-x-1.5"
        >
          <span>+ Upload Note</span>
        </Link>
      </div>

      <CommandPalette isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
};
