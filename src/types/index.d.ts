type Trip = {
  tripId: string
  driverId: string
  driverName: string
}

type Submission = {
  tripId: string
  rating: number
  onTime: boolean
  comment?: string
  submittedAt: string
}

type Host = {
  id: string
  name: string
}

type VisitRecord = {
  id: string
  visitor: { name: string; contact: string }
  purpose: string
  hostEmployee: string
  state: VisitState
}

type DriverRow = {
  driverId: string
  driverName: string
  tripCount: number
  ratings: Submission[]
  ratingCount: number
  avgRating: number | null
  isLow: boolean
}

type SeatOwner = "OTHER" | "ME" | null

type Seat = {
  seatNo: number
  bookedBy: SeatOwner
}

type Severity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
type Status = "OPEN" | "ESCALATED" | "AUTO_CLOSED" | "RESOLVED"
type Source = "tracking-svc" | "billing-svc" | "auth-svc"

type HistoryEntry = {
  state: Status
  ts: string
  note?: string
}

type AlertItem = {
  id: string
  source: Source
  severity: Severity
  status: Status
  createdAt: string
  history: HistoryEntry[]
}

type VisitState =
  "PENDING" | "APPROVED" | "DENIED" | "CHECKED_IN" | "CHECKED_OUT"
