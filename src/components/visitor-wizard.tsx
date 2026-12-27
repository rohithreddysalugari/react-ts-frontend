import { useMemo, useState } from "react"
import type { ColumnDef } from "@tanstack/react-table"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { Check, Pencil, Search } from "lucide-react"
import { toast } from "sonner"
import { DataTable } from "./data-table"
import constants from "@/shared/constants"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form"

interface Host {
  id: string
  name: string
}

interface VisitRecord {
  id: string
  visitor: { name: string; contact: string }
  purpose: string
  hostEmployee: string
  state: VisitState
}

const SEED_HOSTS: Host[] = [
  { id: "EMP-77", name: "Manish R" },
  { id: "EMP-31", name: "Sricharan" },
  { id: "EMP-52", name: "Dheeraj S" },
]

const STATE_CHIP: Record<VisitState, string> = {
  PENDING: "bg-amber-100 text-amber-800 border-amber-200",
  APPROVED: "bg-emerald-100 text-emerald-800 border-emerald-200",
  DENIED: "bg-red-100 text-red-800 border-red-200",
  CHECKED_IN: "bg-blue-100 text-blue-800 border-blue-200",
  CHECKED_OUT: "bg-slate-200 text-slate-700 border-slate-300",
}

const visitorSchema = z.object({
  name: z.string().trim().min(3, "Name is required (min 3 characters)."),
  contact: z
    .string()
    .trim()
    .regex(
      constants.PHONE_REGEX,
      "Enter 10 digits with optional +91 prefix (no spaces or dashes)."
    ),
  purpose: z.string().min(1, "Please select a purpose."),
  hostId: z.string().min(1, "Please select a host employee."),
})

type VisitorFormValues = z.infer<typeof visitorSchema>

export const VisitorWizard = () => {
  const [visits, setVisits] = useState<VisitRecord[]>([
    {
      id: "V-3301",
      visitor: { name: "Priya Sharma", contact: "+919812341234" },
      purpose: "Meeting",
      hostEmployee: "EMP-77",
      state: "PENDING",
    },
  ])

  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [hostQuery, setHostQuery] = useState(constants.EMPTY_STRING)
  const [tab, setTab] = useState<"ALL" | "PENDING" | "ON_PREMISES">("ALL")

  const form = useForm<VisitorFormValues>({
    resolver: zodResolver(visitorSchema),
    mode: "onChange",
    defaultValues: {
      name: constants.EMPTY_STRING,
      contact: constants.EMPTY_STRING,
      purpose: constants.EMPTY_STRING,
      hostId: constants.EMPTY_STRING,
    },
  })

  const [nameVal, contactVal, purposeVal, hostIdVal] = form.watch([
    "name",
    "contact",
    "purpose",
    "hostId",
  ])

  const hostNameMap = useMemo(
    () => new Map(SEED_HOSTS.map((h) => [h.id, h.name])),
    []
  )

  const step1Valid =
    nameVal.trim().length >= 3 && constants.PHONE_REGEX.test(contactVal.trim())
  const step2Valid = Boolean(purposeVal) && Boolean(hostIdVal)

  const filteredHosts = useMemo(() => {
    const q = hostQuery.trim().toLowerCase()
    if (!q) return SEED_HOSTS
    return SEED_HOSTS.filter(
      (h) => h.name.toLowerCase().includes(q) || h.id.toLowerCase().includes(q)
    )
  }, [hostQuery])

  const selectedHost = hostIdVal
    ? (SEED_HOSTS.find((h) => h.id === hostIdVal) ?? null)
    : null

  const counts = useMemo(
    () => ({
      all: visits.length,
      pending: visits.filter((v) => v.state === "PENDING").length,
      onPremises: visits.filter((v) => v.state === "CHECKED_IN").length,
    }),
    [visits]
  )

  const filteredVisits = useMemo(() => {
    if (tab === "PENDING") return visits.filter((v) => v.state === "PENDING")
    if (tab === "ON_PREMISES") {
      return visits.filter((v) => v.state === "CHECKED_IN")
    }
    return visits
  }, [visits, tab])

  const handleNextFromStep1 = async () => {
    const valid = await form.trigger(["name", "contact"])
    if (valid) setStep(2)
  }

  const handleNextFromStep2 = async () => {
    const valid = await form.trigger(["purpose", "hostId"])
    if (valid) setStep(3)
  }

  const onSubmit = (values: VisitorFormValues) => {
    const nextNum = 3301 + visits.length
    const newVisit: VisitRecord = {
      id: `V-${nextNum}`,
      visitor: { name: values.name.trim(), contact: values.contact.trim() },
      purpose: values.purpose,
      hostEmployee: values.hostId,
      state: "PENDING",
    }

    setVisits((prev) => [newVisit, ...prev])
    toast.success(`Visitor ${newVisit.id} registered as PENDING`)

    form.reset({
      name: constants.EMPTY_STRING,
      contact: constants.EMPTY_STRING,
      purpose: constants.EMPTY_STRING,
      hostId: constants.EMPTY_STRING,
    })
    setHostQuery(constants.EMPTY_STRING)
    setStep(1)
  }

  const transitionVisit = (id: string, nextState: VisitState) => {
    setVisits((prev) =>
      prev.map((v) => {
        if (v.id !== id) return v
        if (
          v.state === "PENDING" &&
          (nextState === "APPROVED" || nextState === "DENIED")
        ) {
          return { ...v, state: nextState }
        }
        if (v.state === "APPROVED" && nextState === "CHECKED_IN") {
          return { ...v, state: nextState }
        }
        if (v.state === "CHECKED_IN" && nextState === "CHECKED_OUT") {
          return { ...v, state: nextState }
        }
        return v
      })
    )
    toast.info(`${id} moved to ${nextState}`)
  }

  const columns = useMemo<ColumnDef<VisitRecord>[]>(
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
        id: "visitor",
        header: "Visitor",
        cell: ({ row }) => (
          <div className="text-xs">
            <div className="font-medium">{row.original.visitor.name}</div>
            <div className="text-muted-foreground">
              {row.original.visitor.contact}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "purpose",
        header: "Purpose",
        cell: ({ row }) => (
          <span className="text-xs">{row.original.purpose}</span>
        ),
      },
      {
        id: "host",
        header: "Host",
        cell: ({ row }) => (
          <span className="text-xs">
            {hostNameMap.get(row.original.hostEmployee) ??
              row.original.hostEmployee}{" "}
            <span className="text-muted-foreground">
              ({row.original.hostEmployee})
            </span>
          </span>
        ),
      },
      {
        accessorKey: "state",
        header: "State",
        cell: ({ row }) => {
          const state: VisitState = row.original.state
          return (
            <span
              className={`inline-block rounded-full border px-2 py-0.5 text-[11px] font-semibold ${STATE_CHIP[state]}`}
            >
              {state}
            </span>
          )
        },
      },
      {
        id: "actions",
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => {
          const v = row.original
          return (
            <div className="flex justify-end gap-1.5">
              {v.state === "PENDING" && (
                <>
                  <button
                    type="button"
                    onClick={() => transitionVisit(v.id, "APPROVED")}
                    className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-emerald-700"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => transitionVisit(v.id, "DENIED")}
                    className="rounded bg-red-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-700"
                  >
                    Reject
                  </button>
                </>
              )}
              {v.state === "APPROVED" && (
                <button
                  type="button"
                  onClick={() => transitionVisit(v.id, "CHECKED_IN")}
                  className="rounded bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700"
                >
                  Check in
                </button>
              )}
              {v.state === "CHECKED_IN" && (
                <button
                  type="button"
                  onClick={() => transitionVisit(v.id, "CHECKED_OUT")}
                  className="rounded bg-slate-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-800"
                >
                  Check out
                </button>
              )}
              {(v.state === "DENIED" || v.state === "CHECKED_OUT") && (
                <span className="text-xs text-muted-foreground">—</span>
              )}
            </div>
          )
        },
      },
    ],
    [hostNameMap]
  )

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm lg:col-span-5">
        <h2 className="text-lg font-semibold tracking-tight">
          Register Visitor
        </h2>

        <div className="mt-4 flex items-center gap-2 text-xs">
          {[
            { num: 1 as const, label: "Visitor" },
            { num: 2 as const, label: "Visit" },
            { num: 3 as const, label: "Review" },
          ].map((s, idx) => {
            const isCurrent = step === s.num
            const isDone = step > s.num
            return (
              <div key={s.num} className="flex flex-1 items-center gap-2">
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                    isCurrent
                      ? "bg-primary text-primary-foreground"
                      : isDone
                        ? "bg-emerald-600 text-white"
                        : "bg-muted text-muted-foreground"
                  }`}
                >
                  {isDone ? <Check className="h-3.5 w-3.5" /> : s.num}
                </div>
                <span
                  className={
                    isCurrent
                      ? "font-semibold text-foreground"
                      : "text-muted-foreground"
                  }
                >
                  {s.label}
                </span>
                {idx < 2 && <div className="h-px flex-1 bg-border" />}
              </div>
            )
          })}
        </div>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="mt-6 space-y-4"
            noValidate
          >
            {step === 1 && (
              <>
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }: any) => (
                    <FormItem>
                      <FormLabel>
                        Full name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          type="text"
                          placeholder="e.g. Priya Sharma"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="contact"
                  render={({ field }: any) => (
                    <FormItem>
                      <FormLabel>
                        Contact number <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <input
                          {...field}
                          type="text"
                          placeholder="+919812341234 or 9812341234"
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-2">
                  <button
                    type="button"
                    disabled={!step1Valid}
                    onClick={handleNextFromStep1}
                    className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <FormField
                  control={form.control}
                  name="purpose"
                  render={({ field }: any) => (
                    <FormItem>
                      <FormLabel>
                        Purpose of visit <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <select
                          {...field}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                          <option value={constants.EMPTY_STRING}>
                            -- Select purpose --
                          </option>
                          {constants.PURPOSES.map((p) => (
                            <option key={p} value={p}>
                              {p}
                            </option>
                          ))}
                        </select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="hostId"
                  render={({ field }: any) => (
                    <FormItem>
                      <FormLabel>
                        Host employee <span className="text-red-500">*</span>
                      </FormLabel>
                      <div className="relative">
                        <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                        <input
                          type="text"
                          value={hostQuery}
                          onChange={(e) => setHostQuery(e.target.value)}
                          placeholder="Type to search hosts..."
                          className="flex h-10 w-full rounded-md border border-input bg-background py-2 pr-3 pl-9 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        />
                      </div>

                      <div className="max-h-40 overflow-y-auto rounded-md border">
                        {filteredHosts.length === 0 ? (
                          <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                            no hosts found
                          </p>
                        ) : (
                          <ul className="divide-y">
                            {filteredHosts.map((h) => {
                              const selected = field.value === h.id
                              return (
                                <li key={h.id}>
                                  <button
                                    type="button"
                                    onClick={() => field.onChange(h.id)}
                                    className={`flex w-full items-center justify-between px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted/60 ${
                                      selected
                                        ? "bg-muted font-medium"
                                        : constants.EMPTY_STRING
                                    }`}
                                  >
                                    <span>
                                      {h.name}{" "}
                                      <span className="text-xs text-muted-foreground">
                                        ({h.id})
                                      </span>
                                    </span>
                                    {selected && (
                                      <Check className="h-4 w-4 text-emerald-600" />
                                    )}
                                  </button>
                                </li>
                              )
                            })}
                          </ul>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!step2Valid}
                    onClick={handleNextFromStep2}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <div className="rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Visitor Details
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <dl className="mt-2 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Name</dt>
                      <dd className="font-medium">{nameVal.trim()}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Contact</dt>
                      <dd className="font-medium">{contactVal.trim()}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-md border p-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Visit Details
                    </h3>
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </div>
                  <dl className="mt-2 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Purpose</dt>
                      <dd className="font-medium">{purposeVal}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Host</dt>
                      <dd className="font-medium">
                        {selectedHost
                          ? `${selectedHost.name} (${selectedHost.id})`
                          : hostIdVal}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="inline-flex h-10 flex-1 items-center justify-center rounded-md bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    Submit → PENDING
                  </button>
                </div>
              </>
            )}
          </form>
        </Form>
      </section>

      {/* Right: Status Board */}
      <section className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Visitor Status Board
            </h2>
            <p className="text-xs text-muted-foreground">
              State machine: PENDING → APPROVED / DENIED • APPROVED → CHECKED_IN
              → CHECKED_OUT
            </p>
          </div>
        </div>

        <div className="mt-4 flex w-fit flex-wrap gap-1 rounded-md border p-1 text-xs font-medium">
          {[
            { id: "ALL" as const, label: `All (${counts.all})` },
            { id: "PENDING" as const, label: `Pending (${counts.pending})` },
            {
              id: "ON_PREMISES" as const,
              label: `On premises (${counts.onPremises})`,
            },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`rounded px-3 py-1.5 transition-colors ${
                tab === t.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <DataTable
            columns={columns}
            data={filteredVisits}
            emptyMessage="No visitors in this view."
          />
        </div>
      </section>
    </div>
  )
}
