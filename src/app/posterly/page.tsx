'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { AppsHeader } from '@/components/apps-header';
import AppsFooter from '@/components/apps-footer';
import { Button } from '@/components/ui/button';
import { PosterUploader, type PosterInput } from './components/PosterUploader';
import { motion } from 'framer-motion';
import { extractClientPdfText } from './lib/client-pdf';

export default function PosterlyPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (input: PosterInput) => {
    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      if (input.file) {
        formData.append('fileName', input.file.name);
        
        if (input.file.type === 'application/pdf' || input.file.name.toLowerCase().endsWith('.pdf')) {
          const extractedText = await extractClientPdfText(input.file);
          formData.append('text', extractedText);
          // Omit appending the actual file to bypass Vercel's 4.5MB request body limit
        } else {
          // For other files, we can just send the file
          formData.append('file', input.file);
          const text = await input.file.text();
          formData.append('text', text); // Send text too, since server no longer extracts it
        }
      } else if (input.text) {
        formData.append('text', input.text);
      }
      formData.append('style', input.style);

      const response = await fetch('/api/posterly', { method: 'POST', body: formData });
      const data = await response.json();
      if (!response.ok || !data.id) throw new Error(data.error || 'Poster generation failed');
      window.location.assign(`/posterly/${data.id}`);
    } catch (generationError: any) {
      setError(generationError?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-background text-foreground">
      <div className="fixed left-0 right-0 top-0 z-50 bg-background">
        <AppsHeader
          leftButton={
            <Button variant="ghost" size="icon" className="sidebar-toggle" onClick={() => window.dispatchEvent(new Event('togglePosterlyHistorySidebar'))} aria-label="Open poster history">
              <Menu size={18} />
            </Button>
          }
          title={<span className="text-sm font-semibold tracking-[-0.01em]">Posterly</span>}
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
            <h1 className="app-title text-balance">Create a research poster</h1>
          </motion.div>
          <motion.div variants={{ hidden: { opacity: 0, y: 18, scale: 0.985 }, visible: { opacity: 1, y: 0, scale: 1 } }} transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}>
            <PosterUploader loading={loading} loadingText="Creating..." error={error} onGenerate={handleGenerate} />
          </motion.div>
        </motion.section>
      </main>
      <div className="app-footer-flow"><AppsFooter /></div>
    </div>
  );
}
