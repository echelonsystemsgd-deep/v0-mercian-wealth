'use client'

import React, { useState, useRef, useEffect } from 'react'
import {
  X,
  FileSpreadsheet,
  CheckCircle2,
  RefreshCw,
  AlertTriangle,
  UploadCloud,
  Trash2,
  Mail,
  Phone,
  Globe,
  Check,
  FileText,
  Smartphone,
} from 'lucide-react'
import { parseProspectCsv, type ParsedCsvLeadRow } from '@/lib/outreach-sequences'

interface GoogleSheetSyncModalProps {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
  currentCount: number
}

export function GoogleSheetSyncModal({
  isOpen,
  onClose,
  onSuccess,
  currentCount,
}: GoogleSheetSyncModalProps) {
  const [activeTab, setActiveTab] = useState<'csv_upload' | 'paste_csv'>('csv_upload')
  const [parsedRows, setParsedRows] = useState<ParsedCsvLeadRow[]>([])
  const [fileName, setFileName] = useState<string>('')
  const [pastedData, setPastedData] = useState('')
  const [replaceAll, setReplaceAll] = useState(false)
  const [autoAuditAfterImport, setAutoAuditAfterImport] = useState(true)
  const [isImporting, setIsImporting] = useState(false)
  const [auditProgress, setAuditProgress] = useState<{ done: number; total: number } | null>(null)
  const [isClearing, setIsClearing] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [liveDbCount, setLiveDbCount] = useState<number>(currentCount)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setLiveDbCount(currentCount)
  }, [currentCount])

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const processCsvText = (text: string, sourceLabel: string) => {
    setFeedback(null)
    const rows = parseProspectCsv(text)
    if (rows.length === 0) {
      setFeedback({
        type: 'error',
        message: 'No valid prospect rows detected. Check that your CSV includes Company, Contact, Email, Phone, or Website columns.',
      })
      return
    }
    setFileName(sourceLabel)
    setParsedRows(rows)
  }

  const handleFileSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    try {
      const texts: string[] = []
      const names: string[] = []
      for (let i = 0; i < files.length; i++) {
        const f = files[i]
        names.push(f.name)
        const content = await f.text()
        if (i === 0) {
          texts.push(content)
        } else {
          // Strip header row from additional files so multi-CSV drops merge cleanly
          const lines = content.replace(/^\uFEFF/, '').split(/\r?\n/)
          texts.push(lines.slice(1).join('\n'))
        }
      }
      processCsvText(texts.join('\n'), names.join(' + '))
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Failed to read CSV file.' })
    }
  }

  const toggleRowSelection = (index: number) => {
    setParsedRows((prev) =>
      prev.map((row, idx) => (idx === index ? { ...row, selected: !row.selected } : row))
    )
  }

  const toggleAllRows = (checked: boolean) => {
    setParsedRows((prev) => prev.map((row) => ({ ...row, selected: checked })))
  }

  const selectedCount = parsedRows.filter((r) => r.selected).length
  const warningCount = parsedRows.filter((r) => r.warnings.length > 0).length
  const mobileCount = parsedRows.filter((r) => r.isMobile).length

  const handleConfirmImport = async () => {
    const rowsToImport = parsedRows.filter((r) => r.selected)
    if (rowsToImport.length === 0) {
      setFeedback({ type: 'error', message: 'Select at least one prospect row to import.' })
      return
    }

    setIsImporting(true)
    setAuditProgress(null)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/leads/sync-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'import_csv',
          replaceAll,
          leads: rowsToImport,
        }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || `Import failed (${res.status})`)

      const insertedLeads: Array<{ id: string; business_name: string; website: string | null }> =
        Array.isArray(data.inserted_leads) ? data.inserted_leads : []
      const auditable = insertedLeads.filter((l) => l.id && l.website)

      let auditedCount = 0
      const auditHighlights: Array<{ businessName: string; grade?: string | null; shortIssue?: string | null }> = []
      if (autoAuditAfterImport && auditable.length > 0) {
        setAuditProgress({ done: 0, total: auditable.length })
        const CONCURRENCY = 3
        for (let i = 0; i < auditable.length; i += CONCURRENCY) {
          const slice = auditable.slice(i, i + CONCURRENCY)
          await Promise.all(
            slice.map(async (lead) => {
              try {
                const auditRes = await fetch('/api/audit', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  credentials: 'same-origin',
                  body: JSON.stringify({ leadId: lead.id, url: lead.website, notifyTelegram: false }),
                })
                if (auditRes.ok) {
                  auditedCount++
                  const auditJson = await auditRes.json().catch(() => null)
                  const meta = auditJson?.lead?.scraped_metadata || {}
                  auditHighlights.push({
                    businessName: lead.business_name,
                    grade: meta.grade || auditJson?.report?.grade || 'B',
                    shortIssue: meta.friction_title || meta.observable_problem || null,
                  })
                }
              } catch {
                // non-blocking per-site failure
              } finally {
                setAuditProgress((prev) =>
                  prev ? { ...prev, done: Math.min(prev.total, prev.done + 1) } : null
                )
              }
            })
          )
        }

        if (auditedCount > 0) {
          await fetch('/api/admin/telegram/notify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({
              action: 'batch_audit_summary',
              audited_count: auditedCount,
              total_count: auditable.length,
              source: 'CSV Auto-Audit',
              highlights: auditHighlights,
            }),
          }).catch(() => {})
        }
      }

      const tgInfo = data?.telegram
      const tgNote =
        tgInfo && tgInfo.configured === false
          ? ' (Telegram not configured on Vercel yet — add TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID in Vercel Settings.)'
          : tgInfo?.ok
          ? ` Telegram alerted (${tgInfo.sent} notification${tgInfo.sent === 1 ? '' : 's'}).`
          : tgInfo?.error
          ? ` (Telegram warning: ${tgInfo.error})`
          : ''

      setFeedback({
        type: 'success',
        message:
          (auditedCount > 0
            ? `${data.message || `Imported ${rowsToImport.length} prospects.`} Auto-audited ${auditedCount}/${auditable.length} live websites & generated 1-week sequences.`
            : data.message || `Imported ${rowsToImport.length} prospects cleanly.`) + tgNote,
      })
      setParsedRows([])
      setFileName('')
      setPastedData('')
      onSuccess()
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Import failed.' })
    } finally {
      setAuditProgress(null)
      setIsImporting(false)
    }
  }

  const handleClearAllLeads = async () => {
    if (
      !window.confirm(
        'Reset ALL leads in your CRM to 0? This permanently clears the current leads table so you can start fresh.'
      )
    ) {
      return
    }
    setIsClearing(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/leads/sync-sheets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'clear_all_leads' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(data.error || 'Failed to clear leads')
      setLiveDbCount(0)
      setFeedback({ type: 'success', message: 'All leads cleared cleanly. CRM reset to 0.' })
      onSuccess()
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'Reset failed.' })
    } finally {
      setIsClearing(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Import Prospect CSV"
    >
      <div className="relative w-full max-w-4xl bg-[#0B0B0D] border border-white/10 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-[#141417] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#DAA640]/15 border border-[#DAA640]/30 text-[#DAA640] flex items-center justify-center shrink-0">
              <FileSpreadsheet size={20} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-serif font-bold text-white truncate">
                CSV Prospect Importer
              </h2>
              <p className="text-xs text-zinc-400 truncate">
                Upload single or multiple daily prospect CSV drops (`Niche/Market, Country, Size, Business Type, Company, Contact, Email, Phone, Website`)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close CSV importer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Status Bar & Mode Tabs */}
        <div className="px-4 sm:px-6 py-3 border-b border-white/10 bg-[#0F0F12] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10">
            <button
              type="button"
              onClick={() => setActiveTab('csv_upload')}
              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'csv_upload'
                  ? 'bg-[#DAA640] text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <UploadCloud size={14} /> Upload .CSV File(s)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('paste_csv')}
              className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'paste_csv'
                  ? 'bg-[#DAA640] text-black'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <FileText size={14} /> Paste CSV / Sheet
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono text-zinc-400 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10">
              Live CRM: <strong className="text-white">{liveDbCount}</strong> leads
            </span>
            <button
              type="button"
              onClick={handleClearAllLeads}
              disabled={isClearing || liveDbCount === 0}
              className="px-3 py-1.5 min-h-[38px] rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40"
            >
              <Trash2 size={13} />
              <span>{isClearing ? 'Clearing…' : 'Reset CRM to 0'}</span>
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {feedback && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 size={16} className="shrink-0" />
              ) : (
                <AlertTriangle size={16} className="shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {activeTab === 'csv_upload' ? (
            <div
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragging(false)
                handleFileSelected(e.dataTransfer.files)
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`p-6 sm:p-8 rounded-2xl border-2 border-dashed transition-all text-center cursor-pointer space-y-3 ${
                isDragging
                  ? 'border-[#DAA640] bg-[#DAA640]/10'
                  : 'border-white/15 hover:border-[#DAA640]/50 bg-[#141417]/60'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv,.tsv"
                multiple
                className="hidden"
                onChange={(e) => handleFileSelected(e.target.files)}
              />
              <div className="w-12 h-12 rounded-2xl bg-[#DAA640]/15 border border-[#DAA640]/30 text-[#DAA640] flex items-center justify-center mx-auto">
                <UploadCloud size={22} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-white">
                  Drop one or more `.csv` prospect files here, or tap to browse
                </p>
                <p className="text-xs text-zinc-400">
                  Auto-maps Company, Contact, Email, Phone (WhatsApp vs Landline), Website, Business Type, Niche/Market, Country & Size — and flags non-Wealth / role inboxes before import.
                </p>
              </div>
              {fileName && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono">
                  <Check size={12} /> Loaded: {fileName}
                </span>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <textarea
                rows={6}
                value={pastedData}
                onChange={(e) => setPastedData(e.target.value)}
                placeholder="Paste raw CSV or Google Sheets rows here (including header row)..."
                className="w-full p-3.5 rounded-xl bg-[#141417] border border-white/10 focus:border-[#DAA640]/60 text-base sm:text-sm text-white placeholder:text-zinc-500 outline-none font-mono"
              />
              <button
                type="button"
                onClick={() => processCsvText(pastedData, 'Pasted CSV Data')}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold transition-all cursor-pointer"
              >
                Preview Parsed Prospects
              </button>
            </div>
          )}

          {/* Live Parsed Preview Table */}
          {parsedRows.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-bold text-white">
                    Parsed Preview ({selectedCount}/{parsedRows.length} selected)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    {mobileCount} Direct Mobile (WhatsApp)
                  </span>
                  {warningCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-mono bg-amber-500/15 text-amber-300 border border-amber-500/30">
                      {warningCount} Needs Verification Check
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleAllRows(true)}
                    className="text-[#DAA640] hover:underline cursor-pointer"
                  >
                    Select All
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setParsedRows((prev) =>
                        prev.map((r) => ({ ...r, selected: r.warnings.length === 0 }))
                      )
                    }
                    className="text-emerald-400 hover:underline cursor-pointer"
                  >
                    Clean Only ({parsedRows.length - warningCount})
                  </button>
                </div>
              </div>

              <div className="rounded-xl border border-white/10 overflow-hidden bg-[#141417]">
                <div className="max-h-[280px] overflow-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead className="sticky top-0 bg-[#1B1B20] border-b border-white/10 text-[10px] font-mono uppercase text-zinc-400">
                      <tr>
                        <th className="p-2.5 w-8"></th>
                        <th className="p-2.5">Company & Type</th>
                        <th className="p-2.5">Contact & Email</th>
                        <th className="p-2.5">Phone / Channel</th>
                        <th className="p-2.5">Hygiene Check</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {parsedRows.map((row, idx) => (
                        <tr
                          key={`${row.company}-${row.email}-${idx}`}
                          onClick={() => toggleRowSelection(idx)}
                          className={`cursor-pointer transition-colors ${
                            row.selected ? 'bg-white/[0.02] hover:bg-white/[0.05]' : 'opacity-45 hover:opacity-75'
                          }`}
                        >
                          <td className="p-2.5">
                            <input
                              type="checkbox"
                              checked={row.selected}
                              onChange={() => {}}
                              className="accent-[#DAA640] w-4 h-4 cursor-pointer"
                            />
                          </td>
                          <td className="p-2.5">
                            <div className="font-semibold text-white">{row.company}</div>
                            <div className="text-[11px] text-zinc-400">
                              {row.business_type} · {row.size} · {row.country}
                            </div>
                          </td>
                          <td className="p-2.5">
                            <div className="text-zinc-200 font-medium">{row.contact}</div>
                            <div className="text-[11px] text-zinc-400 flex items-center gap-1">
                              <Mail size={10} className="text-[#DAA640]" /> {row.email || '—'}
                            </div>
                          </td>
                          <td className="p-2.5 font-mono text-[11px]">
                            <div className="text-zinc-200 flex items-center gap-1">
                              {row.isMobile ? (
                                <Smartphone size={11} className="text-emerald-400" />
                              ) : (
                                <Phone size={11} className="text-sky-400" />
                              )}
                              {row.phone || '—'}
                            </div>
                            {row.website && (
                              <div className="text-[10px] text-zinc-500 flex items-center gap-1 truncate max-w-[160px]">
                                <Globe size={9} /> {row.website.replace(/^https?:\/\//, '')}
                              </div>
                            )}
                          </td>
                          <td className="p-2.5">
                            {row.warnings.length === 0 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                <CheckCircle2 size={10} /> Verified Format
                              </span>
                            ) : (
                              <div className="flex flex-wrap gap-1">
                                {row.warnings.map((w) => (
                                  <span
                                    key={w}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30"
                                  >
                                    <AlertTriangle size={9} /> {w}
                                  </span>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-xs text-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={autoAuditAfterImport}
                  onChange={(e) => setAutoAuditAfterImport(e.target.checked)}
                  className="accent-emerald-400 w-4 h-4"
                />
                <span>
                  <strong>Auto-audit every live website immediately</strong> (extracts verified HTTPS/mobile/form/contact issues &amp; builds 1-week Email + WhatsApp sequences automatically)
                </span>
              </label>

              <label className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs text-amber-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={replaceAll}
                  onChange={(e) => setReplaceAll(e.target.checked)}
                  className="accent-[#DAA640] w-4 h-4"
                />
                <span>
                  <strong>Replace all existing CRM leads</strong> (reset CRM to 0 before importing these {selectedCount} prospects)
                </span>
              </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-4 border-t border-white/10 bg-[#141417] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 shrink-0 pb-[max(16px,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 min-h-[44px] rounded-xl border border-white/10 hover:bg-white/5 text-xs font-semibold text-zinc-300 cursor-pointer"
          >
            Close
          </button>

          <button
            type="button"
            onClick={handleConfirmImport}
            disabled={isImporting || selectedCount === 0}
            className="px-5 py-2.5 min-h-[44px] rounded-xl bg-[#DAA640] hover:bg-[#F5D90A] text-black font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-40"
          >
            {isImporting ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                {auditProgress
                  ? `Auto-Auditing Sites (${auditProgress.done}/${auditProgress.total})…`
                  : 'Importing Prospects…'}
              </>
            ) : (
              <>
                <UploadCloud size={14} />{' '}
                {selectedCount > 0
                  ? autoAuditAfterImport
                    ? `Import & Auto-Audit ${selectedCount} Prospects`
                    : `Import ${selectedCount} Prospects to CRM`
                  : 'Import CSV to CRM'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
