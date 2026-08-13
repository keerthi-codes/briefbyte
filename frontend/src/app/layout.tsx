import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NoteWise AI - Turn Handwritten Notes into AI Knowledge",
  description: "Production-ready AI notes digitizer, study map knowledge graph generator, and personal AI tutor.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-background text-zinc-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
