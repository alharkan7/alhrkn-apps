'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Waypoints } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AppsHeader } from '@/components/apps-header';
import { PrimerFontButton } from './PrimerFontButton';

export function PrimerTopBar() {
  const pathname = usePathname();
  const isInputPage = pathname === '/primer';

  return (
    <AppsHeader
      className="z-40 bg-background"
      leftButton={
        <Button
          variant="ghost"
          size="icon"
          className="sidebar-toggle"
          onClick={() => window.dispatchEvent(new CustomEvent('togglePrimerHistorySidebar'))}
          title="History"
          aria-label="Open lesson history"
        >
          <Menu className="h-4 w-4" />
        </Button>
      }
      title={
        <Link
          href="/primer"
          title="Back to Primer"
          className="inline-flex items-center text-sm font-semibold tracking-[-0.01em] text-foreground no-underline transition-colors hover:text-muted-foreground"
        >
          Primer
        </Link>
      }
      rightContent={!isInputPage ? (
        <div className="flex items-center gap-1.5">
          <PrimerFontButton />
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-9 w-9 px-0"
            title="View learning map"
            aria-label="View learning map"
            onClick={() => window.dispatchEvent(new CustomEvent('openPrimerNetworkMap'))}
          >
            <Waypoints className="h-4 w-4" />
          </Button>
        </div>
      ) : null}
    />
  );
}
