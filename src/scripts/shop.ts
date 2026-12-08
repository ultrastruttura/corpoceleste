import { isPurchasableStatus } from "../lib/product-status";
import { bindAutoplayVideos } from "./autoplay-video";
import { addItem } from "./cart";
import {
  applyLiveStock,
  catalogInStock,
  catalogIsLowStock,
  catalogProduct,
  catalogSizeInStock,
  hydrateCatalog,
} from "./catalog";
import { bindNav } from "./nav";

const base = import.meta.env.BASE_URL;

/** Browser-safe: do not import data/commerce (pulls gray-matter → Buffer). */
function commerceApiBase() {
  return (document.documentElement.dataset.api || "").replace(/\/$/, "");
}

function lowStockThreshold() {
  const n = Number(document.documentElement.dataset.lowStockThreshold);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 5;
}

/** Reflect live stock on product-page size radios (SSR HTML is build-time). */
function syncProductSizeUi() {
  document.querySelectorAll<HTMLFormElement>("[data-add-form]").forEach((form) => {
    const id = String(form.querySelector<HTMLInputElement>('input[name="id"]')?.value || "");
    const p = catalogProduct(id);
    if (!p) return;
    const radios = [
      ...form.querySelectorAll<HTMLInputElement>('input[type="radio"][name="size"]'),
    ];
    let needReselect = false;
    for (const input of radios) {
      const available = catalogSizeInStock(p, input.value);
      input.disabled = !available;
      const label = input.closest("label");
      label?.classList.toggle("is-oos", !available);
      if (label) label.hidden = false;
      if (!available && input.checked) {
        input.checked = false;
        needReselect = true;
      }
    }
    if (needReselect) {
      const next = radios.find((r) => !r.disabled);
      if (next) next.checked = true;
    }
  });
}

/** Home/shop cards: sold / low-stock / preorder badges from live totals. */
function syncProductCardUi() {
  const threshold = lowStockThreshold();
  const root = document.documentElement.dataset;
  const soldLabel = root.badgeSold || "Esaurito";
  const lowLabel = root.badgeLowStock || "In esaurimento";
  const preorderLabel = root.badgePreorder || "Pre-order";

  document.querySelectorAll<HTMLElement>("[data-product-id]").forEach((card) => {
    const id = card.dataset.productId || "";
    const p = catalogProduct(id);
    if (!p) return;

    const sold = !catalogInStock(p);
    const low = !sold && catalogIsLowStock(p, threshold);
    const preorder = p.status === "preorder" && !sold && !low;

    card.classList.toggle("is-sold", sold);
    card.classList.toggle("is-low-stock", low);
    card.classList.toggle("is-preorder", preorder);
    card.dataset.status = p.status;

    const frame = card.querySelector(".card-frame");
    if (!frame) return;
    frame.querySelectorAll(".badge").forEach((el) => el.remove());
    if (sold || low || preorder) {
      const badge = document.createElement("span");
      badge.className = sold ? "badge" : "badge badge--quiet";
      badge.textContent = sold ? soldLabel : low ? lowLabel : preorderLabel;
      frame.insertBefore(badge, frame.firstChild);
    }
  });
}

function syncLiveStockUi() {
  syncProductSizeUi();
  syncProductCardUi();
}

async function refreshLiveStock() {
  const api = commerceApiBase();
  if (!api) return;
  try {
    const res = await fetch(`${api}/api/live-stock`, {
      credentials: "omit",
    });
    if (!res.ok) return;
    const data = (await res.json()) as {
      products?: Array<{
        id: string;
        stock: Record<string, number>;
        status?: string;
        price?: number;
      }>;
    };
    if (data.products?.length) {
      applyLiveStock(data.products);
      syncLiveStockUi();
    }
  } catch {
    /* keep build-time catalog */
  }
}

type CartUi = typeof import("./cart-ui");

let cartUiPromise: Promise<CartUi> | null = null;
let cartBound = false;
let stockSynced = false;

function loadCartUi() {
  if (!cartUiPromise) cartUiPromise = import("./cart-ui");
  return cartUiPromise;
}

async function ensureCartUi() {
  const mod = await loadCartUi();
  if (!cartBound) {
    mod.bindCart();
    cartBound = true;
  }
  return mod;
}

/** cart-ui + live-stock are not needed for first paint / LCP — load after idle. */
async function bootShopChrome() {
  const already = cartBound && stockSynced;
  const mod = await ensureCartUi();
  // Avoid re-render on every drawer tap — that destroys qty/size controls mid-click.
  if (!already) mod.renderCart();
  // Never block cart/checkout UI on live-stock (can take several seconds).
  if (!stockSynced) {
    stockSynced = true;
    void refreshLiveStock().then(() => mod.renderCart());
  }
}

function whenIdle(fn: () => void) {
  const ric = (
    window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    }
  ).requestIdleCallback;
  if (typeof ric === "function") {
    ric(() => fn(), { timeout: 2500 });
  } else {
    window.setTimeout(fn, 1);
  }
}

const NL_POPUP_KEY = "cc-nl-popup-dismissed";
const NL_POPUP_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const NL_POPUP_DELAY_MS = 8000;

function dismissNewsletterPopup() {
  try {
    localStorage.setItem(NL_POPUP_KEY, String(Date.now()));
  } catch {
    /* private mode / blocked storage */
  }
}

function newsletterPopupWasDismissed() {
  try {
    const raw = localStorage.getItem(NL_POPUP_KEY);
    if (!raw) return false;
    const at = Number(raw);
    if (!Number.isFinite(at)) return true;
    return Date.now() - at < NL_POPUP_TTL_MS;
  } catch {
    return false;
  }
}

function isTypingTarget(el: Element | null) {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
  return el.isContentEditable;
}

function bindNewsletterPopup() {
  const popup = document.querySelector<HTMLElement>("[data-nl-popup]");
  const bg = document.querySelector<HTMLElement>("[data-nl-popup-bg]");
  if (!popup || !bg || newsletterPopupWasDismissed()) return;

  let open = false;

  const close = () => {
    if (!open) return;
    open = false;
    popup.hidden = true;
    bg.hidden = true;
    dismissNewsletterPopup();
  };

  let waitingOnDrawer = false;
  let waitingOnTyping = false;
  const show = () => {
    if (open || newsletterPopupWasDismissed()) return;
    const drawer = document.querySelector<HTMLElement>("[data-cart-drawer]");
    if (drawer?.classList.contains("is-open")) {
      if (waitingOnDrawer) return;
      waitingOnDrawer = true;
      const mo = new MutationObserver(() => {
        if (drawer.classList.contains("is-open")) return;
        mo.disconnect();
        waitingOnDrawer = false;
        show();
      });
      mo.observe(drawer, { attributes: true, attributeFilter: ["class"] });
      return;
    }
    // Don't steal caret from footer newsletter / other fields mid-type.
    if (isTypingTarget(document.activeElement)) {
      if (waitingOnTyping) return;
      waitingOnTyping = true;
      const resume = () => {
        window.setTimeout(() => {
          if (isTypingTarget(document.activeElement)) return;
          document.removeEventListener("focusout", resume);
          waitingOnTyping = false;
          show();
        }, 0);
      };
      document.addEventListener("focusout", resume);
      return;
    }
    open = true;
    bg.hidden = false;
    popup.hidden = false;
    popup.querySelector<HTMLButtonElement>("[data-nl-popup-close]")?.focus();
  };

  bg.addEventListener("click", close);
  popup.querySelectorAll("[data-nl-popup-close]").forEach((btn) => {
    btn.addEventListener("click", close);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && open) close();
  });
  // Footer + popup share .newsletter-form — any subscribe dismisses the delay.
  document.querySelectorAll<HTMLFormElement>(".newsletter-form").forEach((form) => {
    form.addEventListener("submit", () => {
      if (open) close();
      else dismissNewsletterPopup();
    });
  });

  window.setTimeout(show, NL_POPUP_DELAY_MS);
}

function bind() {
  hydrateCatalog();
  bindNav();
  bindAutoplayVideos();

  document.querySelectorAll<HTMLFormElement>(".newsletter-form").forEach((form) => {
    const consent = form.querySelector<HTMLInputElement>("[data-newsletter-consent]");
    const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
    if (!consent || !submit) return;
    const sync = () => {
      submit.disabled = !consent.checked;
    };
    consent.addEventListener("change", sync);
    sync();
  });

  document.querySelectorAll<HTMLInputElement>("[data-next-grazie]").forEach((node) => {
    const from = node.getAttribute("data-next-grazie") || "form";
    const prefix = document.documentElement.dataset.localePrefix || "";
    node.value = `${location.origin}${base}${prefix}grazie/?from=${encodeURIComponent(from)}`;
  });

  bindNewsletterPopup();

  document.querySelectorAll<HTMLFormElement>("[data-add-form]").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      void (async () => {
        const fd = new FormData(form);
        const id = String(fd.get("id") || "");
        const p = catalogProduct(id);
        if (!p || !isPurchasableStatus(p.status)) return;
        const ok = addItem({
          id,
          slug: String(fd.get("slug") || id),
          size: String(fd.get("size") || p.sizes[0] || "M"),
          color: String(fd.get("color") || ""),
          print: p.print,
        });
        if (!ok) return;
        const { openCart, renderCart } = await ensureCartUi();
        renderCart();
        openCart();
        void refreshLiveStock().then(() => renderCart());
      })();
    });
  });

  // Prefetch cart UI only when opening the bag or adding — never on drawer controls
  // (+/− / taglie / rimuovi): those pointerdowns used to re-render and cancel the click.
  document.addEventListener(
    "pointerdown",
    (e) => {
      const el = e.target as Element | null;
      if (!el?.closest("[data-open-cart], [data-add-form]")) return;
      void bootShopChrome();
    },
    { capture: true, passive: true },
  );

  // Cart page needs lines ASAP; elsewhere keep cart-ui + live-stock off the LCP path.
  if (document.querySelector("[data-cart-page]")) {
    void bootShopChrome();
  } else {
    whenIdle(() => {
      void bootShopChrome();
    });
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
else bind();
