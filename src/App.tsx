import { useState } from "react"
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { AppSidebar, type AssignmentId } from "@/components/app-sidebar"
import { Separator } from "@/components/ui/separator"
import { TripFeedback } from "./components/trip-feedback"
import { BusSeatGrid } from "./components/bus-seat-grid"
import { AlertConsole } from "./components/alert-console"
import { VisitorWizard } from "./components/visitor-wizard"
import { Toaster } from "@/components/ui/sonner"

const TITLES: Record<AssignmentId, string> = {
  A: "A — Trip Feedback UI",
  B: "B — Interactive Bus Seat Grid",
  C: "C — Alert Console",
  D: "D — Visitor Registration Wizard",
}

export default function App() {
  const [active, setActive] = useState<AssignmentId>("A")

  return (
    <SidebarProvider>
      <AppSidebar active={active} onSelect={setActive} />
      <SidebarInset>
        <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="-ml-1" />
          <Separator orientation="vertical" className="mr-2 h-4" />
          <h1 className="text-sm font-medium">{TITLES[active]}</h1>
        </header>

        <main className="flex-1 p-4 md:p-6">
          <div className={active === "A" ? "block" : "hidden"}>
            <TripFeedback />
          </div>
          <div className={active === "B" ? "block" : "hidden"}>
            {<BusSeatGrid />}
          </div>
          <div className={active === "C" ? "block" : "hidden"}>
            {<AlertConsole />}
          </div>
          <div className={active === "D" ? "block" : "hidden"}>
            {<VisitorWizard />}
          </div>
        </main>
      </SidebarInset>
      <Toaster position="top-right" richColors />
    </SidebarProvider>
  )
}
