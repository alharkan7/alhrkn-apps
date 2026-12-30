import React from "react";
import { BeeblioIcon } from "../components/ui/beeblio-icon";
import { Clapperboard, Flower, Clock, PenTool, Sparkles, Languages, LucideIcon, Infinity, Wallet, Waypoints, Feather, SquareKanban, Network, Snowflake, LibraryBig, BookOpen, LineChart, GraduationCap, Presentation } from 'lucide-react'

export interface AppConfig {
  name: string
  icon: any
  slug: string
  description: string
  type: string
}

export const apps: AppConfig[] = [
  {
    name: 'Beeblio',
    icon: BeeblioIcon,
    slug: "https://beeblio.raihankalla.id",
    description: "An AI workspace for research",
    type: 'academic'
  },
  {
    name: 'Papermap',
    icon: Waypoints,
    slug: 'papermap',
    description: 'Explore a topic or paper with an interactive mind map',
    type: 'academic'
  },
  {
    name: 'Outliner',
    icon: Feather,
    slug: 'outliner',
    description: 'Draft an outline for a research paper',
    type: 'academic'
  },
  {
    name: 'Auto Lit',
    icon: BookOpen,
    slug: 'auto-lit',
    description: 'Find and review scientific papers',
    type: 'academic'
  },
  {
    name: 'Primer',
    icon: GraduationCap,
    slug: 'primer',
    description: 'Learn a topic through an interactive lesson',
    type: 'academic'
  },
  {
    name: 'Inztagram',
    icon: SquareKanban,
    slug: 'inztagram',
    description: 'Create diagrams from a description or PDF',
    type: 'academic'
  },
  {
    name: 'Posterly',
    icon: Presentation,
    slug: 'posterly',
    description: 'Turn a scientific paper into a conference poster',
    type: 'academic'
  },
  {
    name: 'Motion Chart',
    icon: LineChart,
    slug: 'animachart',
    description: 'Animate a chart from an image',
    type: 'academic'
  },
  {
    name: 'FlowNote',
    icon: PenTool,
    slug: 'flownote',
    description: 'Write and organize a document on a canvas',
    type: 'academic'
  },
  {
    name: 'Disposable Chat',
    icon: Sparkles,
    slug: 'chat',
    description: 'Start a quick chat with AI',
    type: 'academic'
  },
  {
    name: 'Discourse Extractor',
    icon: Network,
    slug: 'dnanalyzer',
    description: 'Identify and code statements for DNAnalyzer',
    type: 'academic'
  },
  {
    name: 'Mograph Studio', 
    icon: Clapperboard, 
    slug: 'https://mograph.enaiblr.org', 
    description: 'Create motion graphics',
    type: 'general'
  },
  {
    name: 'Wiki Reels',
    icon: LibraryBig,
    slug: 'https://goodreels.vercel.app',
    description: 'Explore Wikipedia through short feeds and games',
    type: 'general'
  },
  // {
  //   name: 'Enaiblr Apps',
  //   icon: Infinity,
  //   slug: 'https://enaiblr.org',
  //   description: 'Free Mini AI Apps',
  //   type: 'general'
  // }
]
