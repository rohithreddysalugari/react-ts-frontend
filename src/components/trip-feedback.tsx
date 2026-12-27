import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import constants from "@/shared/constants"
import { zodResolver } from "@hookform/resolvers/zod"
import type { ColumnDef } from "@tanstack/react-table"
import { AlertCircle, ChevronDown, ChevronRight, Star } from "lucide-react"
import { useMemo, useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { z } from "zod"
import { DataTable } from "./data-table"
import { toast } from "sonner"

const feedbackSchema = z.object({
  tripId: z.string().min(1, "Please select a trip."),
  rating: z.number().min(1, "Please select a rating between 1 and 5.").max(5),
  onTime: z.boolean(),
  comment: z
    .string()
    .max(constants.MAX_COMMENT, `Comment cannot exceed ${constants.MAX_COMMENT} characters.`)
    .optional(),
})
 
type FeedbackFormValues = z.infer<typeof feedbackSchema>

const SEED_TRIPS: Trip[] = [
  { tripId: "TRIP-2041", driverId: "DRV-88", driverName: "Ramesh K" },
  { tripId: "TRIP-2042", driverId: "DRV-88", driverName: "Ramesh K" },
  { tripId: "TRIP-2043", driverId: "DRV-12", driverName: "Suresh P" },
]

export const TripFeedback = () => {
  const [hoverRating, setHoverRating] = useState(0)
  const [pendingValues, setPendingValues] = useState<FeedbackFormValues | null>(
    null
  )
  const [confirmOpen, setConfirmOpen] = useState(false)

  const {
    control,
    handleSubmit,
    watch,
    reset,
    setError,
    clearErrors,
    formState: { errors, isValid },
  } = useForm<FeedbackFormValues>({
    resolver: zodResolver(feedbackSchema),
    mode: "onChange",
    defaultValues: {
      tripId: constants.EMPTY_STRING,
      rating: 0,
      onTime: true,
      comment: constants.EMPTY_STRING,
    },
  })

  const comment = watch("comment") ?? constants.EMPTY_STRING
  const isCommentTooLong = comment.length > constants.MAX_COMMENT
  const selectedTrip = SEED_TRIPS.find((t) => t.tripId === watch("tripId"))

  const onValidSubmit = (values: FeedbackFormValues) => {
    if (submittedTripIds.has(values.tripId)) {
      setError("tripId", {
        message: `Duplicate submission for ${values.tripId} is blocked.`,
      })
      return
    }
    setPendingValues(values)
    setConfirmOpen(true)
  }

  const handleConfirmSubmit = () => {
    if (!pendingValues) return

    const newSubmission: Submission = {
      tripId: pendingValues.tripId,
      rating: pendingValues.rating,
      onTime: pendingValues.onTime,
      comment: pendingValues.comment?.trim() || undefined,
      submittedAt: new Date().toLocaleTimeString(),
    }

    setSubmissions((prev) => [newSubmission, ...prev])
    toast.success(`Feedback submitted for ${pendingValues.tripId}.`, {
      duration: 3000,
    })
    setPendingValues(null)
    setConfirmOpen(false)
    setHoverRating(0)

    reset({
      tripId: constants.EMPTY_STRING,
      rating: 0,
      onTime: true,
      comment: constants.EMPTY_STRING,
    })
  }

  const handleStarKeyDown = (
    e: React.KeyboardEvent,
    value: number,
    onChange: (v: number) => void
  ) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      onChange(value)
    }
  }

  const [submissions, setSubmissions] = useState<Submission[]>([])

  const [filter, setFilter] = useState<"ALL" | "LOW">("ALL")
  const [expandedDriverId, setExpandedDriverId] = useState<string | null>(null)

  const submittedTripIds = useMemo(
    () => new Set(submissions.map((s) => s.tripId)),
    [submissions]
  )

  const driverRows = useMemo(() => {
    const map = new Map<
      string,
      {
        driverId: string
        driverName: string
        tripCount: number
        ratings: Submission[]
      }
    >()

    for (const trip of SEED_TRIPS) {
      const existing = map.get(trip.driverId)
      if (existing) {
        existing.tripCount += 1
      } else {
        map.set(trip.driverId, {
          driverId: trip.driverId,
          driverName: trip.driverName,
          tripCount: 1,
          ratings: [],
        })
      }
    }

    for (const sub of submissions) {
      const trip = SEED_TRIPS.find((t) => t.tripId === sub.tripId)
      if (trip) {
        map.get(trip.driverId)?.ratings.push(sub)
      }
    }

    return Array.from(map.values()).map((d) => {
      const count = d.ratings.length
      const avg =
        count > 0
          ? d.ratings.reduce((acc, r) => acc + r.rating, 0) / count
          : null
      return {
        ...d,
        ratingCount: count,
        avgRating: avg,
        isLow: avg !== null && avg < 3.5,
      }
    })
  }, [submissions])

  const filteredDrivers = useMemo(() => {
    if (filter === "LOW") return driverRows.filter((d) => d.isLow)
    return driverRows
  }, [driverRows, filter])

  const columns = useMemo<ColumnDef<(typeof driverRows)[number]>[]>(
    () => [
      {
        id: "expand",
        header: "",
        cell: ({ row }) =>
          expandedDriverId === row.original.driverId ? (
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          ),
      },
      {
        accessorKey: "driverName",
        header: "Driver",
        cell: ({ row }) => (
          <span className="font-medium">
            {row.original.driverName}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              ({row.original.driverId})
            </span>
          </span>
        ),
      },
      {
        accessorKey: "tripCount",
        header: () => <div className="text-right">Trips</div>,
        cell: ({ row }) => (
          <div className="text-right">{row.original.tripCount}</div>
        ),
      },
      {
        accessorKey: "ratingCount",
        header: () => <div className="text-right">Ratings</div>,
        cell: ({ row }) => (
          <div className="text-right">{row.original.ratingCount}</div>
        ),
      },
      {
        accessorKey: "avgRating",
        header: () => <div className="text-right">Avg ★</div>,
        cell: ({ row }) => {
          const { avgRating, isLow } = row.original
          return (
            <div className="text-right">
              {avgRating === null ? (
                <span className="text-muted-foreground">—</span>
              ) : (
                <span className="inline-flex items-center gap-2">
                  <span className="font-semibold">{avgRating.toFixed(2)}</span>
                  {isLow && (
                    <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                      Low
                    </span>
                  )}
                </span>
              )}
            </div>
          )
        },
      },
    ],
    [expandedDriverId]
  )

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm lg:col-span-5">
        <h2 className="text-lg font-semibold tracking-tight">
          Submit Feedback
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {selectedTrip
            ? `Driver: ${selectedTrip.driverName} (${selectedTrip.driverId})`
            : "Select a completed trip to rate your driver."}
        </p>

        <form
          onSubmit={handleSubmit(onValidSubmit)}
          className="mt-5 space-y-5"
          noValidate
        >
          <div className="space-y-1.5">
            <label htmlFor="trip-select" className="text-sm font-medium">
              Trip <span className="text-red-500">*</span>
            </label>
            <Controller
              name="tripId"
              control={control}
              render={({ field }) => (
                <select
                  id="trip-select"
                  {...field}
                  onChange={(e) => {
                    field.onChange(e.target.value)
                    clearErrors("tripId")
                  }}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <option value={constants.EMPTY_STRING}>
                    -- Select a trip --
                  </option>
                  {SEED_TRIPS.map((trip) => {
                    const rated = submittedTripIds.has(trip.tripId)
                    return (
                      <option
                        key={trip.tripId}
                        value={trip.tripId}
                        disabled={rated}
                      >
                        {trip.tripId} — {trip.driverName} ({trip.driverId})
                        {rated ? " [Already rated]" : constants.EMPTY_STRING}
                      </option>
                    )
                  })}
                </select>
              )}
            />
            {errors.tripId && (
              <p className="text-xs text-red-600">{errors.tripId.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">
              Overall rating <span className="text-red-500">*</span>
            </span>
            <Controller
              name="rating"
              control={control}
              render={({ field }) => (
                <div
                  className="flex items-center gap-1.5"
                  role="radiogroup"
                  aria-label="Driver rating"
                  onMouseLeave={() => setHoverRating(0)}
                >
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = value <= (hoverRating || field.value)
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={field.value === value}
                        aria-label={`${value} star${value > 1 ? "s" : constants.EMPTY_STRING}`}
                        onClick={() => field.onChange(value)}
                        onMouseEnter={() => setHoverRating(value)}
                        onKeyDown={(e) =>
                          handleStarKeyDown(e, value, field.onChange)
                        }
                        className="rounded p-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                      >
                        <Star
                          className={`h-7 w-7 transition-colors ${
                            active
                              ? "fill-amber-400 text-amber-400"
                              : "fill-transparent text-muted-foreground"
                          }`}
                        />
                      </button>
                    )
                  })}
                  {watch("rating") > 0 && (
                    <span className="ml-2 text-sm text-muted-foreground">
                      {watch("rating")}/5
                    </span>
                  )}
                </div>
              )}
            />
            {errors.rating && (
              <p className="text-xs text-red-600">{errors.rating.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">Was the driver on time?</span>
            <Controller
              name="onTime"
              control={control}
              render={({ field }) => (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => field.onChange(true)}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      field.value
                        ? "border-emerald-600 bg-emerald-600 text-white"
                        : "border-input bg-background text-foreground hover:bg-accent"
                    }`}
                  >
                    Yes
                  </button>
                  <button
                    type="button"
                    onClick={() => field.onChange(false)}
                    className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                      !field.value
                        ? "border-red-600 bg-red-600 text-white"
                        : "border-input bg-background text-foreground hover:bg-accent"
                    }`}
                  >
                    No
                  </button>
                </div>
              )}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="comment" className="text-sm font-medium">
                Comments (optional)
              </label>
              <span
                className={`text-xs font-medium ${
                  isCommentTooLong ? "text-red-600" : "text-muted-foreground"
                }`}
              >
                {comment.length}/{constants.MAX_COMMENT}
              </span>
            </div>
            <Controller
              name="comment"
              control={control}
              render={({ field }) => (
                <textarea
                  id="comment"
                  rows={3}
                  {...field}
                  value={field.value ?? constants.EMPTY_STRING}
                  placeholder="Smooth ride, AC could be better..."
                  className={`flex w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus-visible:ring-2 focus-visible:outline-none ${
                    isCommentTooLong
                      ? "border-red-500 focus-visible:ring-red-500"
                      : "border-input focus-visible:ring-ring"
                  }`}
                />
              )}
            />
            {errors.comment && (
              <p className="flex items-center gap-1 text-xs text-red-600">
                <AlertCircle className="h-3.5 w-3.5" />
                {errors.comment.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isValid || submittedTripIds.has(watch("tripId"))}
            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit Feedback
          </button>
        </form>

        <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Feedback Submission</AlertDialogTitle>
              <AlertDialogDescription>
                Once submitted, feedback for{" "}
                <span className="font-semibold text-foreground">
                  {pendingValues?.tripId}
                </span>{" "}
                cannot be edited or re-submitted.
              </AlertDialogDescription>
            </AlertDialogHeader>

            {pendingValues && (
              <div className="space-y-1 rounded-md border bg-muted/40 p-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Rating:</span>{" "}
                  <span className="font-medium">
                    {pendingValues.rating}/5 ★
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">On time:</span>{" "}
                  <span className="font-medium">
                    {pendingValues.onTime ? "Yes" : "No"}
                  </span>
                </div>
                {pendingValues.comment?.trim() && (
                  <div>
                    <span className="text-muted-foreground">Comment:</span>{" "}
                    <span className="font-medium">
                      “{pendingValues.comment.trim()}”
                    </span>
                  </div>
                )}
              </div>
            )}

            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setPendingValues(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction onClick={handleConfirmSubmit}>
                Confirm &amp; Submit
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>

      <section className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold tracking-tight">
              Transport Manager — Driver Aggregates
            </h2>
            <p className="text-sm text-muted-foreground">
              {submissions.length} total submission
              {submissions.length === 1 ? constants.EMPTY_STRING : "s"}
            </p>
          </div>

          <div className="flex rounded-md border p-0.5 text-xs font-medium">
            <button
              type="button"
              onClick={() => setFilter("ALL")}
              className={`rounded px-3 py-1.5 ${
                filter === "ALL"
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              All drivers
            </button>
            <button
              type="button"
              onClick={() => setFilter("LOW")}
              className={`rounded px-3 py-1.5 ${
                filter === "LOW"
                  ? "bg-red-600 text-white"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Below 3.5 only
            </button>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto rounded-md border">
          <DataTable
            columns={columns}
            data={filteredDrivers}
            emptyMessage="No drivers match this filter."
            onRowClick={(d) =>
              setExpandedDriverId((prev) =>
                prev === d.driverId ? null : d.driverId
              )
            }
            isRowExpanded={(d) => expandedDriverId === d.driverId}
            renderExpandedRow={(d) => (
              <div className="px-6 py-3">
                {d.ratings.length === 0 ? (
                  <p className="text-xs text-muted-foreground">
                    No ratings submitted for this driver yet.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {d.ratings.map((r: any) => (
                      <li
                        key={r.tripId}
                        className="rounded-md border bg-background p-3 text-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-semibold">
                            {r.tripId} — {r.rating} ★
                          </span>
                          <span className="text-muted-foreground">
                            On time: {r.onTime ? "Yes" : "No"} • {r.submittedAt}
                          </span>
                        </div>
                        {r.comment && (
                          <p className="mt-1 text-muted-foreground">
                            “{r.comment}”
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          />
        </div>
      </section>
    </div>
  )
}
