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
  activeBg: string;
  iconColor: string;
  badgeActive: string;
}[] = [
  {
    id: "A",
    title: "Trip Feedback",
    subtitle: "Form & Driver Dashboard",
    icon: Star,
    activeBg: "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/50",
    iconColor: "text-amber-400",
    badgeActive: "bg-amber-500 text-slate-950",
  },
  {
    id: "B",
    title: "Bus Seat Grid",
    subtitle: "Interactive 5×8 Booking",
    icon: Bus,
    activeBg: "bg-sky-500/20 text-sky-200 ring-1 ring-sky-400/50",
    iconColor: "text-sky-400",
    badgeActive: "bg-sky-500 text-slate-950",
  },
  {
    id: "C",
    title: "Alert Console",
    subtitle: "Filterable Table & Resolve",
    icon: AlertTriangle,
    activeBg: "bg-rose-500/20 text-rose-200 ring-1 ring-rose-400/50",
    iconColor: "text-rose-400",
    badgeActive: "bg-rose-500 text-white",
  },
  {
    id: "D",
    title: "Visitor Wizard",
    subtitle: "3-Step & State Machine",
    icon: ClipboardCheck,
    activeBg: "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/50",
    iconColor: "text-emerald-400",
    badgeActive: "bg-emerald-500 text-slate-950",
  },
];

interface AppSidebarProps {
  active: AssignmentId;
  onSelect: (id: AssignmentId) => void;
}

export function AppSidebar({ active, onSelect }: AppSidebarProps) {
  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-indigo-500/20 [&_[data-sidebar=sidebar]]:bg-gradient-to-b [&_[data-sidebar=sidebar]]:from-indigo-950 [&_[data-sidebar=sidebar]]:via-slate-900 [&_[data-sidebar=sidebar]]:to-slate-950 [&_[data-sidebar=sidebar]]:text-slate-100"
    >
      <SidebarHeader className="border-b border-white/10 px-4 py-3">
        <div className="flex flex-col group-data-[collapsible=icon]:hidden">
          <span className="bg-gradient-to-r from-indigo-300 via-sky-300 to-emerald-300 bg-clip-text text-sm font-bold tracking-tight text-transparent">
            FE-SDE1 Workspace
          </span>
          <span className="text-xs text-indigo-200/70">4 Case Studies</span>
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        <SidebarGroup>
          <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300/70">
            Assignments
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {ASSIGNMENTS.map((item) => {
                const Icon = item?.icon;
                const isSelected = active === item?.id;

                return (
                  <SidebarMenuItem key={item.id } className="flex items-center justify-center  " >
                    <SidebarMenuButton
                      isActive={isSelected}
                      tooltip={`${item.id}: ${item.title}`}
                      onClick={() => onSelect(item.id)}
                      className={`h-auto rounded-lg px-2.5 py-2 transition-all duration-200 ${
                        isSelected
                          ? `${item.activeBg} font-semibold shadow-sm hover:bg-opacity-30`
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? item.iconColor : "text-slate-400"
                        }`}
                      />
                      <div className="flex flex-col text-left leading-tight group-data-[collapsible=icon]:hidden">
                        <span className="text-sm">{item.title}</span>
                        <span
                          className={`text-[11px] font-normal ${
                            isSelected ? "opacity-85" : "text-slate-400"
                          }`}
                        >
                          {item.subtitle}
                        </span>
                      </div>
                    </SidebarMenuButton>
                    {/* <SidebarMenuBadge
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold transition-colors ${
                        isSelected
                          ? item.badgeActive
                          : "bg-white/10 text-slate-300"
                      }`}
                    >
                      {item.id}
                    </SidebarMenuBadge> */}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-white/10 px-4 py-3">
        <span className="text-xs text-indigo-200/60 group-data-[collapsible=icon]:hidden">
          Client-side state • No backend
        </span>
      </SidebarFooter>
    </Sidebar>
  );
}