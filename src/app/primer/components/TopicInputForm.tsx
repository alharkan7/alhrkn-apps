'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUp, Languages, Loader2, Settings, User } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import AppsFooter from '@/components/apps-footer';

export function TopicInputForm() {
  const router = useRouter();
  const [topic, setTopic] = useState('');
  const [audience, setAudience] = useState('');
  const [language, setLanguage] = useState('');
  const [length, setLength] = useState('moderate');
  const [tone, setTone] = useState('general');
  const [showOptions, setShowOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submit = async (topicText: string) => {
    const trimmed = topicText.trim();
    if (!trimmed || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/primer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: trimmed,
          options: {
            audience: audience.trim() || undefined,
            language: language.trim() || undefined,
            length,
            tone,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.id) {
        throw new Error(data?.error || 'Failed to start lesson');
      }
      router.push(`/primer/${data.id}`);
    } catch (e: any) {
      setSubmitting(false);
      toast.error(e?.message || 'Something went wrong');
    }
  };

  return (
    <div className="relative m-0 flex min-h-dvh flex-col overflow-hidden bg-background px-4 pb-20 pt-14 font-sans text-foreground sm:px-6">

      <motion.section
        initial={false}
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.09, delayChildren: 0.05 } } }}
        className="relative z-10 mx-auto my-auto w-full max-w-5xl py-8"
      >
        <motion.div
          variants={{ hidden: { opacity: 0, y: 14 }, visible: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mb-6 max-w-3xl text-center sm:mb-7"
        >
          <h1 className="app-title text-balance">
            Build an interactive lesson
          </h1>
        </motion.div>

        <motion.div
          variants={{ hidden: { opacity: 0, y: 18, scale: 0.985 }, visible: { opacity: 1, y: 0, scale: 1 } }}
          transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="relative mx-auto w-full max-w-2xl"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit(topic);
            }}
            className="relative flex w-full flex-col app-surface p-3 transition-colors duration-200 sm:p-4"
          >
            <Textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              aria-label="Lesson topic"
              placeholder="Enter a topic you want to understand…"
              className="min-h-[112px] resize-none rounded-none border-0 bg-transparent px-2 py-3 text-[17px] leading-7 text-foreground shadow-none placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-offset-0 sm:px-3 sm:text-lg"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  submit(topic);
                }
              }}
            />

            <div
              id="lesson-options"
              inert={!showOptions}
              className={cn(
                'grid transition-[grid-template-rows] duration-300 ease-out',
                showOptions ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
              )}
            >
              <div className="overflow-hidden">
                <div
                  className={cn(
                    'grid gap-2 px-1 pb-3 pt-1 transition-[opacity,transform] duration-300 ease-out sm:grid-cols-3',
                    showOptions ? 'translate-y-0 opacity-100' : '-translate-y-2 opacity-0',
                  )}
                >
                  <div className="relative min-w-0 flex-1">
                    <Select value={tone} onValueChange={setTone}>
                      <SelectTrigger aria-label="Tone" className="h-11 w-full rounded-xl border-black/[0.07] bg-black/[0.025] text-sm shadow-none focus:ring-0 dark:border-white/[0.08] dark:bg-white/[0.035]">
                        <SelectValue placeholder="Tone" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">📝 General</SelectItem>
                        <SelectItem value="academic">🔬 Academic / Formal</SelectItem>
                        <SelectItem value="casual">☕️ Casual / Friendly</SelectItem>
                        <SelectItem value="eli5">🧸 Explain Like I'm 5</SelectItem>
                        <SelectItem value="gen_alpha">💀 Gen Alpha Slang</SelectItem>
                        <SelectItem value="pirate">🏴‍☠️ Pirate</SelectItem>
                        <SelectItem value="shakespeare">🎭 Shakespearean</SelectItem>
                        <SelectItem value="sarcastic">😒 Sarcastic & Snarky</SelectItem>
                        <SelectItem value="hype_bro">💪 Hype Bro</SelectItem>
                        <SelectItem value="noir">🕵🏻‍♂️ Noir Detective</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <OptionInput icon={User} value={audience} onChange={setAudience} placeholder="Audience, e.g. curious student" />
                  <OptionInput icon={Languages} value={language} onChange={setLanguage} placeholder="Language, e.g. English" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-black/[0.055] px-1 pt-3 dark:border-white/[0.07]">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className={cn('size-11 px-0', showOptions && 'bg-muted text-foreground')}
                  onClick={() => setShowOptions((visible) => !visible)}
                  aria-expanded={showOptions}
                  aria-controls="lesson-options"
                  aria-label="Lesson options"
                >
                  <Settings className="size-3.5" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Select value={length} onValueChange={setLength}>
                  <SelectTrigger aria-label="Length" className="h-11 w-[106px] sm:w-[130px] rounded-xl border-black/[0.07] bg-black/[0.025] shadow-none focus:ring-0 dark:border-white/[0.08] dark:bg-white/[0.035]">
                    <SelectValue placeholder="Length" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="brief">Brief</SelectItem>
                    <SelectItem value="moderate">Moderate</SelectItem>
                    <SelectItem value="detailed">Detailed</SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="submit"
                  disabled={!topic.trim() || submitting}
                  className="group h-11 shrink-0 px-4"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="mr-2 size-4 animate-spin" />
                      Building…
                    </>
                  ) : (
                    <>
                      Build
                      <ArrowUp className="ml-1 size-4 transition-transform group-hover:-translate-y-0.5" strokeWidth={2.25} />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </form>
        </motion.div>
      </motion.section>

      <div className="app-footer-flow">
        <div className="flex-none">
          <AppsFooter />
        </div>
      </div>
    </div>
  );
}

function OptionInput({
  icon: Icon,
  value,
  onChange,
  placeholder,
}: {
  icon: React.ComponentType<{ className?: string }>;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative min-w-0 flex-1">
      <Icon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-10 rounded-xl border-black/[0.07] bg-black/[0.025] pl-9 text-sm shadow-none placeholder:text-muted-foreground focus-visible:border-black/15 focus-visible:ring-0 dark:border-white/[0.08] dark:bg-white/[0.035] dark:focus-visible:border-white/15"
      />
    </div>
  );
}
