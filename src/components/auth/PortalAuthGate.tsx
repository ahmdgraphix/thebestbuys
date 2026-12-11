import { useState, type FormEvent, type ReactNode } from "react";
import { ArrowLeft, KeyRound, Lock, ShieldCheck, UserCheck } from "lucide-react";
import { toast } from "sonner";

import { AnimatedMascot } from "@/components/storefront/AnimatedMascot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-context";
import { brandLogo } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

type PortalAuthGateProps = {
  portalName: string;
  portalDescription: string;
  dark?: boolean;
  children: ReactNode;
};

export function PortalAuthGate({
  portalName,
  portalDescription,
  dark = false,
  children,
}: PortalAuthGateProps) {
  const { isOperatorAuthenticated, loginOperator } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (isOperatorAuthenticated) {
    return <>{children}</>;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = loginOperator(username, password);
    if (!res.ok) {
      setErrorMsg(res.error ?? "Invalid credentials");
      toast.error(res.error ?? "Invalid login credentials");
      return;
    }
    setErrorMsg(null);
    toast.success(`Signed in to ${portalName} as admin`);
  };

  return (
    <div
      className={cn(
        "flex min-h-screen flex-col items-center justify-center px-4 py-8",
        dark ? "bg-slate-950 text-slate-100" : "bg-[var(--ac-bg)] text-foreground",
      )}
    >
      <div
        className={cn(
          "w-full max-w-md rounded-3xl border p-6 shadow-xl sm:p-8",
          dark
            ? "border-slate-800 bg-slate-900"
            : "border-[var(--ac-line)] bg-card",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <img
            src={brandLogo}
            alt="Best Buys logo"
            className="h-10 w-auto object-contain [filter:drop-shadow(0_3px_6px_rgba(14,43,51,0.16))]"
          />
          <AnimatedMascot character="both" variant="sticker" mood="wave" size="sm" />
        </div>

        <div className="mt-5">
          <Badge
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold",
              dark
                ? "bg-cyan-500/20 text-cyan-300"
                : "bg-[var(--ac-soft)] text-[var(--ac-deep)]",
            )}
          >
            <Lock className="size-3" />
            Protected Portal Access
          </Badge>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold">
            {portalName}
          </h1>
          <p
            className={cn(
              "mt-1 text-xs leading-relaxed",
              dark ? "text-slate-400" : "text-muted-foreground",
            )}
          >
            {portalDescription}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-bold">Username</span>
            <div className="relative">
              <UserCheck
                className={cn(
                  "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2",
                  dark ? "text-slate-400" : "text-muted-foreground",
                )}
              />
              <Input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoComplete="username"
                placeholder="admin"
                aria-label="Portal username"
                className={cn(
                  "h-11 rounded-2xl pl-9 text-sm font-semibold",
                  dark && "border-slate-700 bg-slate-950 text-white",
                )}
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold">Password</span>
            <div className="relative">
              <KeyRound
                className={cn(
                  "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2",
                  dark ? "text-slate-400" : "text-muted-foreground",
                )}
              />
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="Enter password"
                aria-label="Portal password"
                className={cn(
                  "h-11 rounded-2xl pl-9 text-sm font-semibold",
                  dark && "border-slate-700 bg-slate-950 text-white",
                )}
              />
            </div>
          </label>

          {errorMsg && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-3 py-2 text-xs font-semibold text-rose-400">
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            className={cn(
              "h-11 w-full gap-2 rounded-2xl text-xs font-extrabold",
              dark
                ? "bg-cyan-500 text-slate-950 hover:bg-cyan-400"
                : "bg-[var(--ac)] text-[var(--ac-ink)]",
            )}
          >
            <ShieldCheck className="size-4" />
            Sign In to {portalName}
          </Button>
        </form>

        <div
          className={cn(
            "mt-5 flex items-center justify-between gap-2 border-t pt-4 text-xs",
            dark ? "border-slate-800 text-slate-400" : "border-border text-muted-foreground",
          )}
        >
          <span>Operator ID: admin</span>
          <a
            href="/"
            className={cn(
              "inline-flex items-center gap-1 font-bold hover:underline",
              dark ? "text-cyan-300" : "text-[var(--ac)]",
            )}
          >
            <ArrowLeft className="size-3.5" />
            Customer Storefront
          </a>
        </div>
      </div>
    </div>
  );
}
