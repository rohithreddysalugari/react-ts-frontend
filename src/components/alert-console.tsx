import { useMemo, useRef, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { Loader2 } from "lucide-react"
import { toast } from "sonner"
import { DataTable } from "./data-table"
import constants from "@/shared/constants"

const SEVERITIES: Severity[] = ["CRITICAL", "HIGH", "MEDIUM", "LOW"]
const STATUSES: Status[] = ["OPEN", "ESCALATED", "AUTO_CLOSED", "RESOLVED"]
const SOURCES: Source[] = ["tracking-svc", "billing-svc", "auth-svc"]

const SEVERITY_BADGE: Record<Severity, string> = {
  CRITICAL: "bg-red-900 text-white",
  HIGH: "bg-red-600 text-white",
  MEDIUM: "bg-amber-400 text-slate-900",
  LOW: "bg-emerald-600 text-white",
}

const STATUS_BADGE: Record<Status, string> = {
  OPEN: "bg-blue-600 text-white",
  ESCALATED: "bg-orange-500 text-white",
  AUTO_CLOSED: "bg-slate-400 text-white",
  RESOLVED: "bg-emerald-600 text-white",
}

const TIMELINE_DOT: Record<Status, string> = {
  OPEN: "bg-blue-600",
  ESCALATED: "bg-orange-500",
  AUTO_CLOSED: "bg-slate-400",
  RESOLVED: "bg-emerald-600",
}

function generateMockAlerts(): AlertItem[] {
  const baseTime = new Date("2026-08-18T10:00:00Z").getTime()

  const list: AlertItem[] = [
    {
      id: "AL-042",
      source: "billing-svc",
      severity: "HIGH",
      status: "ESCALATED",
      createdAt: "2026-08-17T22:10:00Z",
      history: [
        { state: "OPEN", ts: "2026-08-17T22:10:00Z" },
        { state: "ESCALATED", ts: "2026-08-18T06:00:00Z" },
      ],
    },
  ]

  for (let i = 1; i <= 59; i++) {
    const idNum = i >= 42 ? i + 1 : i
    const id = `AL-${String(idNum).padStart(3, "0")}`
    const severity = SEVERITIES[i % SEVERITIES.length]
    const status = STATUSES[(i * 3) % STATUSES.length]
    const source = SOURCES[i % SOURCES.length]
    const createdTs = new Date(baseTime - i * 47 * 60 * 1000).toISOString()

    const history: HistoryEntry[] = [{ state: "OPEN", ts: createdTs }]
    if (status === "ESCALATED") {
      history.push({
        state: "ESCALATED",
        ts: new Date(baseTime - i * 35 * 60 * 1000).toISOString(),
      })
    } else if (status === "AUTO_CLOSED") {
      history.push({
        state: "AUTO_CLOSED",
        ts: new Date(baseTime - i * 20 * 60 * 1000).toISOString(),
      })
    } else if (status === "RESOLVED") {
      history.push({
        state: "RESOLVED",
        ts: new Date(baseTime - i * 15 * 60 * 1000).toISOString(),
        note: "Auto-verified recovery",
      })
    }

    list.push({ id, source, severity, status, createdAt: createdTs, history })
  }

  return list.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

const mockSave = (shouldFail: boolean) =>
  new Promise<void>((res, rej) => {
    setTimeout(() => {
      if (shouldFail) {
        rej(new Error("Simulated network failure (20% failure mode)."))
      } else {
        res()
      }
    }, 800)
  })

const formatShortTs = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  })

export const AlertConsole = () => {
  const [alerts, setAlerts] = useState<AlertItem[]>(() => generateMockAlerts())
  const [selectedId, setSelectedId] = useState<string>("AL-042")

  const [statusFilter, setStatusFilter] = useState<string>("ALL")
  const [severityFilter, setSeverityFilter] = useState<string>("ALL")
  const [sourceFilter, setSourceFilter] = useState<string>("ALL")

  const [note, setNote] = useState<string>(constants.EMPTY_STRING)
  const [noteError, setNoteError] = useState<string>(constants.EMPTY_STRING)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [simulateFailures, setSimulateFailures] = useState<boolean>(false)

  const noteInputRef = useRef<HTMLTextAreaElement | null>(null)

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      if (statusFilter !== "ALL" && a.status !== statusFilter) return false
      if (severityFilter !== "ALL" && a.severity !== severityFilter)
        return false
      if (sourceFilter !== "ALL" && a.source !== sourceFilter) return false
      return true
    })
  }, [alerts, statusFilter, severityFilter, sourceFilter])

  const selectedAlert = useMemo(
    () => alerts.find((a) => a.id === selectedId) ?? null,
    [alerts, selectedId]
  )

  const clearFilters = () => {
    setStatusFilter("ALL")
    setSeverityFilter("ALL")
    setSourceFilter("ALL")
  }

  const handleResolve = async (alert: AlertItem) => {
    setNoteError(constants.EMPTY_STRING)
    const trimmed = note.trim()
    if (!trimmed) {
      setNoteError("A non-empty resolution note is required.")
      return
    }

    const previousSnapshot = alert
    const resolvedTs = new Date().toISOString()
    setSavingId(alert.id)

    const updatedAlert: AlertItem = {
      ...alert,
      status: "RESOLVED",
      history: [
        ...alert.history,
        { state: "RESOLVED", ts: resolvedTs, note: trimmed },
      ],
    }
    setAlerts((prev) => prev.map((a) => (a.id === alert.id ? updatedAlert : a)))

    const willFail = simulateFailures && Math.random() < 0.2
    try {
      await mockSave(willFail)
      setNote(constants.EMPTY_STRING)
      toast.success(`${alert.id} marked as RESOLVED.`)
    } catch (err) {
      setAlerts((prev) =>
        prev.map((a) => (a.id === alert.id ? previousSnapshot : a))
      )
      toast.error(
        err instanceof Error
          ? `${alert.id} rolled back: ${err.message}`
          : "Save failed; changes rolled back."
      )
    } finally {
      setSavingId(null)
    }
  }

  const columns = useMemo<ColumnDef<AlertItem>[]>(
    () => [
      {
        accessorKey: "id",
        header: "ID",
        cell: ({ row }) => (
          <span className="font-mono text-xs font-semibold">
            {row.original.id}
          </span>
        ),
      },
      {
        accessorKey: "source",
        header: "Source",
        cell: ({ row }) => (
          <span className="text-xs">{row.original.source}</span>
        ),
      },
      {
        accessorKey: "severity",
        header: "Severity",
        cell: ({ row }) => (
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              SEVERITY_BADGE[row.original.severity]
            }`}
          >
            {row.original.severity}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <span
            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
              STATUS_BADGE[row.original.status]
            }`}
          >
            {row.original.status}
          </span>
        ),
      },
      {
        id: "action",
        header: constants.EMPTY_STRING,
        cell: ({ row }) => {
          const item = row.original
          const resolvable =
            item.status === "OPEN" || item.status === "ESCALATED"
          if (!resolvable) return null
          return (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setSelectedId(item.id)
                setNoteError(constants.EMPTY_STRING)
                setTimeout(() => noteInputRef.current?.focus(), 0)
              }}
              className="text-xs font-medium text-foreground hover:underline"
            >
              Resolve
            </button>
          )
        },
      },
    ],
    []
  )

  const canResolve =
    selectedAlert &&
    (selectedAlert.status === "OPEN" || selectedAlert.status === "ESCALATED")

  return (
    <div className="overflow-hidden rounded-lg border bg-background shadow-sm">
      <div className="bg-slate-800 px-5 py-3 text-sm font-semibold text-white">
        Alert Console — Optimistic Resolution
      </div>

      <div className="grid gap-5 p-5 lg:grid-cols-12">
        <section className="flex max-h-[600px] flex-col rounded-lg border bg-card p-5 text-card-foreground shadow-sm lg:col-span-8">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold tracking-tight">
              Alerts ({alerts.length})
            </h2>
            <p className="text-xs text-muted-foreground">
              Showing {filteredAlerts.length} of {alerts.length}
            </p>
          </div>

          <div className="mt-3 flex shrink-0 flex-wrap gap-2">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
            >
              <option value="ALL">Status: All</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
            >
              <option value="ALL">Severity: All</option>
              {SEVERITIES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="Filter by source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="h-8 rounded-md border border-input bg-background px-2.5 text-xs"
            >
              <option value="ALL">Source: All</option>
              {SOURCES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={clearFilters}
              className="h-8 rounded-md border px-3 text-xs font-medium hover:bg-accent"
            >
              Clear filters
            </button>
          </div>

          <div className="mt-4 min-h-0 flex-1 overflow-auto pr-1">
            <DataTable
              columns={columns}
              data={filteredAlerts}
              emptyMessage="No alerts match the selected filters."
              onRowClick={(a) => {
                setSelectedId(a.id)
                setNoteError(constants.EMPTY_STRING)
              }}
              getRowClassName={(a) =>
                selectedId === a.id ? "bg-muted/70" : constants.EMPTY_STRING
              }
            />
          </div>
        </section>

        <section className="rounded-lg border bg-card p-5 text-card-foreground shadow-sm lg:col-span-4">
          {!selectedAlert ? (
            <p className="text-sm text-muted-foreground">
              Select an alert row to view details.
            </p>
          ) : (
            <div className="space-y-5">
              <div>
                <h3 className="text-base font-bold tracking-tight">
                  {selectedAlert.id} — detail
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {selectedAlert.source} • {selectedAlert.severity}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold">Timeline</h4>
                <ol className="mt-3 space-y-3 border-l pl-4">
                  {selectedAlert.history.map((h, idx) => (
                    <li
                      key={`${h.state}-${idx}`}
                      className="relative flex flex-col text-xs"
                    >
                      <span
                        className={`absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full ${TIMELINE_DOT[h.state]}`}
                      />
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{h.state}</span>
                        <span className="text-muted-foreground">
                          {formatShortTs(h.ts)}
                        </span>
                      </div>
                      {h.note && (
                        <p className="mt-1 rounded bg-muted px-2 py-1 text-foreground">
                          {h.note}
                        </p>
                      )}
                    </li>
                  ))}
                  {canResolve && (
                    <li className="relative text-xs text-muted-foreground">
                      <span className="absolute top-1 -left-[21px] h-2.5 w-2.5 rounded-full bg-slate-300" />
                      RESOLVED? <span className="italic">pending</span>
                    </li>
                  )}
                </ol>
              </div>

              {canResolve && (
                <div className="space-y-2 border-t pt-4">
                  <label htmlFor="resolve-note" className="text-xs font-bold">
                    Resolution note (required)
                  </label>
                  <textarea
                    ref={noteInputRef}
                    id="resolve-note"
                    rows={2}
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value)
                      setNoteError(constants.EMPTY_STRING)
                    }}
                    placeholder="Restarted consumer group"
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                  />
                  {noteError && (
                    <p className="text-xs text-red-600">{noteError}</p>
                  )}
                  <button
                    type="button"
                    disabled={savingId === selectedAlert.id}
                    onClick={() => handleResolve(selectedAlert)}
                    className="inline-flex h-9 w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {savingId === selectedAlert.id ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      "Resolve"
                    )}
                  </button>
                </div>
              )}

              <div className="rounded-md border border-blue-200 bg-blue-50/70 p-3 text-xs">
                <p className="font-bold text-blue-700">Optimistic update</p>
                <p className="mt-1 text-slate-700">
                  Row flips to RESOLVED instantly. If mock save fails:
                </p>
                <p className="font-medium text-red-600">
                  roll back + show error toast.
                </p>
                <label className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-600">
                  <input
                    type="checkbox"
                    checked={simulateFailures}
                    onChange={(e) => setSimulateFailures(e.target.checked)}
                  />
                  Simulate 20% save failure
                </label>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
