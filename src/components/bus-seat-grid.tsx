import { useMemo, useRef, useState, useEffect } from "react"
import { AlertTriangle, Check, Lock, X } from "lucide-react"
import constants from "@/shared/constants"

const createInitialSeats = (): Seat[] =>
  Array.from({ length: constants.TOTAL_SEATS }, (_, i) => ({
    seatNo: i + 1,
    bookedBy: constants.INITIAL_OTHER_SEATS.includes(i + 1) ? "OTHER" : null,
  }))

const SEAT_CONFIG: Record<
  "FREE" | "OTHER" | "ME",
  {
    label: string
    className: string
    cue: string
  }
> = {
  FREE: {
    label: "Available",
    className:
      "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100",
    cue: "Open border",
  },
  OTHER: {
    label: "Booked by others",
    className:
      "cursor-not-allowed border-slate-300 bg-slate-200 text-slate-500 line-through",
    cue: "Locked",
  },
  ME: {
    label: "Booked by me",
    className:
      "border-blue-600 bg-blue-600 text-white hover:bg-blue-700 ring-2 ring-blue-200",
    cue: "Checkmark",
  },
}

export const BusSeatGrid = () => {
  const [seats, setSeats] = useState<Seat[]>(createInitialSeats)
  const [fullBusBanner, setFullBusBanner] = useState(false)
  const [hint, setHint] = useState("")

  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastClickRef = useRef<{ seatNo: number; ts: number } | null>(null)

  const bookedCount = useMemo(
    () => seats.filter((seat) => seat.bookedBy !== null).length,
    [seats]
  )

  const mySeats = useMemo(
    () =>
      seats.filter((seat) => seat.bookedBy === "ME").map((seat) => seat.seatNo),
    [seats]
  )

  const occupancyPct = (bookedCount / constants.TOTAL_SEATS) * 100

  const zone = useMemo(() => {
    if (occupancyPct <= 60) {
      return {
        label: "GREEN ZONE (≤60%)",
        className: "border-emerald-300 bg-emerald-100 text-emerald-800",
      }
    }
    if (occupancyPct <= 90) {
      return {
        label: "YELLOW ZONE (>60–90%)",
        className: "border-amber-300 bg-amber-100 text-amber-800",
      }
    }
    return {
      label: "RED ZONE (>90%)",
      className: "border-red-300 bg-red-100 text-red-800",
    }
  }, [occupancyPct])

  useEffect(() => {
    return () => {
      if (hintTimerRef.current !== null) {
        clearTimeout(hintTimerRef.current)
      }
    }
  }, [])

  const showHint = (message: string) => {
    if (hintTimerRef.current !== null) {
      clearTimeout(hintTimerRef.current)
    }

    setHint(message)

    hintTimerRef.current = setTimeout(() => {
      setHint("")
      hintTimerRef.current = null
    }, constants.HINT_DURATION)
  }

  const clearHint = () => {
    if (hintTimerRef.current !== null) {
      clearTimeout(hintTimerRef.current)
      hintTimerRef.current = null
    }

    setHint("")
  }

  const handleSeatClick = (seatNo: number) => {
    const now = Date.now()
    if (
      lastClickRef.current &&
      lastClickRef.current.seatNo === seatNo &&
      now - lastClickRef.current.ts < 300
    ) {
      return
    }
    lastClickRef.current = { seatNo, ts: now }

    clearHint()

    const selectedSeat = seats.find((seat) => seat.seatNo === seatNo)
    if (!selectedSeat) return

    if (selectedSeat.bookedBy === "OTHER") {
      showHint(`Seat #${String(seatNo).padStart(2, "0")} is unavailable.`)
      return
    }

    if (selectedSeat.bookedBy === "ME") {
      setFullBusBanner(false)
      setSeats((prev) =>
        prev.map((seat) =>
          seat.seatNo === seatNo ? { ...seat, bookedBy: null } : seat
        )
      )
      return
    }

    const nextOccupancy = (bookedCount + 1) / constants.TOTAL_SEATS
    if (nextOccupancy > constants.FULL_BUS_THRESHOLD) {
      setFullBusBanner(true)
      return
    }

    setSeats((prev) =>
      prev.map((seat) =>
        seat.seatNo === seatNo ? { ...seat, bookedBy: "ME" } : seat
      )
    )
  }

  const cancelMySeat = (seatNo: number) => {
    setSeats((prev) =>
      prev.map((seat) =>
        seat.seatNo === seatNo && seat.bookedBy === "ME"
          ? { ...seat, bookedBy: null }
          : seat
      )
    )

    setFullBusBanner(false)
  }

  const clearAllMySeats = () => {
    setSeats((prev) =>
      prev.map((seat) =>
        seat.bookedBy === "ME" ? { ...seat, bookedBy: null } : seat
      )
    )

    setFullBusBanner(false)
  }

  return (
    <div className="space-y-4">
      {fullBusBanner && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>
              This bus is full. Please book a seat on an alternative bus.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setFullBusBanner(false)}
            aria-label="Dismiss banner"
            className="rounded p-1 hover:bg-red-100 focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Bus: Volvo-9 (BLR → Whitefield)
              </h2>
              <p className="text-sm text-muted-foreground">
                {bookedCount}/{constants.TOTAL_SEATS} booked (
                {occupancyPct.toFixed(1)}%)
              </p>
            </div>
            <span
              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${zone.className}`}
            >
              {zone.label}
            </span>
          </div>

          <div
            role="group"
            aria-label="Bus seat selection"
            className="mt-6 grid grid-cols-4 gap-2.5 sm:grid-cols-8"
          >
            {seats.map((seat) => {
              const stateKey =
                seat.bookedBy === "OTHER"
                  ? "OTHER"
                  : seat.bookedBy === "ME"
                    ? "ME"
                    : "FREE"
              const config = SEAT_CONFIG[stateKey]

              return (
                <button
                  key={seat.seatNo}
                  type="button"
                  aria-label={`Seat ${seat.seatNo} — ${config.label}`}
                  aria-disabled={seat.bookedBy === "OTHER"}
                  aria-pressed={seat.bookedBy === "ME"}
                  onClick={() => handleSeatClick(seat.seatNo)}
                  className={`flex h-12 min-w-0 flex-col items-center justify-center rounded-md border text-xs font-semibold transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${config.className}`}
                >
                  <span>{String(seat.seatNo).padStart(2, "0")}</span>
                  {stateKey === "ME" && <Check className="h-3 w-3" />}
                  {stateKey === "OTHER" && <Lock className="h-3 w-3" />}
                </button>
              )
            })}
          </div>

          {hint && (
            <p
              className="mt-3 text-xs font-medium text-amber-700"
              role="status"
              aria-live="polite"
            >
              {hint}
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-4 border-t pt-4 text-xs text-muted-foreground">
            {(["FREE", "OTHER", "ME"] as const).map((key) => (
              <div key={key} className="flex items-center gap-2">
                <span
                  className={`inline-flex h-5 w-5 items-center justify-center rounded border ${SEAT_CONFIG[key].className}`}
                >
                  {key === "ME" && <Check className="h-3 w-3" />}
                  {key === "OTHER" && <Lock className="h-3 w-3" />}
                </span>
                <span>{SEAT_CONFIG[key].label}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="flex max-h-[500px] flex-col rounded-lg border bg-card p-6 text-card-foreground shadow-sm lg:col-span-4">
          <div className="flex shrink-0 items-center justify-between">
            <h3 className="text-base font-semibold">
              My Seats ({mySeats.length})
            </h3>
            {mySeats.length > 0 && (
              <button
                type="button"
                onClick={clearAllMySeats}
                className="text-xs font-medium text-red-600 hover:underline"
              >
                Clear All
              </button>
            )}
          </div>

          {mySeats.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Click any available seat on the grid to reserve it.
            </p>
          ) : (
            <ul className="mt-4 min-h-0 flex-1 space-y-2 overflow-y-auto pr-1">
              {mySeats.map((seatNo) => (
                <li
                  key={seatNo}
                  className="flex items-center justify-between rounded-md border px-3 py-2 text-sm"
                >
                  <span className="font-medium">
                    Seat #{String(seatNo).padStart(2, "0")}
                  </span>
                  <button
                    type="button"
                    onClick={() => cancelMySeat(seatNo)}
                    aria-label={`Cancel seat ${seatNo}`}
                    className="rounded px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    Cancel
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
