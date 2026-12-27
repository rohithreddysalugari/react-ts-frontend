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
