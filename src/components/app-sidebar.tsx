import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { AlertTriangle, Bus, ClipboardCheck, Star } from "lucide-react";

export type AssignmentId = "A" | "B" | "C" | "D";

const ASSIGNMENTS: {
  id: AssignmentId;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "A", title: "Trip Feedback", subtitle: "Form & Driver Dashboard", icon: Star },
  { id: "B", title: "Bus Seat Grid", subtitle: "Interactive 5×8 Booking", icon: Bus },
  { id: "C", title: "Alert Console", subtitle: "Filterable Table & Resolve", icon: AlertTriangle },
  { id: "D", title: "Visitor Wizard", subtitle: "3-Step & State Machine", icon: ClipboardCheck },
];

interface AppSidebarProps {
  active: AssignmentId;
  onSelect: (id: AssignmentId) => void;
}

export function AppSidebar({ active, onSelect }: AppSidebarProps) {
  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b px-4 py-3">
        <div className="flex flex-col">
          <span className="text-sm font-semibold tracking-tight">FE-SDE1 Workspace</span>
          <span className="text-xs text-muted-foreground">4 Case Studies</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Assignments</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {ASSIGNMENTS.map((item) => {
                const Icon = item.icon;
                return (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton
                      isActive={active === item.id}
                      tooltip={`${item.id}: ${item.title}`}
                      onClick={() => onSelect(item.id)}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                    <SidebarMenuBadge>{item.id}</SidebarMenuBadge>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t px-4 py-3">
        <span className="text-xs text-muted-foreground">Client-side state • No backend</span>
      </SidebarFooter>
    </Sidebar>
  );
}