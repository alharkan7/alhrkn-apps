import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <main className="app-column pt-24">
      <h1 className="app-title">Page not found</h1>
      <p className="mt-3 text-muted-foreground">This page may have moved or been deleted.</p>
      <Button asChild variant="ghost" className="-ml-4 mt-5">
        <Link href="/"><ArrowLeft className="size-4" aria-hidden="true" /> Back to apps</Link>
      </Button>
    </main>
  )
}
