import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check, ExternalLink, Eye, Palette, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { AnimatedMascot } from "@/components/storefront/AnimatedMascot";
import {
  FestivalAmbientMesh,
  FestivalHeroVectorLayer,
} from "@/components/storefront/FestivalArtwork";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStorefront } from "@/lib/cart-context";
import {
  FESTIVAL_EVENTS,
  getFestivalTheme,
  type FestivalEventId,
} from "@/lib/festival-events";
import { cn } from "@/lib/utils";

export function EventsStudioTab() {
  const { adminState, updateAdminSettings } = useStorefront();
  const activeEventId = adminState.settings.activeEvent;
  const [stagePreviewId, setStagePreviewId] = useState<FestivalEventId>(activeEventId);

  const stageTheme = getFestivalTheme(stagePreviewId);
  const activeFestival = getFestivalTheme(activeEventId);
  const isStageDark = stageTheme.surfaceMode === "dark-editorial";

  return (
    <div className="space-y-6">
      {/* Studio Header + Controls */}
      <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[var(--ac-line)] bg-card p-5 shadow-2xs sm:flex-row sm:items-center sm:p-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--ac)] px-3 py-1 text-xs font-bold text-[var(--ac-ink)]">
              <Sparkles className="size-3.5" />
              Live on Store: {activeFestival.emoji} {activeFestival.name}
            </span>
            <Badge variant="outline" className="rounded-full text-[10px] font-bold">
              {activeFestival.styleTag}
            </Badge>
          </div>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-xl font-bold sm:text-2xl">
            Seasonal &amp; Event UI Theme Studio
          </h2>
          <p className="mt-1 text-xs text-muted-foreground sm:text-sm">
            Preview Framer-animated SVG motifs, glassmorphic spotlight promos, and light/obsidian
            editorial palettes in real time before publishing to shoppers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {activeEventId !== "default" && (
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                updateAdminSettings({ activeEvent: "default", festivalCustomBanner: "" });
                setStagePreviewId("default");
                toast.success("Restored Everyday Store theme");
              }}
              className="rounded-full text-xs font-bold"
            >
              Reset Everyday Mode
            </Button>
          )}
          <Button
            asChild
            size="sm"
            className="gap-1.5 rounded-full bg-[var(--ac)] px-4 text-xs font-bold text-[var(--ac-ink)]"
          >
            <Link to="/">
              <span>View Storefront</span>
              <ExternalLink className="size-3.5" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Live Figma/Framer Interactive Storefront Stage Preview */}
      <section className="overflow-hidden rounded-3xl border border-[var(--ac-line)] bg-card shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-muted/40 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-full bg-rose-400" />
              <span className="size-2.5 rounded-full bg-amber-400" />
              <span className="size-2.5 rounded-full bg-emerald-400" />
            </div>
            <span className="ml-1 font-mono text-[11px] font-semibold text-muted-foreground">
              Interactive Stage Preview — {stageTheme.name} ({stageTheme.styleTag})
            </span>
          </div>

          {stagePreviewId !== activeEventId && (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                updateAdminSettings({ activeEvent: stageTheme.id });
                toast.success(`${stageTheme.emoji} ${stageTheme.name} published to live store!`);
              }}
              className="h-7 rounded-full bg-[var(--ac)] px-3 text-[11px] font-bold text-[var(--ac-ink)]"
            >
              Publish This Preview
            </Button>
          )}
        </div>

        {/* Simulated Storefront Viewport */}
        <div style={stageTheme.cssVars as React.CSSProperties}>
          {/* Top Multi-Color Ribbon */}
          <div className="flex h-1.5 w-full">
            {stageTheme.stripColors.map((col, idx) => (
              <span key={idx} style={{ backgroundColor: col }} className="flex-1" />
            ))}
          </div>
          {/* Announcement Bar */}
          <div
            style={{ backgroundColor: stageTheme.cssVars["--ac"], color: stageTheme.cssVars["--ac-ink"] }}
            className="flex flex-wrap items-center justify-between gap-2 px-5 py-1.5 text-[11px] font-semibold"
          >
            <span>
              {stageTheme.emoji}{" "}
              {activeEventId === stageTheme.id && adminState.settings.festivalCustomBanner.trim()
                ? adminState.settings.festivalCustomBanner
                : stageTheme.bannerText}
            </span>
            {stageTheme.promoCode && (
              <span className="rounded-full bg-white/20 px-2 py-0.5 font-mono text-[10px] font-extrabold">
                {stageTheme.promoCode}
              </span>
            )}
          </div>

          {/* Mini Hero Stage */}
          <div
            className={cn(
              "relative overflow-hidden px-5 py-7 sm:px-8 sm:py-9",
              isStageDark
                ? stageTheme.id === "blackfriday"
                  ? "bg-gradient-to-br from-[#09090B] via-[#18181B] to-[#270A16] text-white"
                  : "bg-gradient-to-br from-[#13112C] via-[#1E1B4B] to-[#312E81] text-white"
                : "bg-[var(--ac-bg)] text-foreground",
            )}
          >
            <FestivalAmbientMesh event={stageTheme} compact />
            <FestivalHeroVectorLayer eventId={stageTheme.id} />

            <div className="relative z-10 grid items-center gap-6 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-bold",
                      isStageDark
                        ? "border border-white/15 bg-white/10 text-white"
                        : "bg-[var(--ac-soft)] text-[var(--ac-deep)]",
                    )}
                  >
                    {stageTheme.emoji} {stageTheme.heroBadge}
                  </span>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold uppercase",
                      isStageDark
                        ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                        : "border-[var(--ac-line)] bg-card/80 text-[var(--ac)]",
                    )}
                  >
                    {stageTheme.campaignTag}
                  </span>
                </div>

                <h3 className="mt-3 font-[family-name:var(--font-display)] text-2xl font-bold sm:text-3xl">
                  {stageTheme.spotlightTitle}
                </h3>
                <p
                  className={cn(
                    "mt-1.5 max-w-xl text-xs sm:text-sm",
                    isStageDark ? "text-slate-300" : "text-muted-foreground",
                  )}
                >
                  {stageTheme.spotlightSubtitle}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span
                    style={{ backgroundColor: stageTheme.cssVars["--ac"], color: stageTheme.cssVars["--ac-ink"] }}
                    className="rounded-full px-4 py-1.5 text-xs font-bold shadow-xs"
                  >
                    {stageTheme.curatedCtaLabel}
                  </span>
                  {stageTheme.promoCode && (
                    <span
                      className={cn(
                        "rounded-full border border-dashed px-3 py-1 font-mono text-xs font-extrabold",
                        isStageDark
                          ? "border-amber-400/50 bg-amber-400/15 text-amber-300"
                          : "border-[var(--ac)] bg-[var(--ac-soft)] text-[var(--ac-deep)]",
                      )}
                    >
                      Code: {stageTheme.promoCode}
                    </span>
                  )}
                </div>
              </div>

              <div className="lg:col-span-5">
                <div
                  className={cn(
                    "flex items-center justify-between gap-3 rounded-2xl border p-4 backdrop-blur-xl",
                    isStageDark
                      ? "border-white/15 bg-white/10"
                      : "border-[var(--ac-line)] bg-card/90 shadow-xs",
                  )}
                >
                  <AnimatedMascot character="both" variant="sticker" mood="wave" size="md" />
                  <div className="min-w-0 flex-1">
                    <p
                      className={cn(
                        "text-[10px] font-bold uppercase tracking-wider",
                        isStageDark ? "text-amber-300" : "text-[var(--ac)]",
                      )}
                    >
                      Mascot Spotlight
                    </p>
                    <p className="mt-0.5 text-xs font-semibold leading-snug">
                      {stageTheme.mascotWish}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Event Top Banner Input */}
      <div className="rounded-2xl border border-[var(--ac-line)] bg-card p-4 shadow-2xs">
        <label className="block space-y-1.5">
          <span className="text-xs font-bold text-foreground">
            Custom Event Top Banner Copy (optional override for live announcement bar)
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
                Use Theme Copy
              </Button>
            )}
          </div>
        </label>
      </div>

      {/* Studio Event Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FESTIVAL_EVENTS.map((ev) => {
          const isSelected = activeEventId === ev.id;
          const isPreviewed = stagePreviewId === ev.id;
          return (
            <motion.div
              key={ev.id}
              whileHover={{ y: -3 }}
              className={cn(
                "flex flex-col overflow-hidden rounded-3xl border bg-card shadow-2xs transition-all",
                isSelected
                  ? "border-2 border-[var(--ac)] ring-2 ring-[var(--ac)]/20"
                  : isPreviewed
                    ? "border-[var(--ac)]"
                    : "border-[var(--ac-line)]",
              )}
            >
              {/* Vector Motif Visual Canvas */}
              <div
                className={cn(
                  "relative flex h-32 flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white",
                  ev.previewGradient,
                )}
              >
                <FestivalHeroVectorLayer eventId={ev.id} compact />
                <div className="relative z-10 flex items-center justify-between gap-2">
                  <span className="rounded-full bg-black/25 px-2.5 py-0.5 text-[10px] font-bold backdrop-blur-xs">
                    {ev.styleTag}
                  </span>
                  {ev.promoCode && (
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 font-mono text-[10px] font-extrabold backdrop-blur-xs">
                      {ev.promoCode}
                    </span>
                  )}
                </div>

                <div className="relative z-10">
                  <p className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                    {ev.campaignTag}
                  </p>
                  <h3 className="font-[family-name:var(--font-display)] text-lg font-bold leading-tight">
                    {ev.emoji} {ev.name}
                  </h3>
                </div>
              </div>

              <div className="flex h-1.5 w-full">
                {ev.stripColors.map((col, i) => (
                  <span key={i} style={{ backgroundColor: col }} className="flex-1" />
                ))}
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <div>
                  <p className="text-xs font-bold text-foreground">{ev.spotlightTitle}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{ev.tagline}</p>
                </div>

                {/* Color Token Palette Chips */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-muted/60 px-3 py-2 text-[10px]">
                  <span className="inline-flex items-center gap-1 font-bold text-muted-foreground">
                    <Palette className="size-3" />
                    Tokens
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[
                      ev.cssVars["--ac"],
                      ev.cssVars["--ac-deep"],
                      ev.cssVars["--ac-soft"],
                      ...ev.meshColors.slice(0, 1),
                    ].map((hex, i) => (
                      <span
                        key={i}
                        title={hex}
                        style={{ backgroundColor: hex }}
                        className="size-4 rounded-full border border-black/15"
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => setStagePreviewId(ev.id)}
                    className="h-8 gap-1 rounded-full px-3 text-xs font-semibold"
                  >
                    <Eye className="size-3.5" />
                    {isPreviewed ? "Previewing" : "Preview"}
                  </Button>

                  <Button
                    type="button"
                    size="sm"
                    variant={isSelected ? "default" : "outline"}
                    onClick={() => {
                      updateAdminSettings({ activeEvent: ev.id });
                      setStagePreviewId(ev.id);
                      toast.success(`${ev.emoji} ${ev.name} theme activated on live store!`);
                    }}
                    className={cn(
                      "h-8 rounded-full text-xs font-bold",
                      isSelected && "bg-[var(--ac)] text-[var(--ac-ink)]",
                    )}
                  >
                    {isSelected ? (
                      <>
                        <Check className="mr-1 size-3.5" />
                        Live on Store
                      </>
                    ) : (
                      "Activate Theme"
                    )}
                  </Button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
