import { Link } from "@tanstack/react-router";
import { brandLogo, storeCategories, type StoreCategory } from "@/lib/storefront-data";
import { AnimatedMascot } from "./AnimatedMascot";

type StoreFooterProps = {
  onSelectCategory: (category: StoreCategory) => void;
};

export function StoreFooter({ onSelectCategory }: StoreFooterProps) {
  return (
    <footer className="border-t border-border/80 bg-card py-10">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2.5">
            <img
              src={brandLogo}
              alt="Best Buys logo"
              className="h-9 w-auto object-contain [filter:drop-shadow(0_4px_8px_rgba(14,43,51,0.16))]"
            />
            <span className="font-[family-name:var(--font-display)] text-lg font-bold text-foreground">
              Best Buys
            </span>
          </div>
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-muted-foreground">
            Fresh Chennai coastal seafood, Joiz pickles &amp; masalas, Graina cold-pressed oils, and
            Petros kitchen appliances—paired with mascot-led recipe guidance.
          </p>
          <div className="mt-4">
            <AnimatedMascot
              character="both"
              variant="pill"
              mood="float"
              size="sm"
              label="Kadal & Joiz • Always Fresh"
            />
          </div>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-foreground">Categories</p>
          <ul className="mt-3 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
            {storeCategories.map((cat) => (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(cat.id)}
                  className="hover:text-primary"
                >
                  {cat.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-foreground">
            Browser-First Demo
          </p>
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Your shopping cart and Kadal &amp; Joiz conversation are saved locally in this browser.
            Manage live products, orders, coupons, and storefront settings anytime from the Admin
            Portal.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link
              to="/portals"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ac)] bg-[var(--ac)] px-3.5 py-1.5 text-xs font-bold text-[var(--ac-ink)] transition-opacity hover:opacity-90"
            >
              All Portals Hub →
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--ac-line)] bg-[var(--ac-soft)] px-3.5 py-1.5 text-xs font-bold text-[var(--ac-deep)] transition-colors hover:bg-[var(--ac)] hover:text-[var(--ac-ink)]"
            >
              Admin &amp; Ops Command →
            </Link>
            <Link
              to="/fisherman"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ac-line)] bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[var(--ac)]"
            >
              Fisherman App
            </Link>
            <Link
              to="/harbor"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ac-line)] bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[var(--ac)]"
            >
              Harbor Hub Tablet
            </Link>
            <Link
              to="/logistics"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--ac-line)] bg-card px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:border-[var(--ac)]"
            >
              Logistics Fleet
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
