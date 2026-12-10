import { useState } from "react";
import { ArrowLeft, MessageSquarePlus, Send } from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useStorefront, type ProductRequest } from "@/lib/cart-context";
import { storeCategories } from "@/lib/storefront-data";
import { cn } from "@/lib/utils";
import { AnimatedMascot } from "./AnimatedMascot";

type AskUsSheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialText?: string;
};

const URGENCIES = ["This week", "No hurry", "Urgent"] as const;

export function AskUsSheet({ open, onOpenChange, initialText = "" }: AskUsSheetProps) {
  const { requests, submitProductRequest, sendRequestMessage, markRequestRead } = useStorefront();
  const [view, setView] = useState<"form" | "list" | string>("form");
  const [text, setText] = useState(initialText);
  const [category, setCategory] = useState<ProductRequest["category"]>("seafood");
  const [urgency, setUrgency] = useState<string>(URGENCIES[0]);
  const [chatInput, setChatInput] = useState("");

  const activeThread = requests.find((r) => r.id === view);

  const handleSubmit = () => {
    if (!text.trim()) return;
    const created = submitProductRequest(text, category, urgency);
    setText("");
    setView(created.id);
    toast.success("Request sent to Best Buys team");
  };

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next && initialText) {
          setText(initialText);
          setView("form");
        }
        onOpenChange(next);
      }}
    >
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border/70 px-5 py-4">
          <div className="flex items-center justify-between gap-2 pr-6">
            <div className="flex items-center gap-2">
              {view !== "form" && (
                <button
                  type="button"
                  onClick={() => setView(activeThread ? "list" : "form")}
                  aria-label="Back"
                  className="rounded-full p-1 hover:bg-muted"
                >
                  <ArrowLeft className="size-4" />
                </button>
              )}
              <SheetTitle className="flex items-center gap-2 font-[family-name:var(--font-display)] text-lg font-bold">
                <MessageSquarePlus className="size-5 text-[var(--ac)]" />
                {activeThread ? activeThread.text : view === "list" ? "My Requests" : "Ask Us for a Product"}
              </SheetTitle>
            </div>
            {view === "form" && requests.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setView("list")}
                className="rounded-full text-xs font-semibold"
              >
                History ({requests.length})
              </Button>
            )}
          </div>
          <SheetDescription className="flex items-center justify-between gap-2 text-xs">
            <span>Can&apos;t find a specific catch, cut, or bulk pack? Tell us and track replies here.</span>
            <AnimatedMascot character="boy" variant="badge" mood="wave" size="xs" />
          </SheetDescription>
        </SheetHeader>

        {view === "form" && (
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5">
            <label className="space-y-1.5">
              <span className="text-xs font-bold text-foreground">What are you looking for?</span>
              <Textarea
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Example: 2 kg whole cleaned Vanjaram for a family function, or Petros 5L oil tin"
                className="rounded-2xl bg-card text-sm"
              />
            </label>

            <div className="space-y-2">
              <span className="text-xs font-bold text-foreground">Category</span>
              <div className="flex flex-wrap gap-1.5">
                {[
                  ...storeCategories.filter((c) => c.id !== "all").map((c) => ({ id: c.id, label: c.shortLabel })),
                  { id: "bulk" as const, label: "Bulk order" },
                  { id: "other" as const, label: "Other" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setCategory(opt.id)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                      category === opt.id
                        ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                        : "border-border bg-card text-foreground",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-bold text-foreground">How soon do you need it?</span>
              <div className="flex flex-wrap gap-1.5">
                {URGENCIES.map((u) => (
                  <button
                    key={u}
                    type="button"
                    onClick={() => setUrgency(u)}
                    className={cn(
                      "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors",
                      urgency === u
                        ? "border-transparent bg-[var(--ac)] text-[var(--ac-ink)]"
                        : "border-border bg-card text-foreground",
                    )}
                  >
                    {u}
                  </button>
                ))}
              </div>
            </div>

            <Button
              type="button"
              disabled={!text.trim()}
              onClick={handleSubmit}
              className="mt-auto h-11 rounded-full bg-[var(--ac)] font-bold text-[var(--ac-ink)] hover:opacity-90"
            >
              Send Request
            </Button>
          </div>
        )}

        {view === "list" && (
          <div className="flex-1 space-y-3 overflow-y-auto p-5">
            {requests.map((req) => (
              <button
                key={req.id}
                type="button"
                onClick={() => {
                  markRequestRead(req.id);
                  setView(req.id);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-[var(--ac)]"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-foreground">{req.text}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {req.category} • {req.urgency}
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0 rounded-full text-[11px] font-bold">
                  {req.status}
                </Badge>
              </button>
            ))}
            <Button
              type="button"
              variant="outline"
              onClick={() => setView("form")}
              className="w-full rounded-full text-xs font-semibold"
            >
              + New Product Request
            </Button>
          </div>
        )}

        {activeThread && (
          <>
            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {activeThread.msgs.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "max-w-[82%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed",
                    m.mine
                      ? "ml-auto rounded-br-xs bg-[var(--ac)] text-[var(--ac-ink)]"
                      : "rounded-bl-xs border border-border bg-card text-foreground",
                  )}
                >
                  {m.text}
                </div>
              ))}
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendRequestMessage(activeThread.id, chatInput);
                setChatInput("");
              }}
              className="flex items-center gap-2 border-t border-border/70 p-4"
            >
              <Input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Write a follow-up message..."
                className="h-10 rounded-full text-xs"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!chatInput.trim()}
                className="size-10 shrink-0 rounded-full bg-[var(--ac)] text-[var(--ac-ink)]"
              >
                <Send className="size-4" />
              </Button>
            </form>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
