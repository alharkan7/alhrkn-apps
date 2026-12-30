"use client";

import { useState } from "react";
import { DiagramInput } from "./components/DiagramInput";
import { AppsHeader } from '@/components/apps-header';
import AppsFooter from '@/components/apps-footer';
import { DIAGRAM_TYPES } from './components/diagram-types';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { FilePreview } from './components/PDFPreview';
import { useRouter } from 'next/navigation';
import { Boxes, GitBranch, Menu, Network } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { InztagramMode } from './lib/types';

const STARTER_PROMPTS = [
  {
    icon: GitBranch,
    label: 'Product flow',
    prompt: 'Map a user onboarding flow from sign-up to first successful project',
  },
  {
    icon: Boxes,
    label: 'System design',
    prompt: 'Show a microservice architecture for an online learning platform',
  },
  {
    icon: Network,
    label: 'Concept map',
    prompt: 'Explain photosynthesis as a concept map for a high school student',
  },
] as const;

export default function InztagramPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<InztagramMode>('freeform');
  const [pdfFile, setPdfFile] = useState<{ name: string; type: string; url: string; uploaded?: boolean } | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleSend = async (
    value: string,
    type: string,
    theme: string,
    pdfUrl?: string,
    pdfName?: string,
    freeformLayout?: string
  ) => {
    setLoading(true);
    setError(null);
    const useStream = process.env.NEXT_PUBLIC_DISABLE_FREEFORM_STREAM !== 'true';
    try {
      const body: Record<string, unknown> = {
        mode,
        ...(pdfUrl
          ? {
              pdfUrl,
              pdfName,
              diagramType: mode === 'mermaid' ? (type || undefined) : undefined,
              layout: mode === 'freeform' ? (freeformLayout || undefined) : undefined,
              stream: mode === 'freeform' ? useStream : undefined,
            }
          : {
              description: value,
              diagramType: mode === 'mermaid' ? (type || undefined) : undefined,
              layout: mode === 'freeform' ? (freeformLayout || undefined) : undefined,
              stream: mode === 'freeform' ? useStream : undefined,
            }),
      };
      const res = await fetch("/api/inztagram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (res.ok && data.id) {
        if (mode === 'mermaid' && (!data.code || !data.diagramType)) {
          setError("Diagram generated but response was incomplete.");
          return;
        }
        router.push(`/inztagram/${data.id}`);
      } else if (res.ok && !data.id) {
        setError("Diagram generated but failed to save to database.");
      } else {
        setError(data.error || "Failed to generate diagram");
      }
    } catch (e: any) {
      setError(e.message || "Failed to generate diagram");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;
    const localUrl = URL.createObjectURL(file);
    setPdfFile({ name: file.name, type: file.type, url: localUrl, uploaded: false });
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch(`/api/inztagram/blob?filename=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.url) {
        setPdfFile({ name: file.name, type: file.type, url: data.url, uploaded: true });
        URL.revokeObjectURL(localUrl);
      }
    } finally {
      setUploading(false);
    }
  };
  const clearFile = () => setPdfFile(null);

  /** Mermaid-only: fill input with a random type example and generate. */
  const handleRandomize = async () => {
    const randomIndex = Math.floor(Math.random() * DIAGRAM_TYPES.length);
    const randomType = DIAGRAM_TYPES[randomIndex];
    setInput(randomType.example.trim());
    handleSend(randomType.example.trim(), randomType.value, 'default');
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-background font-sans text-foreground">

      <div className="fixed left-0 right-0 top-0 z-50 bg-background">
        <AppsHeader
          leftButton={
            <Button
              variant="ghost"
              size="icon"
              className="sidebar-toggle"
              onClick={() => window.dispatchEvent(new Event('toggleInztagramHistorySidebar'))}
              aria-label="Open diagram history"
            >
              <Menu size={18} />
            </Button>
          }
          title={
            <span className="text-sm font-semibold tracking-[-0.01em]">Inztagram</span>
          }
        />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key="diagram-input"
            initial={false}
            animate="visible"
            exit={{ opacity: 0, y: -16 }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } },
            }}
            className="my-auto w-full py-4 sm:py-6"
          >
            <motion.div
              variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mb-6 max-w-2xl text-center sm:mb-7"
            >
              <h1 className="app-title text-balance">
                Create a diagram
              </h1>
            </motion.div>

            <motion.div
              variants={{ hidden: { opacity: 0, y: 18, scale: 0.985 }, visible: { opacity: 1, y: 0, scale: 1 } }}
              transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto w-full max-w-2xl"
            >
              <div className="relative">
                {pdfFile && (
                  <div className="mb-2 flex w-full flex-col items-center">
                    <FilePreview file={pdfFile} isUploading={uploading} onRemove={clearFile} />
                  </div>
                )}
                <DiagramInput
                  value={input}
                  onChange={setInput}
                  placeholder={mode === 'freeform' ? 'Describe the diagram you have in mind…' : 'Describe the diagram you want to generate…'}
                  onSend={handleSend}
                  disabled={loading}
                  loading={loading}
                  pdfFile={pdfFile}
                  uploading={uploading}
                  onFileSelect={handleFileSelect}
                  onClearFile={clearFile}
                  onRandomize={handleRandomize}
                  mode={mode}
                  onModeChange={setMode}
                />
              </div>
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  role="alert"
                  className="mt-4 rounded-lg border border-destructive/20 px-4 py-3 text-sm text-destructive"
                >
                  {error.length > 200 ? error.slice(0, 200) + '…' : error}
                </motion.div>
              )}
            </motion.div>

            <motion.div
              variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0 } }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="mx-auto mt-5 grid max-w-2xl grid-cols-1 gap-1 sm:grid-cols-3"
              aria-label="Examples"
            >
              {STARTER_PROMPTS.map(({ icon: Icon, label, prompt }) => (
                <motion.button
                  key={label}
                  type="button"
                  whileHover={prefersReducedMotion ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  onClick={() => setInput(prompt)}
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-left text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                >
                  <Icon size={16} className="shrink-0" aria-hidden="true" />
                  <span className="text-sm">{label}</span>
                </motion.button>
              ))}
            </motion.div>
          </motion.section>
        </AnimatePresence>
      </main>

      <div className="app-footer-flow">
        <div className="flex-none">
          <AppsFooter />
        </div>
      </div>
    </div>
  );
}
