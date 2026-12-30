'use client';

import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Check, Home, Mail, UserRound } from 'lucide-react';
import { toast } from 'sonner';
import type { User } from '@supabase/supabase-js';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { apps } from '@/config/apps';
import { createClient } from '@/lib/supabase/client';
import { cn } from '@/lib/utils';

interface AppsGridProps {
  trigger: ReactNode;
  useHardReload?: boolean;
}

const destinations = [{ name: 'Home', icon: Home, slug: '' }, ...apps];
const contactEmail = 'alharkan7@gmail.com';

export function AppsGrid({ trigger, useHardReload = false }: AppsGridProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const supabase = createClient();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  async function copyContact() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      toast.success('Email address copied');
    } catch {
      toast.error(`Could not copy. Email ${contactEmail}`);
    }
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" aria-label="Apps" className="z-[60] w-64 max-w-[calc(100vw-2rem)] rounded-lg p-2">
        <nav aria-label="App destinations" className="max-h-[min(55dvh,24rem)] overflow-auto px-1 py-1">
          {destinations.map(({ name, icon: Icon, slug }) => {
            const external = slug.startsWith('https://');
            const href = external ? slug : `/${slug}`;
            const current = !external && (pathname === href || (slug !== '' && pathname.startsWith(`${href}/`)));
            const className = cn(
              'flex min-h-11 items-center gap-3 rounded-full px-3 text-sm transition-colors',
              current ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
            );

            const content = (
              <>
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="flex-1">{name}</span>
                {current && <Check className="size-4" aria-hidden="true" />}
                {external && <><ArrowUpRight className="size-4" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></>}
              </>
            );

            if (external || useHardReload) {
              return (
                <a key={href} href={href} className={className} aria-current={current ? 'page' : undefined}
                  target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}
                  onClick={() => setOpen(false)}>
                  {content}
                </a>
              );
            }

            return (
              <Link key={href} href={href} scroll={false} className={className} aria-current={current ? 'page' : undefined}
                onClick={() => setOpen(false)}>
                {content}
              </Link>
            );
          })}
        </nav>
        <div className="mt-1 border-t px-1 pt-1">
          {user && (
            <Button asChild variant="ghost" className="w-full justify-start px-3">
              <Link href="/profile" onClick={() => setOpen(false)} aria-label="Profile">
                <UserRound className="size-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 truncate">{user.user_metadata?.full_name || user.email || 'Profile'}</span>
              </Link>
            </Button>
          )}
          <Button variant="ghost" className="w-full justify-start px-3" onClick={copyContact}>
            <Mail className="size-4" aria-hidden="true" /> Copy contact email
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
