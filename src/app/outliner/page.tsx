"use client";

import { useState, FormEvent, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ArrowUp, Globe, Menu } from 'lucide-react';
import AppsFooter from '@/components/apps-footer'
import { AppsHeader } from '@/components/apps-header'
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';

type Language = 'en' | 'id';

export default function OutlinerSearchPage() {
    const router = useRouter();
    const [queryText, setQueryText] = useState<string>('');
    const [language, setLanguage] = useState<Language>('en');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Initialize from localStorage for language
    useEffect(() => {
        try {
            const savedLanguage = localStorage.getItem('outliner-language') as Language;
            if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'id')) {
                setLanguage(savedLanguage);
            }
        } catch { }
    }, []);

    const toggleLanguage = () => {
        const newLanguage = language === 'en' ? 'id' : 'en';
        setLanguage(newLanguage);
        localStorage.setItem('outliner-language', newLanguage);
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const trimmedQuery = queryText.trim();
        if (!trimmedQuery || trimmedQuery.length < 10) return;
        
        setIsLoading(true);
        setError(null);

        try {
            const res = await fetch('/api/outliner/queries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ keywords: trimmedQuery, language })
            });

            if (!res.ok) {
                const data = await res.json().catch(() => ({}));
                throw new Error(data?.error || 'Failed to initialize research session');
            }

            const data = await res.json();
            if (data.id) {
                router.push(`/outliner/q/${data.id}?q=${encodeURIComponent(trimmedQuery)}`);
            } else {
                throw new Error('Invalid response from server');
            }
        } catch (err: any) {
            console.error('Error creating query:', err);
            setError(err.message || 'Something went wrong');
            setIsLoading(false);
        }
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
                        onClick={() => window.dispatchEvent(new Event('toggleOutlinerHistorySidebar'))}
                        aria-label="Open outline history"
                    >
                      <Menu size={18} />
                    </Button>
                  }
                  title={<span className="text-sm font-semibold tracking-[-0.01em]">Outliner</span>}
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
                            {language === 'en' ? 'Draft a research outline' : 'Buat Kerangka Riset'}
                        </h1>
                    </motion.div>

                    <motion.div
                        variants={{ hidden: { opacity: 0, y: 18, scale: 0.985 }, visible: { opacity: 1, y: 0, scale: 1 } }}
                        transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
                        className="relative mx-auto w-full max-w-2xl"
                    >
                        <form onSubmit={handleSubmit} className="relative flex w-full flex-col app-surface p-3 outline-none transition-colors duration-200 sm:p-4">
                            <Input
                                value={queryText}
                                onChange={(e) => setQueryText(e.target.value)}
                                aria-label={language === 'en' ? 'Research topic' : 'Topik riset'}
                                placeholder={language === 'en' ? 'Enter a topic or research question…' : 'Masukkan topik atau pertanyaan riset…'}
                                className="h-auto min-h-[92px] w-full rounded-none border-none bg-transparent px-2 py-3 text-[17px] leading-7 text-foreground shadow-none outline-none placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 sm:px-3 sm:text-lg"
                            />
                            <div className="flex w-full items-center justify-between gap-2 border-t border-black/[0.055] px-1 pt-3 dark:border-white/[0.07]">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={toggleLanguage}
                                    className="h-9 rounded-xl border border-black/[0.065] bg-black/[0.025] px-3 text-xs font-medium text-black/50 shadow-none hover:bg-black/[0.055] hover:text-black dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-white/48 dark:hover:bg-white/[0.07] dark:hover:text-white"
                                    title={language === 'en' ? 'Switch to Bahasa Indonesia' : 'Switch to English'}
                                >
                                    <Globe className="mr-1.5 size-3.5" />
                                    {language === 'en' ? 'EN' : 'ID'}
                                </Button>
                                <Button
                                    type="submit"
                                    className="group h-11 shrink-0 px-4"
                                    disabled={isLoading || !queryText.trim() || queryText.trim().length < 10}
                                >
                                    {isLoading ? (language === 'en' ? 'Starting…' : 'Memulai…') : 'Outline'}
                                    {!isLoading && <ArrowUp className="ml-1 size-4 transition-transform group-hover:-translate-y-0.5" strokeWidth={2.25} />}
                                </Button>
                            </div>
                        </form>
                    </motion.div>

                    {error && (
                        <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mt-4 max-w-2xl rounded-xl border border-red-500/15 bg-red-500/[0.06] px-4 py-3 text-center text-sm text-red-600 dark:text-red-400">
                            {error}
                        </motion.div>
                    )}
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
