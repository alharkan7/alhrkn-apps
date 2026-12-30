'use client';

import { Download, FileText, FileCode, FileType, File, Quote, MessageCircle, Menu, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { AppsHeader } from '@/components/apps-header';
import Link from 'next/link';

interface ToolbarProps {
  onDownload: (format: 'pdf' | 'markdown' | 'txt' | 'docx') => void;
  onOpenChat?: () => void;
  onSave?: () => void;
  isSaving?: boolean;
  isSaved?: boolean;
}

export function Toolbar({ onDownload, onOpenChat, onSave, isSaving, isSaved }: ToolbarProps) {
  const renderCitationControls = () => (
    <>
      <Button
        variant="secondary"
        size="sm"
        className="h-9 max-lg:w-9 px-3 max-lg:px-0 text-muted-foreground hover:text-foreground"
        aria-label="Open Citations"
        title="Citations"
        onClick={() => {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('outliner-open-citations'));
          }
        }}
      >
        <Quote className="h-4 w-4" />
        <span className="font-medium max-lg:hidden">Cite</span>
      </Button>
      <Button
        variant="secondary"
        size="sm"
        className="h-9 max-lg:w-9 px-3 max-lg:px-0 text-muted-foreground hover:text-foreground"
        aria-label="Open Chat"
        title="Chat"
        onClick={(e) => {
          e.preventDefault();
          onOpenChat?.();
        }}
      >
        <MessageCircle className="h-4 w-4" />
        <span className="font-medium max-lg:hidden">Chat</span>
      </Button>
    </>
  );

  const quietButtonClass = 'h-9 max-lg:w-9 px-3 max-lg:px-0 text-muted-foreground hover:text-foreground';

  return (
    <div className="fixed left-0 right-0 top-0 z-50 bg-background">
      <AppsHeader
        leftButton={
          <Button
            variant="ghost"
            size="icon"
            className="sidebar-toggle"
            aria-label="Open outline history"
            onClick={() => window.dispatchEvent(new Event('toggleOutlinerHistorySidebar'))}
          >
            <Menu size={18} />
          </Button>
        }
        title={
          <Link
            href="/outliner"
            title="Back to Outliner"
            className="inline-flex items-center text-sm font-semibold tracking-[-0.01em] text-foreground no-underline transition-colors hover:text-muted-foreground"
          >
            Outliner
          </Link>
        }
        centerContent={renderCitationControls()}
        rightContent={
          <div className="flex items-center gap-1.5">
            <div className="flex items-center gap-1.5 lg:hidden">
              {renderCitationControls()}
            </div>
            {onSave && (
          <Button
            variant="secondary"
            size="sm"
            className={quietButtonClass}
            onClick={onSave}
            disabled={isSaving}
            aria-label={isSaved ? 'Saved' : 'Save document'}
            title={isSaved ? 'Saved' : 'Save document'}
          >
            {isSaved ? <Check className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
            <span className="font-medium max-lg:hidden">{isSaving ? 'Saving...' : isSaved ? 'Saved' : 'Save'}</span>
          </Button>
            )}
            <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="secondary" size="sm" className={quietButtonClass} aria-label="Export document" title="Export document">
              <Download className="h-4 w-4" />
              <span className="font-medium max-lg:hidden">Export</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40 rounded-xl">
            <DropdownMenuItem onClick={() => onDownload('pdf')} className="gap-2 cursor-pointer rounded-lg">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">PDF</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDownload('markdown')} className="gap-2 cursor-pointer rounded-lg">
              <FileCode className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Markdown</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDownload('txt')} className="gap-2 cursor-pointer rounded-lg">
              <FileType className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Text</span>
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDownload('docx')} className="gap-2 cursor-pointer rounded-lg">
              <File className="h-4 w-4 text-muted-foreground" />
              <span className="font-medium">Word</span>
            </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        }
      />
    </div>
  );
}
