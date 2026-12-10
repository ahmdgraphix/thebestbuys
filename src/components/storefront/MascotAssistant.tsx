import { useEffect, useRef, useState } from "react";
import { RotateCcw, ShoppingBag, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { MessageResponse } from "@/components/ai-elements/message";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { useStorefront } from "@/lib/cart-context";
import {
  MASCOT_CHAT_STORAGE_KEY,
  MASCOT_PROFILES,
  MASCOT_QUICK_PROMPTS,
  createInitialMascotMessages,
  generateMascotReply,
  parseStoredMascotChat,
  type MascotChatMessage,
} from "@/lib/mascot-assistant";
import {
  boyMascot,
  formatINR,
  getProductById,
  getRecipeBundleProducts,
  getRecipeBundleTotal,
  getRecipeById,
  girlMascot,
  type Product,
} from "@/lib/storefront-data";
import { cn } from "@/lib/utils";
import { AnimatedMascot } from "./AnimatedMascot";

type MascotAssistantProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pendingPrompt: string | null;
  onConsumePendingPrompt: () => void;
  onSelectProduct: (product: Product) => void;
};

export function MascotAssistant({
  open,
  onOpenChange,
  pendingPrompt,
  onConsumePendingPrompt,
  onSelectProduct,
}: MascotAssistantProps) {
  const { addItem } = useStorefront();
  const [messages, setMessages] = useState<MascotChatMessage[]>(createInitialMascotMessages);
  const [hydrated, setHydrated] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem(MASCOT_CHAT_STORAGE_KEY);
    if (saved) {
      setMessages(parseStoredMascotChat(saved));
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(MASCOT_CHAT_STORAGE_KEY, JSON.stringify(messages));
  }, [messages, hydrated]);

  useEffect(() => {
    if (open) {
      scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, open]);

  const sendMessageText = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: MascotChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      createdAt: new Date().toISOString(),
    };

    const replyData = generateMascotReply(trimmed);
    const assistantMsg: MascotChatMessage = {
      ...replyData,
      id: `a-${Date.now() + 1}`,
      createdAt: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);
  };

  useEffect(() => {
    if (open && pendingPrompt && hydrated) {
      sendMessageText(pendingPrompt);
      onConsumePendingPrompt();
    }
  }, [open, pendingPrompt, hydrated, onConsumePendingPrompt]);

  const handleResetChat = () => {
    const initial = createInitialMascotMessages();
    setMessages(initial);
    toast.info("Started a fresh mascot conversation");
  };

  return (
    <>
      {/* Floating Mascot Launcher */}
      <button
        type="button"
        onClick={() => onOpenChange(true)}
        aria-label="Open Best Buys Mascot Recipe & Shopping Assistant"
        className="fixed bottom-4 right-4 z-40 flex items-center gap-2 rounded-full border border-primary/25 bg-card p-1.5 shadow-lg transition-transform hover:scale-105 sm:bottom-5 sm:right-5 sm:gap-2.5 sm:py-2 sm:pl-2 sm:pr-4"
      >
        <AnimatedMascot character="both" variant="sticker" mood="wave" size="sm" />
        <div className="hidden text-left sm:block">
          <p className="text-xs font-bold text-foreground">Ask Kadal &amp; Joiz</p>
          <p className="text-[10px] font-medium text-muted-foreground">Recipes &amp; Cut Picks</p>
        </div>
        <Sparkles className="hidden size-4 text-accent sm:inline" />
      </button>

      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent className="flex w-full flex-col p-0 sm:max-w-lg">
          <SheetHeader className="border-b border-border/70 bg-secondary/40 px-5 py-4">
            <div className="flex items-center justify-between pr-6">
              <div className="flex items-center gap-3">
                <AnimatedMascot character="both" variant="sticker" mood="bounce" size="sm" />
                <div>
                  <SheetTitle className="font-[family-name:var(--font-display)] text-lg font-bold">
                    Kadal &amp; Joiz Assistant
                  </SheetTitle>
                  <SheetDescription className="text-xs">
                    One ongoing recipe &amp; shopping chat saved only in this browser
                  </SheetDescription>
                </div>
              </div>

              <Button
                type="button"
                size="icon-sm"
                variant="ghost"
                onClick={handleResetChat}
                title="Reset conversation"
                aria-label="Reset conversation"
                className="rounded-full"
              >
                <RotateCcw className="size-4" />
              </Button>
            </div>
          </SheetHeader>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.map((msg) => {
              const isUser = msg.role === "user";
              const speaker = msg.speaker ?? "joiz";
              const profile = MASCOT_PROFILES[speaker];
              const avatar = speaker === "kadal" ? boyMascot : girlMascot;

              const suggestedProducts = (msg.productIds ?? []).flatMap((id) => {
                const p = getProductById(id);
                return p ? [p] : [];
              });
              const suggestedRecipes = (msg.recipeIds ?? []).flatMap((id) => {
                const r = getRecipeById(id);
                return r ? [r] : [];
              });

              return (
                <div
                  key={msg.id}
                  className={cn("flex gap-2.5", isUser ? "justify-end" : "justify-start")}
                >
                  {!isUser && (
                    <img
                      src={avatar}
                      alt={profile.name}
                      className="mt-0.5 size-8 shrink-0 rounded-full border border-border bg-secondary object-cover"
                    />
                  )}

                  <div
                    className={cn(
                      "max-w-[85%] space-y-2.5 rounded-2xl px-4 py-3 text-sm",
                      isUser
                        ? "bg-primary text-primary-foreground"
                        : "border border-border/80 bg-card text-foreground shadow-2xs",
                    )}
                  >
                    {!isUser && (
                      <p className="text-[11px] font-bold text-primary">
                        {profile.name} •{" "}
                        <span className="font-medium text-muted-foreground">{profile.title}</span>
                      </p>
                    )}

                    <div className="prose-sm max-w-none leading-relaxed">
                      {isUser ? (
                        <p>{msg.text}</p>
                      ) : (
                        <MessageResponse>{msg.text}</MessageResponse>
                      )}
                    </div>

                    {!isUser && suggestedRecipes.length > 0 && (
                      <div className="space-y-2 pt-1">
                        {suggestedRecipes.map((recipe) => {
                          const bundleProducts = getRecipeBundleProducts(recipe);
                          const total = getRecipeBundleTotal(recipe);
                          return (
                            <div
                              key={recipe.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-border bg-secondary/55 p-2.5 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="truncate font-bold text-foreground">{recipe.title}</p>
                                <p className="text-[11px] text-muted-foreground">
                                  {recipe.time} • {bundleProducts.length} items • {formatINR(total)}
                                </p>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => {
                                  for (const p of bundleProducts) {
                                    addItem(p, p.cuts[0] ?? p.unit, 1);
                                  }
                                  toast.success(`Added ${recipe.title} bundle`);
                                }}
                                className="shrink-0 gap-1 rounded-full bg-accent px-3 text-[11px] font-semibold text-accent-foreground hover:bg-accent/90"
                              >
                                <ShoppingBag className="size-3" />
                                Add Bundle
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {!isUser && suggestedProducts.length > 0 && (
                      <div className="grid gap-2 pt-1">
                        {suggestedProducts.map((product) => (
                          <div
                            key={product.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-border/80 bg-background p-2 text-xs"
                          >
                            <button
                              type="button"
                              onClick={() => onSelectProduct(product)}
                              className="flex min-w-0 flex-1 items-center gap-2 text-left"
                            >
                              <img
                                src={product.image}
                                alt={product.name}
                                className="size-9 shrink-0 rounded-lg object-cover"
                              />
                              <div className="min-w-0">
                                <p className="truncate font-bold text-foreground hover:text-primary">
                                  {product.name}
                                </p>
                                <p className="truncate text-[11px] text-muted-foreground">
                                  {formatINR(product.basePrice)} • {product.cuts[0] ?? product.unit}
                                </p>
                              </div>
                            </button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                addItem(product, product.cuts[0] ?? product.unit, 1);
                                toast.success(`Added ${product.name}`);
                              }}
                              className="shrink-0 rounded-full px-3 text-[11px] font-semibold"
                            >
                              + Add
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
            <div ref={scrollEndRef} />
          </div>

          <div className="border-t border-border/70 bg-background p-4">
            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
              Choose a quick question for Kadal &amp; Joiz
            </p>
            <div className="flex flex-wrap gap-1.5">
              {MASCOT_QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessageText(prompt)}
                  className="rounded-full border border-border bg-secondary/60 px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-secondary"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
