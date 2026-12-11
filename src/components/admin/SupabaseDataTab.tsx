import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Copy,
  Database,
  ExternalLink,
  KeyRound,
  RefreshCw,
  Search,
  ShieldAlert,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOptionalAuth } from "@/lib/auth-context";
import { useStorefront } from "@/lib/cart-context";
import { useOps } from "@/lib/ops-context";
import { storeOffers as baseStoreOffers } from "@/lib/storefront-data";
import {
  SUPABASE_SETUP_SQL,
  SUPABASE_TABLES_META,
  TARGET_SUPABASE_API_URL,
  TARGET_SUPABASE_DASHBOARD_URL,
  TARGET_SUPABASE_PROJECT_REF,
  type SupabaseTableId,
} from "@/lib/supabase-schema";
import {
  checkSupabaseHealth,
  clearCustomSupabaseKey,
  fetchTableRows,
  getRuntimeSupabaseConfig,
  saveCustomSupabaseKey,
  syncAllOpsToSupabase,
  syncAllStorefrontToSupabase,
  type SyncDiagnostics,
} from "@/lib/supabase-sync";
import { cn } from "@/lib/utils";

export function SupabaseDataTab() {
  const auth = useOptionalAuth();
  const {
    allAdminProducts,
    orders,
    adminState,
    requests,
  } = useStorefront();
  const { opsState } = useOps();

  const [diag, setDiag] = useState<SyncDiagnostics | null>(null);
  const [checking, setChecking] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [customUrl, setCustomUrl] = useState(TARGET_SUPABASE_API_URL);
  const [customKey, setCustomKey] = useState("");
  const [activeTable, setActiveTable] = useState<SupabaseTableId>("bb_orders");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [rowsError, setRowsError] = useState<string | null>(null);
  const [loadingRows, setLoadingRows] = useState(false);
  const [rowSearch, setRowSearch] = useState("");
  const [showSql, setShowSql] = useState(false);

  const runHealthCheck = useCallback(async () => {
    setChecking(true);
    const res = await checkSupabaseHealth();
    setDiag(res);
    setChecking(false);
  }, []);

  const loadSelectedTable = useCallback(async (tableId: SupabaseTableId) => {
    setLoadingRows(true);
    const res = await fetchTableRows(tableId, 100);
    setRows(res.rows);
    setRowsError(res.error);
    setLoadingRows(false);
  }, []);

  useEffect(() => {
    const cfg = getRuntimeSupabaseConfig();
    setCustomUrl(cfg.source === "custom" ? cfg.url : TARGET_SUPABASE_API_URL);
    if (cfg.source === "custom") setCustomKey(cfg.key);
    void runHealthCheck();
    void loadSelectedTable(activeTable);
  }, [activeTable, loadSelectedTable, runHealthCheck]);

  const handleSaveKey = () => {
    if (!customKey.trim()) {
      toast.error("Paste your Supabase Anon / Publishable key first");
      return;
    }
    saveCustomSupabaseKey(customKey, customUrl || TARGET_SUPABASE_API_URL);
    toast.success(`Saved runtime key for ${TARGET_SUPABASE_PROJECT_REF}`);
    void runHealthCheck();
    void loadSelectedTable(activeTable);
  };

  const handlePushAll = async () => {
    setSyncing(true);
    const [storeRes, opsRes] = await Promise.all([
      syncAllStorefrontToSupabase({
        products: allAdminProducts,
        orders,
        offers: [...adminState.customOffers, ...baseStoreOffers],
        disabledOfferIds: adminState.disabledOfferIds,
        requests,
        settings: adminState.settings,
        userEmail: auth?.customerUser?.email ?? "guest@thebestbuys.org",
      }),
      syncAllOpsToSupabase(opsState),
    ]);
    setSyncing(false);

    if (storeRes.error || opsRes.error) {
      toast.error(storeRes.error || opsRes.error || "Sync incomplete — check SQL tables & key");
    } else {
      toast.success(
        `Synced ${storeRes.synced + opsRes.synced} live records to Supabase!`,
      );
      void loadSelectedTable(activeTable);
    }
    void runHealthCheck();
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(SUPABASE_SETUP_SQL);
      toast.success("Copied full SQL schema for sgzemltbnermlbuqsapr");
    } catch {
      setShowSql(true);
      toast.info("Select and copy the SQL script shown below");
    }
  };

  const filteredRows = rows.filter((r) => {
    if (!rowSearch.trim()) return true;
    return JSON.stringify(r).toLowerCase().includes(rowSearch.trim().toLowerCase());
  });

  const activeMeta = SUPABASE_TABLES_META.find((t) => t.id === activeTable);

  return (
    <div className="space-y-6">
      {/* Connection Status Card */}
      <section className="rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="rounded-full bg-[var(--ac)] px-3 py-0.5 text-[10px] font-bold text-[var(--ac-ink)]">
                Target Project: {TARGET_SUPABASE_PROJECT_REF}
              </Badge>
              {diag && (
                <Badge
                  className={cn(
                    "text-[10px] font-extrabold uppercase",
                    diag.status === "connected"
                      ? "bg-emerald-100 text-emerald-800"
                      : diag.status === "schema-missing"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-800",
                  )}
                >
                  {diag.status}
                </Badge>
              )}
            </div>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">
              Supabase Database &amp; Google Auth Explorer
            </h2>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
              {diag?.message ?? "Checking Supabase project health..."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void runHealthCheck()}
              disabled={checking}
              className="gap-1.5 rounded-full text-xs font-bold"
            >
              <RefreshCw className={cn("size-3.5", checking && "animate-spin")} />
              Test Connection
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void handlePushAll()}
              disabled={syncing}
              className="gap-1.5 rounded-full bg-[var(--ac)] px-4 text-xs font-bold text-[var(--ac-ink)]"
            >
              <UploadCloud className="size-3.5" />
              {syncing ? "Syncing..." : "Push All Data to Supabase"}
            </Button>
            <a
              href={TARGET_SUPABASE_DASHBOARD_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ac-line)] bg-background px-3 py-1.5 text-xs font-bold hover:border-[var(--ac)]"
            >
              <span>Dashboard</span>
              <ExternalLink className="size-3" />
            </a>
          </div>
        </div>

        {/* Runtime Project Key Configuration */}
        <div className="mt-5 grid gap-3 rounded-2xl border border-[var(--ac-line)] bg-[var(--ac-bg)]/50 p-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Supabase API URL
              </span>
              <Input
                value={customUrl}
                onChange={(e) => setCustomUrl(e.target.value)}
                placeholder={TARGET_SUPABASE_API_URL}
                className="h-9 bg-card font-mono text-xs"
              />
            </label>
          </div>
          <div className="lg:col-span-5">
            <label className="block space-y-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Publishable / Anon Key ({TARGET_SUPABASE_PROJECT_REF})
              </span>
              <Input
                type="password"
                value={customKey}
                onChange={(e) => setCustomKey(e.target.value)}
                placeholder="Paste sb_publishable_... or anon JWT key"
                className="h-9 bg-card font-mono text-xs"
              />
            </label>
          </div>
          <div className="flex flex-wrap items-end gap-2 lg:col-span-3">
            <Button
              type="button"
              size="sm"
              onClick={handleSaveKey}
              className="h-9 flex-1 gap-1.5 rounded-xl bg-[var(--ac)] text-xs font-bold text-[var(--ac-ink)]"
            >
              <KeyRound className="size-3.5" />
              Connect Key
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                clearCustomSupabaseKey();
                setCustomKey("");
                toast.info("Cleared custom runtime key");
                void runHealthCheck();
              }}
              className="h-9 rounded-xl text-xs font-semibold"
            >
              Reset
            </Button>
          </div>
        </div>

        {/* SQL Schema Copy Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-dashed border-[var(--ac-line)] bg-background px-4 py-3 text-xs">
          <div className="flex items-center gap-2">
            {diag?.status === "connected" ? (
              <CheckCircle2 className="size-4 shrink-0 text-emerald-600" />
            ) : (
              <ShieldAlert className="size-4 shrink-0 text-amber-600" />
            )}
            <span>
              Run our 15-table SQL script in Supabase SQL Editor and enable Google Provider under
              Authentication → Providers.
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setShowSql((v) => !v)}
              className="h-7 rounded-full text-xs font-bold"
            >
              {showSql ? "Hide SQL" : "Preview SQL"}
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => void handleCopySql()}
              className="h-7 gap-1 rounded-full bg-[var(--ac-soft)] text-xs font-bold text-[var(--ac-deep)] hover:bg-[var(--ac)] hover:text-[var(--ac-ink)]"
            >
              <Copy className="size-3" />
              Copy SQL Schema
            </Button>
          </div>
        </div>

        {showSql && (
          <pre className="mt-3 max-h-72 overflow-auto rounded-2xl border border-border bg-slate-950 p-4 font-mono text-[11px] text-slate-200">
            {SUPABASE_SETUP_SQL}
          </pre>
        )}
      </section>

      {/* Live Supabase Table Browser */}
      <section className="rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-4">
          <div className="flex items-center gap-2">
            <Database className="size-5 text-[var(--ac)]" />
            <div>
              <h3 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Live Supabase Table Inspector
              </h3>
              <p className="text-xs text-muted-foreground">
                {activeMeta?.description} ({activeMeta?.portal})
              </p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="relative min-w-[180px] flex-1 sm:w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={rowSearch}
                onChange={(e) => setRowSearch(e.target.value)}
                placeholder="Search rows..."
                className="h-8 rounded-full pl-8 text-xs"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void loadSelectedTable(activeTable)}
              disabled={loadingRows}
              className="h-8 gap-1 rounded-full text-xs font-bold"
            >
              <RefreshCw className={cn("size-3", loadingRows && "animate-spin")} />
              Fetch Rows
            </Button>
          </div>
        </div>

        {/* Table Switcher Pills */}
        <div className="no-scrollbar mt-4 flex items-center gap-1.5 overflow-x-auto pb-2">
          {SUPABASE_TABLES_META.map((tbl) => {
            const active = tbl.id === activeTable;
            return (
              <button
                key={tbl.id}
                type="button"
                onClick={() => setActiveTable(tbl.id)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                  active
                    ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                    : "border-[var(--ac-line)] bg-background text-muted-foreground hover:text-foreground",
                )}
              >
                {tbl.label}
              </button>
            );
          })}
        </div>

        {/* Table Rows Output */}
        <div className="mt-4">
          {rowsError ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950">
              <p className="font-bold">Could not fetch `{activeTable}` directly yet:</p>
              <p className="mt-1 font-mono">{rowsError}</p>
              <p className="mt-2 text-muted-foreground">
                Verify your `{TARGET_SUPABASE_PROJECT_REF}` Publishable Key is connected above and
                the SQL Schema has been executed in Supabase SQL Editor.
              </p>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
              No rows found in `{activeTable}` yet. Click{" "}
              <strong className="text-foreground">Push All Data to Supabase</strong> above to seed
              current Storefront &amp; Cold-Chain records.
            </div>
          ) : (
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                Showing {filteredRows.length} live row{filteredRows.length === 1 ? "" : "s"} from{" "}
                <span className="font-mono text-foreground">{activeTable}</span>
              </p>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {filteredRows.map((row, idx) => (
                  <div
                    key={String(row["id"] ?? idx)}
                    className="overflow-hidden rounded-2xl border border-[var(--ac-line)] bg-background/70 p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 pb-1.5">
                      <span className="font-mono font-extrabold text-[var(--ac)]">
                        #{String(row["id"] ?? idx + 1)}
                      </span>
                      {typeof row["status"] === "string" && (
                        <Badge variant="secondary" className="text-[10px] font-bold">
                          {row["status"]}
                        </Badge>
                      )}
                      {typeof row["email"] === "string" && (
                        <Badge variant="secondary" className="text-[10px] font-bold">
                          {row["email"]}
                        </Badge>
                      )}
                    </div>
                    <pre className="mt-2 max-h-36 overflow-auto font-mono text-[10px] leading-relaxed text-muted-foreground">
                      {JSON.stringify(row, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
