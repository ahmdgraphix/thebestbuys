import { Link } from "@tanstack/react-router";
import { Anchor, Command, Factory, LayoutGrid, Lock, ShoppingBag, Truck } from "lucide-react";

import { useOptionalAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";

export type ActivePortalId = "portals" | "store" | "fisherman" | "harbor" | "logistics" | "admin";

const PORTAL_LINKS: {
  id: ActivePortalId;
  to: "/portals" | "/" | "/fisherman" | "/harbor" | "/logistics" | "/admin";
  label: string;
  deviceTag: string;
  icon: typeof Anchor;
}[] = [
  { id: "portals", to: "/portals", label: "All Portals", deviceTag: "Directory", icon: LayoutGrid },
  { id: "fisherman", to: "/fisherman", label: "Fisherman App", deviceTag: "Mobile Offline", icon: Anchor },
  { id: "harbor", to: "/harbor", label: "Harbor Hub", deviceTag: "Rugged Tablet", icon: Factory },
  { id: "logistics", to: "/logistics", label: "Logistics & Fleet", deviceTag: "Mobile Fleet", icon: Truck },
  { id: "admin", to: "/admin", label: "Ops Command", deviceTag: "Web Dashboard", icon: Command },
  { id: "store", to: "/", label: "Storefront", deviceTag: "Customer D2C", icon: ShoppingBag },
];

export function PortalSwitcherBar({
  current,
  dark = false,
}: {
  current: ActivePortalId;
  dark?: boolean;
}) {
  const auth = useOptionalAuth();

  return (
    <nav
      aria-label="Best Buys Connected Portals"
      className={cn(
        "border-b px-3 py-1.5 text-xs transition-colors",
        dark
          ? "border-slate-800 bg-slate-950/95 text-slate-300"
          : "border-[var(--ac-line)] bg-[var(--ac-bg)]/90 text-foreground",
      )}
    >
      <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto">
        <span
          className={cn(
            "mr-1 shrink-0 text-[10px] font-extrabold uppercase tracking-wider",
            dark ? "text-slate-500" : "text-muted-foreground",
          )}
        >
          Cold-Chain Network:
        </span>
        {PORTAL_LINKS.map((item) => {
          const Icon = item.icon;
          const isCurrent = item.id === current;
          return (
            <Link
              key={item.id}
              to={item.to}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-all",
                isCurrent
                  ? dark
                    ? "border-cyan-400/50 bg-cyan-500/20 text-cyan-200 shadow-2xs"
                    : "border-transparent bg-[var(--ac)] text-[var(--ac-ink)] shadow-2xs"
                  : dark
                    ? "border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-100"
                    : "border-[var(--ac-line)] bg-card text-muted-foreground hover:border-[var(--ac)] hover:text-foreground",
              )}
            >
              <Icon className="size-3.5 shrink-0" />
              <span>{item.label}</span>
              <span
                className={cn(
                  "hidden rounded-full px-1.5 py-0.2 text-[9px] font-semibold sm:inline",
                  isCurrent
                    ? "bg-white/20"
                    : dark
                      ? "bg-slate-800 text-slate-400"
                      : "bg-muted text-muted-foreground",
                )}
              >
                {item.deviceTag}
              </span>
            </Link>
          );
        })}

        {auth?.isOperatorAuthenticated && (
          <button
            type="button"
            onClick={() => auth.logoutOperator()}
            className={cn(
              "ml-auto inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition-colors",
              dark
                ? "border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"
                : "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100",
            )}
          >
            <Lock className="size-3" />
            <span>Lock</span>
          </button>
        )}
      </div>
    </nav>
  );
}
