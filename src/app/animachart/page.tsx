"use client";

import { previewUrl } from '@/lib/preview-url';
import { useState } from "react";
import { AppsHeader } from '@/components/apps-header';
import AppsFooter from '@/components/apps-footer';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { ArrowUp, LoaderCircle, Menu, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AnimaChartPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Animate Chart');
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, etc).');
      return;
    }
    
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file (PNG, JPG, etc).');
      return;
    }
    
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const clearFile = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleGenerate = async () => {
    if (!imageFile || !imagePreview) return;
    setLoading(true);
    setLoadingText("Preparing image…");
    setError(null);
    
    try {
      // Client-side image resizing to save payload size and AI tokens
      const base64data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(imageFile);
        reader.onload = (event) => {
          const img = document.createElement('img');
          img.src = event.target?.result as string;
          img.onload = () => {
            const MAX_SIZE = 1024;
            let { width, height } = img;
            
            if (width > MAX_SIZE || height > MAX_SIZE) {
              if (width > height) {
                height = Math.round((height * MAX_SIZE) / width);
                width = MAX_SIZE;
              } else {
                width = Math.round((width * MAX_SIZE) / height);
                height = MAX_SIZE;
              }
              const canvas = document.createElement('canvas');
              canvas.width = width;
              canvas.height = height;
              const ctx = canvas.getContext('2d');
              if (ctx) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(0, 0, width, height);
                ctx.drawImage(img, 0, 0, width, height);
                
                resolve(canvas.toDataURL('image/jpeg', 0.85));
                return;
              }
            }
            resolve(event.target?.result as string);
          };
          img.onerror = () => reject(new Error('Failed to load image for resizing'));
        };
        reader.onerror = () => reject(new Error('Failed to read image file'));
      });
      
      setLoadingText("Creating animation…");

      const res = await fetch("/api/animachart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl: base64data }),
      });
      
      const data = await res.json();
      
      if (res.ok && data.id) {
        setLoadingText("Done!");
        router.push(`/animachart/${data.id}`);
      } else {
        setError(data.error || "Failed to generate animated chart");
        setLoadingText("Animate Chart");
      }
    } catch (e: any) {
      setError(e.message || "Failed to process image");
      setLoadingText("Animate Chart");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-background font-sans text-foreground">

      <div className="fixed left-0 right-0 top-0 z-50 bg-background">
        <AppsHeader
          leftButton={
            <Button variant="ghost" size="icon" className="sidebar-toggle" onClick={() => window.dispatchEvent(new Event('toggleAnimaChartHistorySidebar'))} aria-label="Open chart history">
              <Menu size={18} />
            </Button>
          }
          title={<span className="text-sm font-semibold tracking-[-0.01em]">Motion Chart</span>}
        />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
        <motion.section
          initial={false}
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } }}
          className="my-auto w-full py-4 sm:py-6"
        >
          <motion.div variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }} transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }} className="mx-auto mb-6 max-w-3xl text-center sm:mb-7">
            <h1 className="app-title text-balance">Animate a chart</h1>
          </motion.div>

          <motion.div variants={{ hidden: { opacity: 0, y: 18, scale: 0.985 }, visible: { opacity: 1, y: 0, scale: 1 } }} transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }} className="relative mx-auto w-full max-w-2xl">
            <div className="relative flex w-full flex-col app-surface p-3 sm:p-4">
              {!imagePreview ? (
                <div
                  className="group flex min-h-[230px] w-full cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-black/15 p-8 text-center transition-colors hover:border-black/28 hover:bg-black/[0.025] dark:border-white/15 dark:hover:border-white/28 dark:hover:bg-white/[0.035]"
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => document.getElementById('chart-upload')?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      document.getElementById('chart-upload')?.click();
                    }
                  }}
                >
                  <input id="chart-upload" type="file" className="hidden" accept="image/*" onChange={handleFileSelect} />
                  <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-black/[0.055] text-black/45 transition-transform group-hover:-translate-y-0.5 dark:bg-white/[0.07] dark:text-white/45">
                    <Upload className="size-6" />
                  </div>
                  <h2 className="text-lg font-semibold">Upload a chart image</h2>
                  <p className="mt-2 text-sm text-muted-foreground">Drop an image here or click to browse</p>
                </div>
              ) : (
                <div className="relative flex min-h-[230px] items-center justify-center overflow-hidden rounded-2xl border border-black/[0.07] bg-black/[0.025] p-4 dark:border-white/[0.08] dark:bg-white/[0.035]">
                  <img src={previewUrl(imagePreview)} alt="Chart preview" className="max-h-[310px] w-auto max-w-full rounded-xl object-contain shadow-sm" />
                  <Button variant="ghost" size="icon" className="absolute right-3 top-3 size-8 rounded-xl border border-black/[0.07] bg-white/90 text-black/55 shadow-sm hover:bg-white hover:text-black dark:border-white/[0.09] dark:bg-[#252523]/90 dark:text-white/55 dark:hover:bg-[#292927] dark:hover:text-white" onClick={clearFile} disabled={loading} aria-label="Remove chart image">
                    <X className="size-4" />
                  </Button>
                </div>
              )}

              {error && <div className="mt-3 rounded-xl border border-red-500/15 bg-red-500/[0.06] px-4 py-3 text-center text-sm text-red-600 dark:text-red-400">{error}</div>}

              <div className="mt-3 flex items-center justify-between gap-3 border-t border-black/[0.055] px-1 pt-3 dark:border-white/[0.07]">
                <span className="min-w-0 truncate text-xs text-muted-foreground">{imageFile?.name || 'PNG, JPG, or WebP'}</span>
                <Button onClick={handleGenerate} disabled={loading || !imageFile} className="group shrink-0 overflow-hidden px-4">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={loadingText} initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={prefersReducedMotion ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="flex items-center">
                      {loading ? <><LoaderCircle className="mr-2 size-4 shrink-0 animate-spin" /><span className="max-w-40 truncate">{loadingText}</span></> : <>Animate<ArrowUp className="ml-1 size-4 transition-transform group-hover:-translate-y-0.5" strokeWidth={2.25} /></>}
                    </motion.span>
                  </AnimatePresence>
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.section>
      </main>

      <div className="app-footer-flow">
        <AppsFooter />
      </div>
    </div>
  );
}
