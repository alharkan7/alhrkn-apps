'use client';

import 'reactflow/dist/style.css';
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

import InputForm from './components/InputForm';
import { useMindMap } from './hooks/useMindMap';
import { AppsHeader } from '@/components/apps-header'
import AppsFooter from '@/components/apps-footer'
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function PaperMap() {
  const router = useRouter();
  // State to track the current input type (pdf or text)
  const [inputType, setInputType] = useState<'pdf' | 'text' | null>(null);
  // Local error state for input validation
  const [inputError, setInputError] = useState<string | null>(null);

  // Add cleanup on page unload/refresh
  useEffect(() => {
    // Function to clean up session when page is closed/refreshed
    const cleanupSession = async () => {
      try {
        const sessionId = localStorage.getItem('currentSessionId');
        if (sessionId) {
          // Use sendBeacon for reliable delivery during page unload
          const data = JSON.stringify({
            sessionId,
            cleanupSession: true
          });

          // Try to use sendBeacon first (most reliable during page unload)
          if (navigator.sendBeacon) {
            const blob = new Blob([data], { type: 'application/json' });
            navigator.sendBeacon('/api/papermap', blob);
          } else {
            // Fall back to fetch with keepalive
            fetch('/api/papermap', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: data,
              keepalive: true
            }).catch(e => console.error('Error sending cleanup request:', e));
          }
        }
      } catch (error) {
        console.error('Failed to send cleanup request:', error);
      }
    };

    // Add event listener for page unload
    window.addEventListener('beforeunload', cleanupSession);

    // Return cleanup function
    return () => {
      window.removeEventListener('beforeunload', cleanupSession);
      cleanupSession(); // Also clean up when component unmounts
    };
  }, []);

  // Get all the mindmap related state and functions from the hook
  const {
    loading,
    loadingStage,
    error,
    handleFileUpload,
    handleTextInput,
    handleFileUploadStreaming,
    handleTextInputStreaming,
    handleFileUploadRealtime,
    handleTextInputRealtime,
    loadExampleMindMap,
  } = useMindMap();

  // Use combined error from multiple sources
  const combinedError = inputError || error || null;

  // Handler for example badge click
  const handleExampleClick = useCallback(() => {
    loadExampleMindMap();
    setInputType('pdf'); // Example is PDF-based
  }, [loadExampleMindMap]);

  // Custom handler for input that redirects after creation
  const isTextInputObject = (input: any): input is { text: string, isTextInput?: boolean, isWebContent?: boolean, sourceUrl?: string } => {
    return typeof input === 'object' && input !== null && 'text' in input && typeof input.text === 'string';
  };

  const isFileUploadObject = (input: any): input is { file: File, blobUrl: string, originalFileName: string, sourceUrl?: string } => {
    return typeof input === 'object' && input !== null && 'file' in input && input.file instanceof File && 'blobUrl' in input && 'originalFileName' in input;
  }

  // Use Phase 3 real-time streaming by default for best UX
  // Fallback chain: realtime → streaming → non-streaming
  const handleInput = useCallback(async (input: File | { text: string, isTextInput?: boolean, isWebContent?: boolean, sourceUrl?: string } | { file: File, blobUrl: string, originalFileName: string }, blobUrl?: string) => {
    let apiResponse = null;
    let usedRealtimeStreaming = false;

    try {
      // Try Phase 3: Real-time streaming (nodes appear one by one)
      if (isTextInputObject(input)) {
        if (input.isWebContent === true && input.sourceUrl) {
          setInputType('text');
          apiResponse = await handleTextInputRealtime(input.text, input.sourceUrl);
          usedRealtimeStreaming = true;
        } else if (input.isTextInput === true) {
          setInputType('text');
          apiResponse = await handleTextInputRealtime(input.text);
          usedRealtimeStreaming = true;
        } else {
          setInputError('Please upload a PDF file instead of a text file, or use the Text tab for questions.');
        }
      } else if (isFileUploadObject(input)) {
        setInputType('pdf');
        if (input.file.type === 'application/pdf') {
          apiResponse = await handleFileUploadRealtime(input.file, input.blobUrl, input.originalFileName, input.sourceUrl);
          usedRealtimeStreaming = true;
        } else {
          setInputError('Only PDF files are supported for file upload.');
        }
      } else if (input instanceof File) {
        setInputType('pdf');
        if (input.type === 'application/pdf') {
          apiResponse = await handleFileUploadRealtime(input, blobUrl);
          usedRealtimeStreaming = true;
        } else {
          setInputError('Only PDF files are supported for file upload.');
        }
      }
    } catch (realtimeError) {
      // Fallback to Phase 2: Progressive streaming
      console.warn('Real-time streaming failed, falling back to progressive streaming:', realtimeError);

      try {
        if (isTextInputObject(input)) {
          if (input.isWebContent === true && input.sourceUrl) {
            apiResponse = await handleTextInputStreaming(input.text, input.sourceUrl);
            usedRealtimeStreaming = true; // Still uses streaming
          } else if (input.isTextInput === true) {
            apiResponse = await handleTextInputStreaming(input.text);
            usedRealtimeStreaming = true;
          }
        } else if (isFileUploadObject(input)) {
          apiResponse = await handleFileUploadStreaming(input.file, input.blobUrl, input.originalFileName, input.sourceUrl);
          usedRealtimeStreaming = true;
        } else if (input instanceof File) {
          apiResponse = await handleFileUploadStreaming(input, blobUrl);
          usedRealtimeStreaming = true;
        }
      } catch (streamError) {
        // Final fallback: Non-streaming
        console.warn('Progressive streaming failed, falling back to non-streaming:', streamError);
        usedRealtimeStreaming = false;

        if (isTextInputObject(input)) {
          if (input.isWebContent === true && input.sourceUrl) {
            apiResponse = await handleTextInput(input.text, input.sourceUrl);
          } else if (input.isTextInput === true) {
            apiResponse = await handleTextInput(input.text);
          }
        } else if (isFileUploadObject(input)) {
          apiResponse = await handleFileUpload(input.file, input.blobUrl, input.originalFileName, input.sourceUrl);
        } else if (input instanceof File) {
          apiResponse = await handleFileUpload(input, blobUrl);
        }
      }
    }

    if (apiResponse && apiResponse.mindmapId) {
      // Add streaming=true param if we used streaming mode (so destination page polls)
      const streamingParam = usedRealtimeStreaming ? '?streaming=true' : '';
      router.push(`/papermap/${apiResponse.mindmapId}${streamingParam}`);
    }
  }, [handleFileUpload, handleTextInput, handleFileUploadStreaming, handleTextInputStreaming, handleFileUploadRealtime, handleTextInputRealtime, router]);

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden bg-background font-sans text-foreground">

      <div className="fixed left-0 right-0 top-0 z-50 bg-background">
        <AppsHeader 
          leftButton={
            <Button
              variant="ghost"
              size="icon"
              className="sidebar-toggle"
              onClick={() => window.dispatchEvent(new Event('toggleHistorySidebar'))}
              aria-label="Open mindmap history"
            >
              <Menu size={18} />
            </Button>
          }
          title={<span className="text-sm font-semibold tracking-[-0.01em]">Papermap</span>}
        />
      </div>
      
      <main className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center px-4 pb-20 pt-24 sm:px-6 sm:pt-28">
        <motion.section
          initial={false}
          animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } }}
          className="my-auto w-full py-4 sm:py-6"
        >
          <motion.div
            variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto mb-6 max-w-3xl text-center sm:mb-7"
          >
            <h1 className="app-title text-balance">
              Create a mind map
            </h1>
          </motion.div>

          <motion.div
            variants={{ hidden: { opacity: 0, y: 18, scale: 0.985 }, visible: { opacity: 1, y: 0, scale: 1 } }}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-2xl"
          >
            <div className="relative">
              <InputForm
                onFileUpload={handleInput}
                loading={loading}
                error={combinedError}
                onExampleClick={handleExampleClick}
              />
            </div>
          </motion.div>
        </motion.section>
      </main>

      <div className="app-footer-flow">
        <div className="flex-none">
          <AppsFooter />
        </div>
      </div>
    </div>
  );
}
