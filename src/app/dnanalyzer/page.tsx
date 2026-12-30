'use client'

import React, { useCallback, useRef, useState } from 'react'
import TextFileList from './components/TextFileList'
import TextDisplay from './components/TextDisplay'
import ResultsSheet from './components/ResultsSheet'
import SettingsDialog from './components/SettingsDialog'
import { Button } from '@/components/ui/button'
import { ChevronLeft, Download, Save, Eye, EyeOff, Menu, Plus, X } from 'lucide-react'
import AppsFooter from '@/components/apps-footer'
import { useDrawerFocus } from '@/hooks/use-drawer-focus'
import { AppsHeader } from '@/components/apps-header'
import { useAnalyzerFunctions } from './hooks/useAnalyzerFunctions'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

export default function DNAnalyzerPage() {
  const textFileListRef = useRef<any>(null)
  const prefersReducedMotion = useReducedMotion()
  const [isSourcesOpen, setIsSourcesOpen] = useState(false)
  const sourcesRef = useRef<HTMLElement>(null)
  const closeSources = useCallback(() => setIsSourcesOpen(false), [])
  useDrawerFocus(sourcesRef, isSourcesOpen, closeSources)
  const {
    // State
    files,
    selectedFileId,
    selectedFile,
    allStatements,
    loading,
    error,
    saving,
    saveStatus,
    saveMessage,
    loadingData,
    showResults,
    filteredFileId,
    processedFilesCount,

    // Configuration
    mysqlConfig,
    setMysqlConfig,
    googleApiKey,
    setGoogleApiKey,
    isConfigDialogOpen,
    setIsConfigDialogOpen,
    savingConfig,
    hasConfig,
    showMySQLPassword,
    setShowMySQLPassword,
    showApiKey,
    setShowApiKey,

    // Handlers
    handleFileSelect,
    handleAddFile,
    handleDeleteFile,
    handleAnalyze,
    handleBulkAnalyze,
    handleUpdateStatement,
    handleDeleteStatement,
    handleAddManualStatement,
    handleToggleFilteredResults,
    handleUpdateContent,
    handleSaveToDatabase,
    handleLoadData,
    saveUserConfig,
    setShowResults,
    setSaveStatus,
  } = useAnalyzerFunctions()

  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-background font-sans text-foreground">

      <AnimatePresence>
        {isSourcesOpen && (
          <motion.button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="fixed inset-0 z-[54] cursor-default bg-black/15 backdrop-blur-[2px]"
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeSources}
          />
        )}
      </AnimatePresence>
      <motion.aside
        ref={sourcesRef}
        aria-label="Text sources"
        inert={!isSourcesOpen}
        className={`fixed left-0 top-0 z-[55] h-full w-[min(22rem,calc(100vw-2rem))] overflow-hidden border-r bg-card shadow-lg ${isSourcesOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
        initial={false}
        animate={{ x: isSourcesOpen ? 0 : '-100%' }}
        transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden={!isSourcesOpen}
      >
        <Button type="button" variant="ghost" size="icon" className="absolute right-3 top-3 z-10 size-8 rounded-lg text-black/45 hover:bg-black/[0.06] hover:text-black dark:text-white/45 dark:hover:bg-white/[0.07] dark:hover:text-white" onClick={closeSources} aria-label="Close text sources" data-drawer-close>
          <ChevronLeft size={16} />
        </Button>
        <TextFileList
          ref={textFileListRef}
          files={files}
          selectedFileId={selectedFileId}
          onFileSelect={(fileId) => {
            handleFileSelect(fileId)
            setIsSourcesOpen(false)
          }}
          onAddFile={handleAddFile}
          onBulkAnalyze={handleBulkAnalyze}
          onDeleteFile={handleDeleteFile}
          loading={loading}
          variant="sidebar"
        />
      </motion.aside>

      <div className="fixed left-0 right-0 top-0 z-50 bg-background">
        <AppsHeader
          leftButton={
            <Button type="button" variant="ghost" size="icon" className="size-9 rounded-xl text-black/60 hover:bg-black/[0.06] hover:text-black dark:text-white/60 dark:hover:bg-white/[0.08] dark:hover:text-white" onClick={() => setIsSourcesOpen(true)} aria-label="Open text sources">
              <Menu size={18} />
            </Button>
          }
          title="Discourse Extractor"
        />
      </div>

      <div className="relative z-10 flex-1 overflow-x-hidden overflow-y-auto px-2 pb-14 pt-[4.5rem] scrollbar-thin md:px-4">
        <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="mx-auto w-full max-w-6xl">
          
          <div className="mb-4 flex w-full flex-wrap items-center gap-1 border-b pb-2">
              <Button
                  onClick={handleSaveToDatabase}
                  aria-label="Save to database"
                  disabled={saving || !hasConfig}
                  variant="ghost"
                  size="sm"
                  className="min-h-11 shrink-0 px-3"
              >
                  <Save className="size-4" />
                  <span className="hidden sm:inline ml-2">
                  {saving ? 'Saving...' : 'Save'}
                  </span>
              </Button>
              <Button
                  onClick={handleLoadData}
                  aria-label="Load from database"
                  disabled={loadingData || !hasConfig}
                  variant="ghost"
                  size="sm"
                  className="min-h-11 shrink-0 px-3"
              >
                  <Download className="size-4" />
                  <span className="hidden sm:inline ml-2">
                  {loadingData ? 'Loading...' : 'Load'}
                  </span>
              </Button>
              <Button
                  onClick={() => textFileListRef.current?.triggerAddFile()}
                  aria-label="Add text"
                  variant="ghost"
                  size="sm"
                  className="min-h-11 shrink-0 px-3"
              >
                  <Plus className="size-4" />
                  <span className="hidden sm:inline ml-2">Add</span>
              </Button>
              <Button
                  onClick={() => setShowResults(!showResults)}
                  aria-label="Analysis results"
                  aria-pressed={showResults}
                  variant="ghost"
                  size="sm"
                  className={`min-h-11 shrink-0 px-3 ${showResults ? 'bg-muted text-foreground' : ''}`}
              >
                  {showResults ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  <span className="hidden sm:inline ml-2">
                  {showResults ? 'Hide' : 'Data'}
                  </span>
              </Button>
              <div className="ml-auto flex-shrink-0">
                <SettingsDialog
                    isOpen={isConfigDialogOpen}
                    onOpenChange={setIsConfigDialogOpen}
                    mysqlConfig={mysqlConfig}
                    setMysqlConfig={setMysqlConfig}
                    googleApiKey={googleApiKey}
                    setGoogleApiKey={setGoogleApiKey}
                    showMySQLPassword={showMySQLPassword}
                    setShowMySQLPassword={setShowMySQLPassword}
                    showApiKey={showApiKey}
                    setShowApiKey={setShowApiKey}
                    savingConfig={savingConfig}
                    onSaveConfig={saveUserConfig}
                />
              </div>
          </div>

          {saveStatus !== 'idle' && saveMessage && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className={`mb-4 flex items-center justify-between rounded-xl border px-4 py-3 text-sm ${saveStatus === 'success' ? 'border-emerald-500/15 bg-emerald-500/[0.06] text-emerald-700 dark:text-emerald-400' : 'border-red-500/15 bg-red-500/[0.06] text-red-700 dark:text-red-400'}`}>
              <div className="flex-1 font-medium">{saveMessage}</div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="size-8 rounded-lg hover:bg-black/5 dark:hover:bg-white/10"
                onClick={() => setSaveStatus('idle')}
              >
                <X className="h-4 w-4" />
              </Button>
            </motion.div>
          )}

          <div className="mb-8">
            <TextDisplay
              selectedFile={selectedFile}
              statements={allStatements}
              onAnalyze={handleAnalyze}
              onUpdateContent={handleUpdateContent}
              onAddManualStatement={handleAddManualStatement}
              onUpdateStatement={handleUpdateStatement}
              onDeleteStatement={handleDeleteStatement}
              onToggleFilteredResults={handleToggleFilteredResults}
              isFilteredForFile={filteredFileId === selectedFileId}
              loading={loading}
              error={error}
            />
          </div>
        </motion.div>
      </div>

      {/* Results Sheet - Right Side */}
      <ResultsSheet
        statements={allStatements}
        onUpdateStatement={handleUpdateStatement}
        totalFiles={files.length}
        processedFiles={processedFilesCount}
        open={showResults}
        onOpenChange={setShowResults}
        filterSourceFile={filteredFileId ? files.find(f => f.id === filteredFileId)?.title || null : null}
      />

      <div className="app-footer-flow">
        <div className="flex-none">
          <AppsFooter />
        </div>
      </div>
    </div>
  )
}
