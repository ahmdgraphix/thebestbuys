import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BarChart3,
  Check,
  Command,
  Database,
  Eye,
  EyeOff,
  Layers,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Send,
  Settings,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { OperationsCommandTab } from "@/components/admin/OperationsCommandTab";
import { SupabaseDataTab } from "@/components/admin/SupabaseDataTab";
import { PortalAuthGate } from "@/components/auth/PortalAuthGate";
import { AnimatedMascot } from "@/components/storefront/AnimatedMascot";
import { PortalSwitcherBar } from "@/components/storefront/PortalSwitcherBar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useStorefront, type ProductRequest } from "@/lib/cart-context";
import { FESTIVAL_EVENTS, getFestivalTheme } from "@/lib/festival-events";
import {
  brandLogo,
  formatINR,
  storeCategories,
  storeOffers as baseStoreOffers,
  type Product,
  type StockStatus,
  type StoreCategory,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Best Buys — Admin & Operations Command" }],
  }),
  component: AdminPortalPage,
});

type AdminTab =
  | "overview"
  | "ops"
  | "supabase"
  | "events"
  | "products"
  | "orders"
  | "offers"
  | "requests"
  | "settings";

const ORDER_STAGES = [
  "Order placed",
  "Being packed",
  "Out for delivery",
  "Delivered",
] as const;

const ADMIN_TABS: { id: AdminTab; label: string; icon: typeof BarChart3 }[] = [
  { id: "overview", label: "Overview", icon: BarChart3 },
  { id: "ops", label: "Ops Command", icon: Command },
  { id: "supabase", label: "Supabase DB", icon: Database },
  { id: "events", label: "Events & UI", icon: Sparkles },
  { id: "products", label: "Products", icon: Layers },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "offers", label: "Offers", icon: Tag },
  { id: "requests", label: "Requests", icon: MessageSquare },
  { id: "settings", label: "Settings", icon: Settings },
];

function AdminPortalPage() {
  const {
    adminState,
    allAdminProducts,
    managedProducts,
    orders,
    requests,
    updateProductOverride,
    clearProductOverride,
    addCustomProduct,
    deleteCustomProduct,
    toggleOfferEnabled,
    addCustomOffer,
    deleteCustomOffer,
    updateOrderStage,
    deleteOrder,
    updateRequestStatus,
    sendAdminReply,
    updateAdminSettings,
    resetAdminState,
  } = useStorefront();

  const [activeTab, setActiveTab] = useState<AdminTab>("overview");
  const [prodQuery, setProdQuery] = useState("");
  const [prodCat, setProdCat] = useState<StoreCategory>("all");

  // Edit Product Dialog state
  const [editingProduct, setEditingProduct] = useState<
    (Product & { isHidden: boolean; isCustom: boolean }) | null
  >(null);
  const [editName, setEditName] = useState("");
  const [editTamil, setEditTamil] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editBadge, setEditBadge] = useState("");
  const [editUnit, setEditUnit] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editStock, setEditStock] = useState<StockStatus>("available");

  // Add Product Dialog state
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newTamil, setNewTamil] = useState("");
  const [newCat, setNewCat] = useState<StoreCategory>("seafood");
  const [newSubCat, setNewSubCat] = useState("Fishes");
  const [newPrice, setNewPrice] = useState("499");
  const [newUnit, setNewUnit] = useState("500g Net Cleaned");
  const [newBadge, setNewBadge] = useState("Fresh Today");
  const [newCuts, setNewCuts] = useState("Curry Cut, Fry Steaks");
  const [newStock, setNewStock] = useState<StockStatus>("available");
  const [newImage, setNewImage] = useState("");

  // Add Offer state
  const [offerTitle, setOfferTitle] = useState("");
  const [offerBig, setOfferBig] = useState("₹100 OFF");
  const [offerCode, setOfferCode] = useState("");
  const [offerDesc, setOfferDesc] = useState("");
  const [offerCategory, setOfferCategory] = useState<StoreCategory>("all");
  const [offerFlat, setOfferFlat] = useState("100");
  const [offerMin, setOfferMin] = useState("599");

  // Request reply map
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const visibleAdminProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    return allAdminProducts.filter((p) => {
      if (prodCat !== "all" && p.category !== prodCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.tamil.toLowerCase().includes(q) ||
        p.subCat.toLowerCase().includes(q)
      );
    });
  }, [allAdminProducts, prodCat, prodQuery]);

  const hiddenCount = allAdminProducts.filter((p) => p.isHidden).length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const allOffersCombined = [...adminState.customOffers, ...baseStoreOffers];
  const activeOffersCount = allOffersCombined.filter(
    (o) => !adminState.disabledOfferIds.includes(o.id),
  ).length;

  const openEditModal = (p: Product & { isHidden: boolean; isCustom: boolean }) => {
    setEditingProduct(p);
    setEditName(p.name);
    setEditTamil(p.tamil);
    setEditPrice(String(p.basePrice));
    setEditBadge(p.badge);
    setEditUnit(p.unit);
    setEditImage(p.image);
    setEditStock(p.stockStatus);
  };

  const handleSaveEdit = () => {
    if (!editingProduct) return;
    const parsedPrice = Number(editPrice);
    updateProductOverride(editingProduct.id, {
      name: editName.trim() || editingProduct.name,
      tamil: editTamil.trim(),
      basePrice: Number.isFinite(parsedPrice) && parsedPrice > 0 ? parsedPrice : editingProduct.basePrice,
      badge: editBadge.trim() || editingProduct.badge,
      unit: editUnit.trim() || editingProduct.unit,
      stockStatus: editStock,
      image: editImage.trim() || editingProduct.image,
    });
    toast.success(`Updated ${editName.trim() || editingProduct.name}`);
    setEditingProduct(null);
  };

  const handleCreateProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error("Please enter a product name");
      return;
    }
    const created = addCustomProduct({
      name: newName,
      tamil: newTamil,
      category: newCat === "all" ? "seafood" : newCat,
      subCat: newSubCat,
      basePrice: Number(newPrice) || 299,
      unit: newUnit,
      badge: newBadge,
      cuts: newCuts
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      stockStatus: newStock,
      image: newImage,
    });
    toast.success(`Added ${created.name} to live catalog`);
    setNewName("");
    setNewTamil("");
    setNewImage("");
    setAddOpen(false);
  };

  const handleCreateOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerTitle.trim() || !offerBig.trim()) {
      toast.error("Provide offer title and badge");
      return;
    }
    addCustomOffer({
      category: offerCategory,
      big: offerBig.trim().toUpperCase(),
      title: offerTitle.trim(),
      desc: offerDesc.trim() || "Special Best Buys storewide deal",
      code: offerCode.trim().toUpperCase(),
      discountFlat: Math.max(0, Number(offerFlat) || 0),
      minOrder: Math.max(0, Number(offerMin) || 0),
    });
    toast.success("Coupon created and live on storefront");
    setOfferTitle("");
    setOfferCode("");
    setOfferDesc("");
  };

  const activeFestival = getFestivalTheme(adminState.settings.activeEvent);

  return (
    <PortalAuthGate
      portalName="Admin & Operations Command"
      portalDescription="Sign in with your operator credentials to manage catalog, orders, dynamic pricing, catch shortfalls, payouts, and live Supabase sync."
    >
      <div
        style={activeFestival.id !== "default" ? (activeFestival.cssVars as React.CSSProperties) : undefined}
        className="theme-root t-all min-h-screen overflow-x-hidden bg-[var(--ac-bg)] text-foreground"
      >
      <PortalSwitcherBar current="admin" />
      {/* Admin Top Header */}
      <header className="sticky top-0 z-40 border-b border-[var(--ac-line)] bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="Back to Best Buys Store" className="shrink-0">
              <img
                src={brandLogo}
                alt="Best Buys logo"
                className="h-9 w-auto object-contain [filter:drop-shadow(0_3px_6px_rgba(14,43,51,0.16))] sm:h-10"
              />
            </Link>
            <div className="border-l border-border pl-3">
              <div className="flex items-center gap-2">
                <h1 className="font-[family-name:var(--font-display)] text-lg font-bold leading-none sm:text-xl">
                  Admin &amp; Operations Command
                </h1>
                <Badge className="rounded-full bg-[var(--ac-soft)] text-[10px] font-bold text-[var(--ac-deep)]">
                  Live Ops &amp; Store Sync
                </Badge>
              </div>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Batch cutoffs, dynamic catch pricing, shortfalls, fisherman payouts &amp; store management
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                resetAdminState();
                toast.success("Restored factory catalog & settings");
              }}
              className="gap-1.5 rounded-full text-xs font-semibold"
            >
              <RotateCcw className="size-3.5" />
              <span className="hidden sm:inline">Reset Defaults</span>
            </Button>
            <Button
              asChild
              size="sm"
              className="gap-1.5 rounded-full bg-[var(--ac)] px-4 text-xs font-semibold text-[var(--ac-ink)]"
            >
              <Link to="/">
                <ArrowLeft className="size-3.5" />
                Live Storefront
              </Link>
            </Button>
          </div>
        </div>

        {/* Admin Section Tabs */}
        <nav
          aria-label="Admin sections"
          className="border-t border-[var(--ac-line)]/70 bg-background/85"
        >
          <div className="no-scrollbar mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6">
            {ADMIN_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
                    isActive
                      ? "text-[var(--ac-ink)]"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="admin-active-tab"
                      transition={{ type: "spring", stiffness: 380, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-[var(--ac)] shadow-2xs"
                    />
                  )}
                  <Icon className="relative z-10 size-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                  {tab.id === "orders" && orders.length > 0 && (
                    <span className="relative z-10 rounded-full bg-white/25 px-1.5 py-0.5 text-[10px]">
                      {orders.length}
                    </span>
                  )}
                  {tab.id === "requests" && requests.length > 0 && (
                    <span className="relative z-10 rounded-full bg-white/25 px-1.5 py-0.5 text-[10px]">
                      {requests.length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {/* OVERVIEW TAB */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Active Storefront SKUs
                </p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-foreground">
                  {managedProducts.length}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {adminState.customProducts.length} custom • {hiddenCount} hidden
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Orders &amp; Revenue
                </p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-foreground">
                  {formatINR(totalRevenue)}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {orders.length} {orders.length === 1 ? "order" : "orders"} recorded in browser
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Active Offers &amp; Coupons
                </p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-foreground">
                  {activeOffersCount}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {adminState.customOffers.length} custom deals added
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Customer Requests
                </p>
                <p className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-foreground">
                  {requests.length}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Ask Us product &amp; bulk inquiries
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-12">
              <div className="rounded-3xl border border-[var(--ac-line)] bg-card p-6 lg:col-span-7">
                <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-3">
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                    Category Breakdown
                  </h2>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setActiveTab("products");
                      setAddOpen(true);
                    }}
                    className="gap-1.5 rounded-full bg-[var(--ac)] text-xs font-semibold text-[var(--ac-ink)]"
                  >
                    <Plus className="size-3.5" />
                    Add Product
                  </Button>
                </div>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {storeCategories
                    .filter((c) => c.id !== "all")
                    .map((cat) => {
                      const count = managedProducts.filter((p) => p.category === cat.id).length;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setProdCat(cat.id);
                            setActiveTab("products");
                          }}
                          className="flex items-center justify-between rounded-2xl border border-[var(--ac-line)] bg-background p-3.5 text-left transition-colors hover:border-[var(--ac)]"
                        >
                          <div>
                            <p className="text-sm font-bold text-foreground">{cat.label}</p>
                            <p className="text-xs text-muted-foreground">{cat.subtitle}</p>
                          </div>
                          <Badge className="rounded-full bg-[var(--ac-soft)] text-[var(--ac-deep)]">
                            {count}
                          </Badge>
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-3xl border border-[var(--ac-line)] bg-card p-6 lg:col-span-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--ac)]">
                      Storefront Sync Ready
                    </p>
                    <h2 className="mt-1 font-[family-name:var(--font-display)] text-xl font-bold">
                      Kadal &amp; Joiz Ops Assistant
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      Any product price change, stock update, coupon toggle, or homepage edit you
                      make here updates the live customer storefront immediately.
                    </p>
                  </div>
                  <AnimatedMascot character="both" variant="sticker" mood="float" size="sm" />
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab("ops")}
                    className="col-span-2 rounded-xl border-[var(--ac)] bg-[var(--ac-soft)]/50 text-xs font-bold text-[var(--ac-deep)]"
                  >
                    Open Operations Command (Cutoffs, Dynamic Pricing &amp; Payouts)
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab("orders")}
                    className="rounded-xl text-xs font-semibold"
                  >
                    Manage Orders
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab("offers")}
                    className="rounded-xl text-xs font-semibold"
                  >
                    Edit Coupons
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab("events")}
                    className="rounded-xl text-xs font-semibold"
                  >
                    Festival Themes ({activeFestival.emoji})
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab("settings")}
                    className="rounded-xl text-xs font-semibold"
                  >
                    Storefront Settings
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setActiveTab("supabase")}
                    className="col-span-2 rounded-xl text-xs font-semibold"
                  >
                    Supabase DB Explorer &amp; Sync (sgzemltbnermlbuqsapr)
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* OPERATIONS COMMAND TAB */}
        {activeTab === "ops" && <OperationsCommandTab />}

        {/* SUPABASE DB EXPLORER TAB */}
        {activeTab === "supabase" && <SupabaseDataTab />}

        {/* EVENTS & UI THEMES TAB */}
        {activeTab === "events" && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ac)] px-3 py-1 text-xs font-bold text-[var(--ac-ink)]">
                    <Sparkles className="size-3.5" />
                    Active Event: {activeFestival.emoji} {activeFestival.name}
                  </span>
                </div>
                <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">
                  Seasonal &amp; Major Events UI Designer
                </h2>
                <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
                  Enable any festival or campaign mode below to transform the live storefront colors,
                  festive top bar, mascot greeting, and seasonal particles automatically.
                </p>
              </div>

              {adminState.settings.activeEvent !== "default" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    updateAdminSettings({ activeEvent: "default", festivalCustomBanner: "" });
                    toast.success("Restored Everyday Store theme");
                  }}
                  className="shrink-0 rounded-full text-xs font-bold"
                >
                  Disable Event Theme
                </Button>
              )}
            </div>

            <div className="rounded-2xl border border-[var(--ac-line)] bg-card p-4 shadow-2xs">
              <label className="block space-y-1.5">
                <span className="text-xs font-bold text-foreground">
                  Custom Event Top Banner Message (optional — overrides default event greeting)
                </span>
                <div className="flex flex-wrap gap-2">
                  <Input
                    value={adminState.settings.festivalCustomBanner}
                    onChange={(e) => updateAdminSettings({ festivalCustomBanner: e.target.value })}
                    placeholder={activeFestival.bannerText}
                    className="flex-1 rounded-full text-xs"
                  />
                  {adminState.settings.festivalCustomBanner && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => updateAdminSettings({ festivalCustomBanner: "" })}
                      className="rounded-full text-xs"
                    >
                      Use Default
                    </Button>
                  )}
                </div>
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FESTIVAL_EVENTS.map((ev) => {
                const isSelected = adminState.settings.activeEvent === ev.id;
                return (
                  <motion.div
                    key={ev.id}
                    whileHover={{ y: -3 }}
                    className={cn(
                      "flex flex-col overflow-hidden rounded-3xl border bg-card shadow-2xs transition-all",
                      isSelected
                        ? "border-2 border-[var(--ac)] ring-2 ring-[var(--ac)]/20"
                        : "border-[var(--ac-line)]",
                    )}
                  >
                    {/* Preview Gradient Header */}
                    <div
                      className={cn(
                        "relative flex h-24 items-center justify-between bg-gradient-to-r p-4 text-white",
                        ev.previewGradient,
                      )}
                    >
                      <div>
                        <span className="text-2xl">{ev.emoji}</span>
                        <h3 className="mt-1 font-[family-name:var(--font-display)] text-lg font-bold leading-tight">
                          {ev.name}
                        </h3>
                      </div>
                      {ev.promoCode && (
                        <span className="rounded-full bg-white/20 px-2.5 py-1 font-mono text-[10px] font-extrabold backdrop-blur-xs">
                          {ev.promoCode}
                        </span>
                      )}
                    </div>

                    {/* Tricolor / Festival Accent Strip Preview */}
                    <div className="flex h-1.5 w-full">
                      {ev.stripColors.map((col, i) => (
                        <span
                          key={i}
                          style={{ backgroundColor: col }}
                          className="flex-1"
                        />
                      ))}
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-4">
                      <p className="text-xs leading-relaxed text-muted-foreground">{ev.tagline}</p>

                      <div className="rounded-xl bg-muted/60 p-2.5 text-[11px] font-medium text-foreground">
                        &ldquo;{ev.bannerText}&rdquo;
                      </div>

                      <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                        <div className="flex items-center gap-1.5">
                          <span
                            style={{ backgroundColor: ev.cssVars["--ac"] }}
                            className="size-4 rounded-full border border-black/10"
                          />
                          <span
                            style={{ backgroundColor: ev.cssVars["--ac-soft"] }}
                            className="size-4 rounded-full border border-black/10"
                          />
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                            {ev.particle === "none" ? "Clean" : `${ev.particle} FX`}
                          </span>
                        </div>

                        <Button
                          type="button"
                          size="sm"
                          variant={isSelected ? "default" : "outline"}
                          onClick={() => {
                            updateAdminSettings({ activeEvent: ev.id });
                            toast.success(`${ev.emoji} ${ev.name} theme activated on live store!`);
                          }}
                          className={cn(
                            "rounded-full text-xs font-bold",
                            isSelected && "bg-[var(--ac)] text-[var(--ac-ink)]",
                          )}
                        >
                          {isSelected ? (
                            <>
                              <Check className="mr-1 size-3.5" />
                              Active
                            </>
                          ) : (
                            "Enable Theme"
                          )}
                        </Button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* PRODUCTS TAB */}
        {activeTab === "products" && (
          <div className="space-y-5">
            <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--ac-line)] bg-card p-4 sm:flex-row sm:items-center">
              <div className="flex flex-1 flex-wrap items-center gap-2.5">
                <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type="search"
                    value={prodQuery}
                    onChange={(e) => setProdQuery(e.target.value)}
                    placeholder="Filter products..."
                    className="h-9 rounded-full pl-9 text-xs"
                  />
                </div>
                <Select value={prodCat} onValueChange={(v) => setProdCat(v as StoreCategory)}>
                  <SelectTrigger className="h-9 w-full rounded-full text-xs font-semibold sm:w-[170px]">
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {storeCategories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <span className="text-xs font-medium text-muted-foreground">
                  Showing {visibleAdminProducts.length} items
                </span>
              </div>

              <Button
                type="button"
                onClick={() => setAddOpen(true)}
                className="gap-1.5 rounded-full bg-[var(--ac)] px-5 text-xs font-semibold text-[var(--ac-ink)]"
              >
                <Plus className="size-4" />
                Add Product
              </Button>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleAdminProducts.map((p) => {
                const hasOverride = Boolean(adminState.productOverrides[p.id]);
                return (
                  <div
                    key={p.id}
                    className={cn(
                      "flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-2xs transition-opacity",
                      p.isHidden ? "border-dashed border-border opacity-60" : "border-[var(--ac-line)]",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--ac-soft)]/50 p-1">
                        <img
                          src={p.image}
                          alt={p.name}
                          onError={(e) => {
                            e.currentTarget.src = p.fallbackImage;
                          }}
                          className="max-h-full max-w-full rounded-lg object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--ac)]">
                            {p.category} · {p.subCat}
                          </span>
                          {p.isCustom && (
                            <Badge variant="secondary" className="px-1.5 py-0 text-[9px]">
                              Custom
                            </Badge>
                          )}
                          {hasOverride && !p.isCustom && (
                            <Badge className="bg-amber-100 px-1.5 py-0 text-[9px] text-amber-900">
                              Edited
                            </Badge>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-sm font-bold text-foreground">{p.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {formatINR(p.basePrice)} • {p.unit}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                      <Select
                        value={p.stockStatus}
                        onValueChange={(v) => {
                          updateProductOverride(p.id, { stockStatus: v as StockStatus });
                          toast.success(`${p.name} marked ${v}`);
                        }}
                      >
                        <SelectTrigger className="h-7 w-[132px] rounded-full text-[11px] font-semibold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="arriving">Arriving Soon</SelectItem>
                          <SelectItem value="on-request">On Request</SelectItem>
                        </SelectContent>
                      </Select>

                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          aria-label={`Edit ${p.name}`}
                          onClick={() => openEditModal(p)}
                          className="rounded-full"
                        >
                          <Pencil className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          aria-label={p.isHidden ? `Show ${p.name}` : `Hide ${p.name}`}
                          onClick={() => {
                            updateProductOverride(p.id, { hidden: !p.isHidden });
                            toast.info(
                              p.isHidden ? `${p.name} restored to store` : `${p.name} hidden`,
                            );
                          }}
                          className="rounded-full"
                        >
                          {p.isHidden ? <Eye className="size-3.5" /> : <EyeOff className="size-3.5" />}
                        </Button>
                        {p.isCustom ? (
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="outline"
                            aria-label={`Delete ${p.name}`}
                            onClick={() => {
                              deleteCustomProduct(p.id);
                              toast.info(`Deleted ${p.name}`);
                            }}
                            className="rounded-full text-destructive"
                          >
                            <Trash2 className="size-3.5" />
                          </Button>
                        ) : (
                          hasOverride && (
                            <Button
                              type="button"
                              size="icon-sm"
                              variant="outline"
                              title="Revert product to default"
                              aria-label={`Revert ${p.name}`}
                              onClick={() => {
                                clearProductOverride(p.id);
                                toast.info(`Reverted ${p.name}`);
                              }}
                              className="rounded-full"
                            >
                              <RotateCcw className="size-3.5" />
                            </Button>
                          )
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ORDERS TAB */}
        {activeTab === "orders" && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                Customer Orders ({orders.length})
              </h2>
            </div>

            {orders.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--ac-line)] bg-card p-10 text-center">
                <Package className="mx-auto size-8 text-muted-foreground" />
                <p className="mt-3 text-base font-bold text-foreground">No orders placed yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Place a demo order from the storefront Cart Drawer and manage its dispatch stages
                  right here.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-2xl border border-[var(--ac-line)] bg-card p-4 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-sm font-bold text-foreground">
                            #{order.id}
                          </span>
                          <Badge className="bg-[var(--ac-soft)] text-[var(--ac-deep)]">
                            {ORDER_STAGES[order.stage] ?? ORDER_STAGES[0]}
                          </Badge>
                          {order.advanceRequired && (
                            <Badge variant="outline" className="text-[11px]">
                              Advance Required
                            </Badge>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          {order.summary} • Payment: {order.paymentMethod.toUpperCase()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-foreground">
                          {formatINR(order.total)}
                        </span>
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          aria-label={`Delete order ${order.id}`}
                          onClick={() => {
                            deleteOrder(order.id);
                            toast.info(`Removed order #${order.id}`);
                          }}
                          className="rounded-full text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {ORDER_STAGES.map((label, idx) => {
                        const active = order.stage === idx;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => {
                              updateOrderStage(order.id, idx);
                              toast.success(`Order #${order.id} -> ${label}`);
                            }}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors",
                              active
                                ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                                : "border-[var(--ac-line)] bg-background text-muted-foreground hover:text-foreground",
                            )}
                          >
                            {active && <Check className="size-3" />}
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* OFFERS TAB */}
        {activeTab === "offers" && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handleCreateOffer}
              className="space-y-4 rounded-3xl border border-[var(--ac-line)] bg-card p-5 lg:col-span-5"
            >
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                Create Coupon / Offer
              </h2>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1">
                  <span className="text-xs font-semibold">Big Badge</span>
                  <Input
                    value={offerBig}
                    onChange={(e) => setOfferBig(e.target.value)}
                    placeholder="₹100 OFF"
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-semibold">Promo Code</span>
                  <Input
                    value={offerCode}
                    onChange={(e) => setOfferCode(e.target.value)}
                    placeholder="FRESH100"
                  />
                </label>
              </div>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">Offer Title</span>
                <Input
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  placeholder="Weekend Seafood Deal"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold">Description</span>
                <Input
                  value={offerDesc}
                  onChange={(e) => setOfferDesc(e.target.value)}
                  placeholder="Instant savings on fresh coastal catch"
                />
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-1">
                  <span className="text-xs font-semibold">Category</span>
                  <Select
                    value={offerCategory}
                    onValueChange={(v) => setOfferCategory(v as StoreCategory)}
                  >
                    <SelectTrigger className="h-9 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {storeCategories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.shortLabel}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-semibold">Discount ₹</span>
                  <Input
                    type="number"
                    value={offerFlat}
                    onChange={(e) => setOfferFlat(e.target.value)}
                  />
                </label>
                <label className="space-y-1">
                  <span className="text-xs font-semibold">Min Order ₹</span>
                  <Input
                    type="number"
                    value={offerMin}
                    onChange={(e) => setOfferMin(e.target.value)}
                  />
                </label>
              </div>
              <Button
                type="submit"
                className="w-full gap-1.5 rounded-full bg-[var(--ac)] font-semibold text-[var(--ac-ink)]"
              >
                <Plus className="size-4" />
                Publish Offer
              </Button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              <h2 className="font-[family-name:var(--font-display)] text-lg font-bold">
                All Coupons &amp; Deals ({allOffersCombined.length})
              </h2>
              {allOffersCombined.map((offer) => {
                const disabled = adminState.disabledOfferIds.includes(offer.id);
                const isCustom = offer.id.startsWith("custom-");
                return (
                  <div
                    key={offer.id}
                    className={cn(
                      "flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4",
                      disabled ? "border-dashed opacity-60" : "border-[var(--ac-line)]",
                    )}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md bg-[var(--ac-soft)] px-2 py-0.5 text-xs font-extrabold text-[var(--ac-deep)]">
                          {offer.big}
                        </span>
                        {offer.code && (
                          <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] font-bold">
                            {offer.code}
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm font-bold text-foreground">{offer.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Min {formatINR(offer.minOrder)} • Save {formatINR(offer.discountFlat)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={disabled ? "outline" : "default"}
                        onClick={() => toggleOfferEnabled(offer.id)}
                        className={cn(
                          "rounded-full text-xs font-semibold",
                          !disabled && "bg-[var(--ac)] text-[var(--ac-ink)]",
                        )}
                      >
                        {disabled ? "Disabled" : "Active"}
                      </Button>
                      {isCustom && (
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="outline"
                          onClick={() => deleteCustomOffer(offer.id)}
                          className="rounded-full text-destructive"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* REQUESTS TAB */}
        {activeTab === "requests" && (
          <div className="space-y-4">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
              Customer Product Requests ({requests.length})
            </h2>

            {requests.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-[var(--ac-line)] bg-card p-10 text-center">
                <MessageSquare className="mx-auto size-8 text-muted-foreground" />
                <p className="mt-3 text-base font-bold text-foreground">No requests submitted yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Customer inquiries sent via &ldquo;Ask Us&rdquo; appear here for direct staff
                  replies.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-2xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/60 pb-3">
                      <div>
                        <p className="text-sm font-bold text-foreground">{req.text}</p>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {req.category} • Urgency: {req.urgency}
                        </p>
                      </div>

                      <Select
                        value={req.status}
                        onValueChange={(v) => {
                          updateRequestStatus(req.id, v as ProductRequest["status"]);
                          toast.success(`Request marked ${v}`);
                        }}
                      >
                        <SelectTrigger className="h-8 w-[145px] rounded-full text-xs font-semibold">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Received">Received</SelectItem>
                          <SelectItem value="Looking for it">Looking for it</SelectItem>
                          <SelectItem value="Available">Available</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="mt-3 space-y-2">
                      {req.msgs.map((m) => (
                        <div
                          key={m.id}
                          className={cn(
                            "max-w-[85%] rounded-2xl px-3.5 py-2 text-xs",
                            m.mine
                              ? "bg-[var(--ac-soft)] text-foreground"
                              : "ml-auto bg-[var(--ac)] text-[var(--ac-ink)]",
                          )}
                        >
                          <span className="block text-[10px] font-bold opacity-75">
                            {m.mine ? "Customer" : "Admin / Store Team"}
                          </span>
                          {m.text}
                        </div>
                      ))}
                    </div>

                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        const text = replyDrafts[req.id] ?? "";
                        if (!text.trim()) return;
                        sendAdminReply(req.id, text);
                        setReplyDrafts((prev) => ({ ...prev, [req.id]: "" }));
                        toast.success("Official reply sent to customer thread");
                      }}
                      className="mt-3 flex items-center gap-2"
                    >
                      <Input
                        value={replyDrafts[req.id] ?? ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))
                        }
                        placeholder="Send official response or quote to customer..."
                        className="h-9 rounded-full text-xs"
                      />
                      <Button
                        type="submit"
                        size="sm"
                        className="gap-1.5 rounded-full bg-[var(--ac)] px-4 text-xs font-semibold text-[var(--ac-ink)]"
                      >
                        <Send className="size-3.5" />
                        Reply
                      </Button>
                    </form>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === "settings" && (
          <div className="max-w-3xl space-y-5 rounded-3xl border border-[var(--ac-line)] bg-card p-6 shadow-2xs">
            <div>
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold">
                Storefront Copy &amp; Section Controls
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Changes save automatically to browser storage and update the main storefront live.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-xs font-semibold">Top Delivery Announcement</span>
                <Input
                  value={adminState.settings.announcementText}
                  onChange={(e) => updateAdminSettings({ announcementText: e.target.value })}
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-semibold">Free Delivery Threshold (₹)</span>
                <Input
                  type="number"
                  value={adminState.settings.freeDeliveryThreshold}
                  onChange={(e) =>
                    updateAdminSettings({
                      freeDeliveryThreshold: Math.max(0, Number(e.target.value) || 0),
                    })
                  }
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold">Hero Headline</span>
              <Input
                value={adminState.settings.heroHeadline}
                onChange={(e) => updateAdminSettings({ heroHeadline: e.target.value })}
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold">Hero Subtitle</span>
              <Textarea
                rows={2}
                value={adminState.settings.heroSubtitle}
                onChange={(e) => updateAdminSettings({ heroSubtitle: e.target.value })}
              />
            </label>

            <div className="space-y-2 border-t border-border pt-4">
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Visible Storefront Sections
              </p>
              {(
                [
                  { key: "showCatchTimeline" as const, label: "5-Step Catch-to-Doorstep Journey" },
                  { key: "showRecipesSection" as const, label: "Coastal Recipes & 1-Tap Bundles" },
                  { key: "showScannerSection" as const, label: "AI Fridge & Gallery Scanner" },
                ] as const
              ).map((toggle) => {
                const enabled = adminState.settings[toggle.key];
                return (
                  <div
                    key={toggle.key}
                    className="flex items-center justify-between rounded-2xl border border-[var(--ac-line)] bg-background px-4 py-3"
                  >
                    <span className="text-sm font-semibold text-foreground">{toggle.label}</span>
                    <Button
                      type="button"
                      size="sm"
                      variant={enabled ? "default" : "outline"}
                      onClick={() => updateAdminSettings({ [toggle.key]: !enabled })}
                      className={cn(
                        "rounded-full text-xs font-semibold",
                        enabled && "bg-[var(--ac)] text-[var(--ac-ink)]",
                      )}
                    >
                      {enabled ? "Visible" : "Hidden"}
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {/* Edit Product Modal */}
      <Dialog open={Boolean(editingProduct)} onOpenChange={(o) => !o && setEditingProduct(null)}>
        <DialogContent className="max-h-[90dvh] w-[calc(100vw-24px)] max-w-lg overflow-y-auto sm:rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-display)] text-xl font-bold">
              Edit Product
            </DialogTitle>
            <DialogDescription className="text-xs">
              Updates apply immediately on the live storefront.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 pt-2">
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Product Name</span>
              <Input value={editName} onChange={(e) => setEditName(e.target.value)} />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Tamil / Regional Subtitle</span>
              <Input value={editTamil} onChange={(e) => setEditTamil(e.target.value)} />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-semibold">Base Price (₹)</span>
                <Input
                  type="number"
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold">Stock Status</span>
                <Select
                  value={editStock}
                  onValueChange={(v) => setEditStock(v as StockStatus)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="arriving">Arriving Soon</SelectItem>
                    <SelectItem value="on-request">On Request</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-semibold">Unit Label</span>
                <Input value={editUnit} onChange={(e) => setEditUnit(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold">Badge</span>
                <Input value={editBadge} onChange={(e) => setEditBadge(e.target.value)} />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Image URL</span>
              <Input value={editImage} onChange={(e) => setEditImage(e.target.value)} />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingProduct(null)}
                className="rounded-full text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleSaveEdit}
                className="rounded-full bg-[var(--ac)] px-6 text-xs font-semibold text-[var(--ac-ink)]"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Product Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="max-h-[90dvh] w-[calc(100vw-24px)] max-w-lg overflow-y-auto sm:rounded-3xl">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-display)] text-xl font-bold">
              Add New Storefront Product
            </DialogTitle>
            <DialogDescription className="text-xs">
              Create a new seafood cut, spice, oil, beverage, or appliance.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateProduct} className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-semibold">Product Name *</span>
                <Input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Fresh Reef Snapper"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold">Tamil / Subtitle</span>
                <Input
                  value={newTamil}
                  onChange={(e) => setNewTamil(e.target.value)}
                  placeholder="சங்கரா மீன்"
                />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-semibold">Category</span>
                <Select value={newCat} onValueChange={(v) => setNewCat(v as StoreCategory)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {storeCategories
                      .filter((c) => c.id !== "all")
                      .map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.label}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold">Sub-Category</span>
                <Input
                  value={newSubCat}
                  onChange={(e) => setNewSubCat(e.target.value)}
                  placeholder="Fishes"
                />
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <label className="space-y-1">
                <span className="text-xs font-semibold">Price ₹</span>
                <Input
                  type="number"
                  value={newPrice}
                  onChange={(e) => setNewPrice(e.target.value)}
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold">Unit</span>
                <Input value={newUnit} onChange={(e) => setNewUnit(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold">Stock</span>
                <Select value={newStock} onValueChange={(v) => setNewStock(v as StockStatus)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">Available</SelectItem>
                    <SelectItem value="arriving">Arriving</SelectItem>
                    <SelectItem value="on-request">On Request</SelectItem>
                  </SelectContent>
                </Select>
              </label>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <label className="space-y-1">
                <span className="text-xs font-semibold">Badge</span>
                <Input value={newBadge} onChange={(e) => setNewBadge(e.target.value)} />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-semibold">Cuts (comma-separated)</span>
                <Input value={newCuts} onChange={(e) => setNewCuts(e.target.value)} />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs font-semibold">Image URL (optional)</span>
              <Input
                value={newImage}
                onChange={(e) => setNewImage(e.target.value)}
                placeholder="https://..."
              />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setAddOpen(false)}
                className="rounded-full text-xs font-semibold"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="rounded-full bg-[var(--ac)] px-6 text-xs font-semibold text-[var(--ac-ink)]"
              >
                Add to Store
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      </div>
    </PortalAuthGate>
  );
}
