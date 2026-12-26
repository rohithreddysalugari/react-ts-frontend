type Trip = {
  tripId: string;
  driverId: string;
  driverName: string;
}

type Submission = {
  tripId: string;
  rating: number;
  onTime: boolean;
  comment?: string;
  submittedAt: string;
}