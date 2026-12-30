'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { ChevronLeft, Loader2, Search, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useDrawerFocus } from '@/hooks/use-drawer-focus';

export function OutlinerHistorySidebar() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [isOpen, setIsOpen] = useState(false);
  
  const pathname = usePathname();
  const params = useParams();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const closeSidebar = useCallback(() => setIsOpen(false), []);
  useDrawerFocus(sidebarRef, isOpen, closeSidebar);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const fetchHistory = useCallback(async (isLoadMore = false) => {
    const currentOffset = isLoadMore ? history.length : 0;
    
    if (isLoadMore) setLoadingMore(true);
    else setLoading(true);

    try {
      const url = new URL('/api/outliner/history', window.location.origin);
      url.searchParams.set('offset', currentOffset.toString());
      url.searchParams.set('limit', '50');
      const res = await fetch(url.toString());
      
      let data = [];
      if (res.ok) {
        data = await res.json();
      }

      const moreAvailable = data.length >= 50;

      if (!isLoadMore) {
        setHistory(data);
      } else {
        setHistory(prev => [...prev, ...data]);
      }
      setHasMore(moreAvailable);
    } catch (error) {
      console.error('Failed to fetch history', error);
    } finally {
      if (isLoadMore) setLoadingMore(false);
      else setLoading(false);
    }
  }, [history.length]);

  useEffect(() => {
    fetchHistory(false);
  }, [pathname, params?.id]);

  const lastItemRef = useCallback((node: HTMLDivElement | null) => {
    if (loading || loadingMore) return;
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore) {
        fetchHistory(true);
      }
    });
    
    if (node) observerRef.current.observe(node);
  }, [loading, loadingMore, hasMore, fetchHistory]);

  useEffect(() => {
    const handleToggle = () => setIsOpen(prev => !prev);
    window.addEventListener('toggleOutlinerHistorySidebar', handleToggle);
    return () => window.removeEventListener('toggleOutlinerHistorySidebar', handleToggle);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (target.closest('.sidebar-toggle')) return;
      
      if (isOpen && sidebarRef.current && !sidebarRef.current.contains(target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <>
      <div 
        ref={sidebarRef}
        role="complementary"
        aria-label="History"
        inert={!isOpen}
        className={cn(
          "fixed left-0 top-0 z-[55] flex h-full w-72 max-w-[calc(100vw-2rem)] flex-col border-r bg-card shadow-lg transition-transform duration-200",
          !isOpen && "-translate-x-full"
        )}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b px-4">
          <h2 className="text-sm font-semibold tracking-[-0.01em]">
            Recent outlines
          </h2>
          <Button variant="ghost" size="icon" onClick={closeSidebar} aria-label="Close history" data-drawer-close>
            <ChevronLeft size={16} />
          </Button>
        </div>
        
        <div className="flex-1 space-y-3 overflow-y-auto p-2 scrollbar-thin">
          {loading && history.length === 0 ? (
            <div className="flex items-center justify-center p-8 text-muted-foreground">
              <Loader2 className="animate-spin w-6 h-6" />
            </div>
          ) : history.length === 0 ? (
            <div className="text-center p-4 text-sm text-muted-foreground">
              No previous research sessions found.
            </div>
          ) : (
            <>
              {history.map((query, index) => {
                const isLast = index === history.length - 1;
                const isQueryActive = pathname === query.id;
                
                return (
                  <div key={`${query.id}-${index}`} ref={isLast ? lastItemRef : null} className="space-y-1">
                    <Link 
                      href={query.id}
                      className={cn(
                        "group flex flex-col gap-1 rounded-xl p-2.5 text-sm transition-colors",
                        isQueryActive 
                          ? "bg-muted font-medium text-foreground"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      )}
                      onClick={closeSidebar}
                    >
                      <div className="flex items-start gap-2">
                        <div className="mt-0.5 shrink-0">
                          <Search size={14} className="text-muted-foreground" />
                        </div>
                        <span className="line-clamp-2 leading-tight font-medium">
                          {query.title}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground ml-6">
                        {formatDistanceToNow(new Date(query.createdAt), { addSuffix: true })}
                      </span>
                    </Link>

                    {/* Render Drafts */}
                    {query.drafts && query.drafts.length > 0 && (
                      <div className="ml-[15px] space-y-1 border-l border-black/[0.09] pl-[6px] dark:border-white/[0.1]">
                        {query.drafts.map((draft: any) => {
                          const isDraftActive = pathname === draft.id;
                          return (
                            <Link 
                              key={draft.id}
                              href={draft.id}
                              className={cn(
                                "group flex flex-col gap-1 rounded-lg p-2 text-xs transition-colors",
                                isDraftActive 
                                  ? "bg-muted font-medium text-foreground"
                                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
                              )}
                              onClick={closeSidebar}
                            >
                              <div className="flex items-start gap-2">
                                <div className="mt-0.5 shrink-0">
                                  <FileText size={12} className="text-muted-foreground" />
                                </div>
                                <span className="line-clamp-2 leading-tight">
                                  {draft.title}
                                </span>
                              </div>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
              {loadingMore && (
                <div className="flex items-center justify-center p-4 text-muted-foreground">
                  <Loader2 className="animate-spin w-4 h-4" />
                </div>
              )}
            </>
          )}
        </div>
      </div>
      
      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-[50] bg-black/18 backdrop-blur-[2px] md:hidden"
          onClick={closeSidebar}
        />
      )}
    </>
  );
}
