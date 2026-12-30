"use client";

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import AppsFooter from '@/components/apps-footer'
import { AppsHeader } from '@/components/apps-header'
import IdeasGrid from '../../components/IdeasGrid';
import { Menu } from 'lucide-react';

export default function OutlinerQueryPage() {
    const params = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const queryId = (params?.id as string) || '';
    const initialQuery = searchParams.get('q') || '';
    
    const [queryData, setQueryData] = useState<any>(null);
    const displayQuery = queryData?.keywords || initialQuery;
    const [ideas, setIdeas] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const controllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        if (!queryId) return;

        let ignore = false;

        const fetchQuery = async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`/api/outliner/queries/${queryId}`);
                
                if (res.status === 401) {
                    router.push(`/login?next=/outliner/q/${queryId}`);
                    return;
                }

                if (!res.ok) throw new Error('Failed to load query');
                const data = await res.json();
                
                if (ignore) return;
                
                setQueryData(data);
                
                if (data.ideas && data.ideas.length > 0) {
                    setIdeas(data.ideas);
                    setIsLoading(false);
                } else {
                    // Trigger stream if no ideas yet
                    streamIdeas(data.keywords, data.language);
                }
            } catch (err: any) {
                if (ignore) return;
                console.error(err);
                setError('Failed to load research session.');
                setIsLoading(false);
            }
        };

        fetchQuery();
        
        return () => {
            ignore = true;
        };
    }, [queryId]);

    const streamIdeas = async (keywords: string, language: string, existingTitles: string[] = []) => {
        if (existingTitles.length === 0) setIsLoading(true);
        else setIsLoadingMore(true);

        if (controllerRef.current) controllerRef.current.abort();
        const abortController = new AbortController();
        controllerRef.current = abortController;

        try {
            const res = await fetch('/api/outliner/stream', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ queryId, keywords, language, existingTitles }),
                signal: abortController.signal,
            });

            if (!res.ok || !res.body) {
                const data = await res.json().catch(() => ({} as any));
                throw new Error(data?.error || `HTTP ${res.status}: ${res.statusText}`);
            }

            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let buffer = '';

            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                
                buffer += decoder.decode(value, { stream: true });
                let idx: number;
                
                while ((idx = buffer.indexOf('\n')) !== -1) {
                    const line = buffer.slice(0, idx);
                    buffer = buffer.slice(idx + 1);
                    const trimmed = line.trim();
                    if (!trimmed) continue;
                    
                    try {
                        const idea = JSON.parse(trimmed);
                        setIdeas((prev) => {
                            const seen = new Set(prev.map((i) => i.title.toLowerCase().trim()));
                            const key = String(idea?.title || '').toLowerCase().trim();
                            if (!key || seen.has(key)) return prev;
                            return [...prev, idea];
                        });
                    } catch { }
                }
            }
        } catch (e: any) {
            if (e?.name !== 'AbortError') {
                setError('Failed to fetch ideas.');
            }
        } finally {
            if (controllerRef.current === abortController) {
                setIsLoading(false);
                setIsLoadingMore(false);
            }
        }
    };

    const appendIdeas = () => {
        if (!queryData) return;
        const existingTitles = ideas.map(i => i.title);
        streamIdeas(queryData.keywords, queryData.language, existingTitles);
    };

    return (
        <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background font-sans text-foreground">

            <div className="fixed left-0 right-0 top-0 z-50 bg-background">
                <AppsHeader
                  leftButton={
                    <Button
                      variant="ghost"
                      size="icon"
                      className="sidebar-toggle"
                      onClick={() => window.dispatchEvent(new Event('toggleOutlinerHistorySidebar'))}
                      aria-label="Open outline history"
                    >
                      <Menu size={18} />
                    </Button>
                  }
                  title={
                    <Link
                      href="/outliner"
                      title="Back to Outliner"
                      className="inline-flex items-center text-sm font-semibold tracking-[-0.01em] text-foreground transition-opacity hover:opacity-65"
                    >
                      Outliner
                    </Link>
                  }
                />
            </div>

            <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col px-4 pt-20 pb-24">
                {displayQuery && (
                    <h1 className="mb-2 text-balance text-2xl font-semibold tracking-tight text-foreground">
                        <span className="text-muted-foreground">Research ideas for </span>{displayQuery}
                    </h1>
                )}
                
                {error && (
                    <div className="mt-6 text-center text-red-500 text-sm">
                        {error}
                    </div>
                )}

                {(ideas.length > 0 || isLoading) && (
                    <IdeasGrid
                        ideas={ideas}
                        isLoading={isLoading}
                        isLoadingMore={isLoadingMore}
                        language={queryData?.language || 'en'}
                        queryId={queryId}
                    />
                )}
                
                {ideas.length > 0 && (
                    <div className="mt-6 flex justify-center">
                        <Button
                            onClick={appendIdeas}
                            className="h-10 rounded-full px-6"
                            disabled={isLoading || isLoadingMore}
                        >
                            {isLoadingMore ? 'Loading more…' : 'Show more'}
                        </Button>
                    </div>
                )}
            </div>
            
            <div className="app-footer-flow">
                <div className="flex-none">
                    <AppsFooter />
                </div>
            </div>
        </div>
    );
}
