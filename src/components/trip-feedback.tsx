import { useMemo, useState } from "react";
import { AlertCircle, ChevronDown, ChevronRight, Star } from "lucide-react";
import constants from "@/shared/constants";

const SEED_TRIPS: Trip[] = [
      { tripId: "TRIP-2041", driverId: "DRV-88", driverName: "Ramesh K" },
      { tripId: "TRIP-2042", driverId: "DRV-88", driverName: "Ramesh K" },
      { tripId: "TRIP-2043", driverId: "DRV-12", driverName: "Suresh P" },
    ]

export const TripFeedback = () => {
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  const [selectedTripId, setSelectedTripId] = useState<string>(constants.EMPTY_STRING);
  const [rating, setRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [onTime, setOnTime] = useState<boolean>(true);
  const [comment, setComment] = useState<string>(constants.EMPTY_STRING);
  const [formError, setFormError] = useState<string>(constants.EMPTY_STRING);
  const [successMsg, setSuccessMsg] = useState<string>(constants.EMPTY_STRING);

  const [filter, setFilter] = useState<"ALL" | "LOW">("ALL");
  const [expandedDriverId, setExpandedDriverId] = useState<string | null>(null);

  const submittedTripIds = useMemo(
    () => new Set(submissions.map((s) => s.tripId)),
    [submissions]
  );

  const isCommentTooLong = comment.length > constants.MAX_COMMENT;
  const canSubmit =
    Boolean(selectedTripId) &&
    rating >= 1 &&
    rating <= 5 &&
    !isCommentTooLong &&
    !submittedTripIds.has(selectedTripId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(constants.EMPTY_STRING);
    setSuccessMsg(constants.EMPTY_STRING);

    if (!selectedTripId) {
      setFormError("Please select a trip.");
      return;
    }
    if (submittedTripIds.has(selectedTripId)) {
      setFormError(`Duplicate submission for ${selectedTripId} is blocked.`);
      return;
    }
    if (rating < 1 || rating > 5) {
      setFormError("Please select a rating between 1 and 5 stars.");
      return;
    }
    if (isCommentTooLong) {
      setFormError(`Comment cannot exceed ${constants.MAX_COMMENT} characters.`);
      return;
    }

    const newSubmission: Submission = {
      tripId: selectedTripId,
      rating,
      onTime,
      comment: comment.trim() || undefined,
      submittedAt: new Date().toLocaleTimeString(),
    };

    setSubmissions((prev) => [newSubmission, ...prev]);
    setSuccessMsg(`Feedback submitted for ${selectedTripId}.`);

    setSelectedTripId(constants.EMPTY_STRING);
    setRating(0);
    setHoverRating(0);
    setOnTime(true);
    setComment(constants.EMPTY_STRING);
  };

  const driverRows = useMemo(() => {
    const map = new Map<
      string,
      {
        driverId: string;
        driverName: string;
        tripCount: number;
        ratings: Submission[];
      }
    >();

    for (const trip of SEED_TRIPS) {
      const existing = map.get(trip.driverId);
      if (existing) {
        existing.tripCount += 1;
      } else {
        map.set(trip.driverId, {
          driverId: trip.driverId,
          driverName: trip.driverName,
          tripCount: 1,
          ratings: [],
        });
      }
    }

    for (const sub of submissions) {
      const trip = SEED_TRIPS.find((t) => t.tripId === sub.tripId);
      if (trip) {
        map.get(trip.driverId)?.ratings.push(sub);
      }
    }

    return Array.from(map.values()).map((d) => {
      const count = d.ratings.length;
      const avg =
        count > 0
          ? d.ratings.reduce((acc, r) => acc + r.rating, 0) / count
          : null;
      return {
        ...d,
        ratingCount: count,
        avgRating: avg,
        isLow: avg !== null && avg < 3.5,
      };
    });
  }, [submissions]);

  const filteredDrivers = useMemo(() => {
    if (filter === "LOW") return driverRows.filter((d) => d.isLow);
    return driverRows;
  }, [driverRows, filter]);

  const handleStarKeyDown = (e: React.KeyboardEvent, value: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setRating(value);
    }
  };

  const selectedTrip = SEED_TRIPS.find((t) => t.tripId === selectedTripId);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <section className="rounded-lg border bg-card p-6 text-card-foreground shadow-sm lg:col-span-5">
        <h2 className="text-lg font-semibold tracking-tight">Submit Feedback</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {selectedTrip
            ? `Driver: ${selectedTrip.driverName} (${selectedTrip.driverId})`
            : "Select a completed trip to rate your driver."}
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="trip-select" className="text-sm font-medium">
              Trip <span className="text-red-500">*</span>
            </label>
            <select
              id="trip-select"
              value={selectedTripId}
              onChange={(e) => {
                setSelectedTripId(e.target.value);
                setFormError(constants.EMPTY_STRING);
                setSuccessMsg(constants.EMPTY_STRING);
              }}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value={constants.EMPTY_STRING}>-- Select a trip --</option>
              {SEED_TRIPS.map((trip) => {
                const rated = submittedTripIds.has(trip.tripId);
                return (
                  <option key={trip.tripId} value={trip.tripId} disabled={rated}>
                    {trip.tripId} — {trip.driverName} ({trip.driverId})
                    {rated ? " [Already rated]" : constants.EMPTY_STRING}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">
              Overall rating <span className="text-red-500">*</span>
            </span>
            <div
              className="flex items-center gap-1.5"
              role="radiogroup"
              aria-label="Driver rating"
              onMouseLeave={() => setHoverRating(0)}
            >
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= (hoverRating || rating);
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value > 1 ? "s" : constants.EMPTY_STRING}`}
                    onClick={() => setRating(value)}
                    onMouseEnter={() => setHoverRating(value)}
                    onKeyDown={(e) => handleStarKeyDown(e, value)}
                    className="rounded p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Star
                      className={`h-7 w-7 transition-colors ${
                        active
                          ? "fill-amber-400 text-amber-400"
                          : "fill-transparent text-muted-foreground"
                      }`}
                    />
                  </button>
                );
              })}
              {rating > 0 && (
                <span className="ml-2 text-sm text-muted-foreground">
                  {rating}/5
                </span>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-sm font-medium">Was the driver on time?</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setOnTime(true)}
                className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                  onTime
                    ? "border-emerald-600 bg-emerald-600 text-white"
                    : "border-input bg-background text-foreground hover:bg-accent"
                }`}
              >
                Yes
              </button>
              <button
                type="button"
                onClick={() => setOnTime(false)}
                className={`rounded-md border px-4 py-2 text-sm font-medium transition-colors ${
                  !onTime
                    ? "border-red-600 bg-red-600 text-white"
                    : "border-input bg-background text-foreground hover:bg-accent"
                }`}
              >
                No
              </button>
            </div>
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
            <textarea
              id="comment"
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Smooth ride, AC could be better..."
              className={`flex w-full rounded-md border bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 ${
                isCommentTooLong
                  ? "border-red-500 focus-visible:ring-red-500"
                  : "border-input focus-visible:ring-ring"
              }`}
            />
            {isCommentTooLong && (
              <p className="text-xs text-red-600">
                Comment exceeds the 200-character limit.
              </p>
            )}
          </div>

          {formError && (
            <div className="flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              {successMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={!canSubmit}
            className="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit Feedback
          </button>
        </form>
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
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="w-8 px-3 py-2.5" />
                <th className="px-4 py-2.5">Driver</th>
                <th className="px-4 py-2.5 text-right">Trips</th>
                <th className="px-4 py-2.5 text-right">Ratings</th>
                <th className="px-4 py-2.5 text-right">Avg ★</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filteredDrivers.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-4 py-8 text-center text-muted-foreground"
                  >
                    No drivers match this filter.
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((d) => {
                  const isExpanded = expandedDriverId === d.driverId;
                  return (
                    <>
                      <tr
                        key={d.driverId}
                        onClick={() =>
                          setExpandedDriverId(isExpanded ? null : d.driverId)
                        }
                        className="cursor-pointer transition-colors hover:bg-muted/40"
                      >
                        <td className="px-3 py-3 text-muted-foreground">
                          {isExpanded ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {d.driverName}{" "}
                          <span className="text-xs font-normal text-muted-foreground">
                            ({d.driverId})
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">{d.tripCount}</td>
                        <td className="px-4 py-3 text-right">{d.ratingCount}</td>
                        <td className="px-4 py-3 text-right">
                          {d.avgRating === null ? (
                            <span className="text-muted-foreground">—</span>
                          ) : (
                            <span className="inline-flex items-center gap-2">
                              <span className="font-semibold">
                                {d.avgRating.toFixed(2)}
                              </span>
                              {d.isLow && (
                                <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">
                                  Low
                                </span>
                              )}
                            </span>
                          )}
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr key={`${d.driverId}-details`} className="bg-muted/20">
                          <td colSpan={5} className="px-6 py-3">
                            {d.ratings.length === 0 ? (
                              <p className="text-xs text-muted-foreground">
                                No ratings submitted for this driver yet.
                              </p>
                            ) : (
                              <ul className="space-y-2">
                                {d.ratings.map((r) => (
                                  <li
                                    key={r.tripId}
                                    className="rounded-md border bg-background p-3 text-xs"
                                  >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                      <span className="font-semibold">
                                        {r.tripId} — {r.rating} ★
                                      </span>
                                      <span className="text-muted-foreground">
                                        On time: {r.onTime ? "Yes" : "No"} •{" "}
                                        {r.submittedAt}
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
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}