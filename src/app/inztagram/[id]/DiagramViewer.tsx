"use client";

import { useState } from "react";
import { AppsHeader } from '@/components/apps-header';
import AppsFooter from '@/components/apps-footer';
import { MermaidRenderer } from "../components/MermaidRenderer";
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

export function DiagramViewer({ initialCode, initialType, initialDescription, fileName, id, isOwner = true }: any) {
  const router = useRouter();
  const [diagramCode, setDiagramCode] = useState<string>(initialCode);
  const [diagramType, setDiagramType] = useState<string>(initialType);
  const [diagramTheme, setDiagramTheme] = useState<string>('default');

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground overflow-hidden relative font-sans">

      <div className="fixed top-0 left-0 right-0 z-50 bg-background">
        <AppsHeader
          leftButton={(
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" className="sidebar-toggle" aria-label="Open diagram history" onClick={() => window.dispatchEvent(new Event('toggleInztagramHistorySidebar'))}>
                <Menu size={20} />
              </Button>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" className="px-2 text-sm font-semibold tracking-[-0.01em]" aria-label="Create new diagram">
                    Inztagram
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Create New Diagram?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Make sure you have saved your current diagram. It will be erased.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => {
                      router.push('/inztagram');
                    }}>Continue</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          )}
        />
      </div>
      <div className="relative z-10 mx-auto w-full max-w-6xl px-1 md:px-4 pt-20 pb-16">
        <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key="mermaid-renderer"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              transition={{ duration: 0.1, ease: 'easeOut' }}
              className="w-full"
            >
              <MermaidRenderer
                code={diagramCode}
                diagramType={diagramType || ''}
                diagramTheme={diagramTheme}
                onThemeChange={setDiagramTheme}
                onNewDiagram={() => {
                  router.push('/inztagram');
                }}
                onCodeChange={setDiagramCode}
                fileName={fileName}
                description={initialDescription}
                isOwner={isOwner}
                id={id}
              />
            </motion.div>
        </AnimatePresence>
      </div>
      <div className="app-footer-flow">
        <div className="flex-none">
          <AppsFooter />
        </div>
      </div>
    </div>
  );
}
