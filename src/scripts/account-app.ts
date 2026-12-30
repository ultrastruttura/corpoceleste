import { saleTime, unpaidSales } from "../lib/artist-sales";
import {
  apiFetch,
  apiRoot,
  clearSession,
  el,
  money,
  onSessionBroadcast,
  setMsg,
  setSession,
} from "./account-api";

type User = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "artist";
  artist_slug: string | null;
};

type DealSettlement = {
  id: string;
  deal_id?: string | null;
  period: string;
  amount: number;
  note: string;
  paid_at: string;
};

type DealSummary = {
  deal: {
    id: string;
    user_id: string;
    product_id: string;
    product_title: string;
    unit_price: number;
    planned_qty: number;
    artist_share_pct: number;
    vat_rate_pct: number;
    active: boolean;
    notes: string;
    costs: Array<{ id: string; label: string; amount: number; per_unit: boolean }>;
  };
  sales: Array<{
    id: string;
    qty: number;
    unit_price: number;
    size: string;
    source: string;
    external_id?: string | null;
    sold_at: string;
  }>;
  soldQty: number;
  gross: number;
  vat: number;
  costsTotal: number;
  profit: number;
  artistDue: number;
  studioShare: number;
  /** Artist share if 100% of planned qty sells. */
  artistDuePlanned: number;
  /** Artist share on sales since last "Paga artista". */
  artistDueUnsettled: number;
  dealSettlements: DealSettlement[];
  dealPaidTotal: number;
  remaining: number;
};

type Dashboard = {
  deals: DealSummary[];
  settlements: DealSettlement[];
  artistDueTotal: number;
  paidTotal: number;
  outstanding: number;
};

type PeriodFilter = { month?: string; from?: string; to?: string };

function euroLocal(n: number) {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function currentMonth() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

/** Month key YYYY-MM from settlement (supports legacy period=YYYY-MM). */
function settlementMonth(s: { period: string; paid_at: string }) {
  if (/^\d{4}-\d{2}-\d{2}/.test(s.period)) return s.period.slice(0, 7);
  if (/^\d{4}-\d{2}$/.test(s.period)) return s.period;
  return s.paid_at.slice(0, 7);
}

function settlementDay(s: { period: string; paid_at: string }) {
  if (/^\d{4}-\d{2}-\d{2}/.test(s.period)) return s.period.slice(0, 10);
  return s.paid_at.slice(0, 10);
}

function formatMonthLabel(yyyyMm: string) {
  const [y, m] = yyyyMm.split("-").map(Number);
  if (!y || !m) return yyyyMm;
  return new Date(y, m - 1, 1).toLocaleDateString("it-IT", {
    month: "long",
    year: "numeric",
  });
}

function formatDayLabel(isoDay: string) {
  const [y, m, d] = isoDay.split("-").map(Number);
  if (!y || !m || !d) return isoDay;
  return new Date(y, m - 1, d).toLocaleDateString("it-IT", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function inRange(isoDay: string, filter: PeriodFilter) {
  const day = isoDay.slice(0, 10);
  if (filter.month) return day.startsWith(filter.month);
  if (filter.from && day < filter.from) return false;
  if (filter.to && day > filter.to) return false;
  return true;
}

const DEFAULT_COST_LABELS = ["Maglie", "Telai", "Inchiostri", "Postazione"];

/** Batch cost lines for display/edit: per-unit rows shown as total over planned_qty. */
function batchCostView(deal: DealSummary["deal"]) {
  const planned = Math.max(1, Math.floor(deal.planned_qty));
  const lines = deal.costs
    .map((c) => ({
      label: c.label.trim() || "Costo",
      amount: euroLocal(c.per_unit ? c.amount * planned : c.amount),
    }))
    .filter((c) => c.amount > 0);
  const total = euroLocal(lines.reduce((s, c) => s + c.amount, 0));
  const perShirt = euroLocal(total / planned);
  return { lines, total, perShirt, planned };
}

function shareFromSales(
  deal: DealSummary["deal"],
  sales: DealSummary["sales"],
) {
  const planned = Math.max(1, Math.floor(deal.planned_qty));
  const soldQty = sales.reduce((s, x) => s + x.qty, 0);
  const gross = euroLocal(sales.reduce((s, x) => s + x.qty * x.unit_price, 0));
  const vat = euroLocal((gross * deal.vat_rate_pct) / 100);
  let variable = 0;
  let fixedTotal = 0;
  for (const c of deal.costs) {
    if (c.per_unit) variable += c.amount * soldQty;
    else fixedTotal += c.amount;
  }
  variable = euroLocal(variable);
  fixedTotal = euroLocal(fixedTotal);
  const fixedAllocated = euroLocal((fixedTotal / planned) * soldQty);
  const costsTotal = euroLocal(variable + fixedAllocated);
  const profit = euroLocal(gross - vat - costsTotal);
  const artistDue = euroLocal((profit * deal.artist_share_pct) / 100);
  const studioShare = euroLocal(profit - artistDue);
  return { soldQty, gross, vat, costsTotal, profit, artistDue, studioShare };
}

function plannedDueLocal(deal: DealSummary["deal"]) {
  return shareFromSales(deal, [
    { id: "", qty: Math.max(1, Math.floor(deal.planned_qty)), unit_price: deal.unit_price, size: "", source: "", sold_at: "" },
  ]).artistDue;
}

function enrichDealLocal(
  deal: DealSummary["deal"],
  sales: DealSummary["sales"],
  settlements: DealSettlement[],
): Pick<
  DealSummary,
  | "soldQty"
  | "gross"
  | "vat"
  | "costsTotal"
  | "profit"
  | "artistDue"
  | "studioShare"
  | "artistDuePlanned"
  | "artistDueUnsettled"
  | "dealSettlements"
  | "dealPaidTotal"
  | "remaining"
> {
  const share = shareFromSales(deal, sales);
  const artistDuePlanned = plannedDueLocal(deal);
  const dealSettlements = settlements
    .filter((s) => s.deal_id === deal.id)
    .slice()
    .sort((a, b) => saleTime(b.paid_at) - saleTime(a.paid_at));
  const unsettledSales = unpaidSales(sales, dealSettlements);
  const unsettled = shareFromSales(deal, unsettledSales);
  const dealPaidTotal = euroLocal(
    dealSettlements.reduce((sum, s) => sum + s.amount, 0),
  );
  return {
    ...share,
    artistDuePlanned,
    artistDueUnsettled: unsettled.artistDue,
    dealSettlements,
    dealPaidTotal,
    remaining: euroLocal(artistDuePlanned - dealPaidTotal),
  };
}

function filterDashboard(dash: Dashboard, filter: PeriodFilter): Dashboard {
  if (!filter.month && !filter.from && !filter.to) return dash;
  const settlements = dash.settlements.filter((s) => {
    if (filter.month) return settlementMonth(s) === filter.month;
    return inRange(settlementDay(s), filter);
  });
  const deals = dash.deals.map((d) => {
    const sales = d.sales.filter((s) => inRange(s.sold_at, filter));
    return {
      ...d,
      sales,
      ...enrichDealLocal(d.deal, sales, d.dealSettlements || []),
    };
  });
  const artistDueTotal = euroLocal(
    deals.reduce((s, x) => s + (x.artistDuePlanned ?? plannedDueLocal(x.deal)), 0),
  );
  const paidTotal = euroLocal(settlements.reduce((s, x) => s + x.amount, 0));
  return {
    deals,
    settlements,
    artistDueTotal,
    paidTotal,
    outstanding: euroLocal(artistDueTotal - paidTotal),
  };
}

type AdminRoute =
  | { name: "artists" }
  | { name: "artist"; id: string }
  | { name: "orders" }
  | { name: "stock" }
  | { name: "newsletter" }
  | { name: "settings" };

type StockSizeRow = { size: string; tina: number; live: number; sold: number };
type StockProduct = {
  id: string;
  title: string;
  status: string;
  artistSlug: string;
  tinaTotal: number;
  liveTotal: number;
  sizes: StockSizeRow[];
};

type ShopOrder = {
  id: string;
  external_id: string;
  source: "paypal" | "bank";
  status: "nuovo" | "evaso";
  number: string;
  pieces: number;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: string;
  ship_country: string;
  ship_zip: string;
  merchandise: number;
  shipping: number;
  total: number;
  lines: Array<{
    id?: string;
    title: string;
    size: string;
    qty: number;
    unitPrice: number;
    lineTotal: number;
  }>;
  packlink_ref: string;
  notes: string;
  paid_at: string | null;
  created_at: string;
};

const root = document.querySelector<HTMLElement>("[data-account-root]");
const app = document.querySelector<HTMLElement>("[data-account-app]");
if (!root || !app) {
  // not on account page
} else {
  const base = apiRoot(root);
  onSessionBroadcast(() => {
    void boot();
  });
  boot();

  async function boot() {
    if (!base) {
      app!.innerHTML = "";
      app!.append(el("p", "lede", "API non configurata."));
      return;
    }
    try {
      const data = (await apiFetch(base, "auth", {
        method: "POST",
        body: JSON.stringify({ action: "bootstrap" }),
      })) as {
        user: User | null;
        mailConfigured?: boolean;
        portalAdminEmail?: string | null;
        shell?: {
          users: User[];
          deals: DealSummary[];
          paidTotals: Record<string, number>;
        };
        dashboard?: Dashboard;
      };
      if (!data.user) {
        clearSession();
        renderLogin();
        return;
      }
      setSession();
      if (data.user.role === "admin") {
        if (data.shell) {
          adminShellCache = {
            users: data.shell.users,
            deals: data.shell.deals,
            paidTotals: data.shell.paidTotals || {},
            mailConfigured: data.mailConfigured,
            portalAdminEmail: data.portalAdminEmail,
            fetchedAt: Date.now(),
          };
        }
        await renderAdmin(data.user, {
          mailConfigured: data.mailConfigured,
          portalAdminEmail: data.portalAdminEmail,
        });
      } else await renderArtist(data.user, data.dashboard);
    } catch {
      clearSession();
      renderLogin();
    }
  }

  function renderLogin() {
    root!.classList.remove("account-page--admin");
    const title = document.querySelector(".account-page > h1");
    if (title) title.textContent = "Area personale";
    app!.innerHTML = "";
    app!.append(
      el(
        "p",
        "lede",
        "Inserisci la mail con cui ti ho comunicato la registrazione. Non è un invito: se non sei già in elenco non arriva nessuna mail.",
      ),
    );
    const form = el("form", "account-form account-login") as HTMLFormElement;
    const emailLabel = el("label", "account-login-field");
    emailLabel.append(el("span", "", "La tua email"));
    const emailInput = document.createElement("input");
    emailInput.type = "email";
    emailInput.name = "email";
    emailInput.required = true;
    emailInput.autocomplete = "email";
    emailInput.placeholder = "Your e-mail here";
    emailLabel.append(emailInput);
    const submitBtn = el("button", "btn", "Invia link di accesso") as HTMLButtonElement;
    submitBtn.type = "submit";
    const msgEl = el("p", "account-msg") as HTMLParagraphElement;
    msgEl.hidden = true;
    msgEl.setAttribute("data-msg", "");
    form.append(emailLabel, submitBtn, msgEl);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = form.querySelector<HTMLElement>("[data-msg]")!;
      const btn = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
      msg.hidden = false;
      msg.textContent = "Accesso…";
      btn.disabled = true;
      const email = new FormData(form).get("email") as string;
      try {
        const data = (await apiFetch(base, "auth", {
          method: "POST",
          body: JSON.stringify({ action: "login", email }),
        })) as {
          message?: string;
          emailed?: boolean;
          instant?: boolean;
          session?: string;
          user?: User;
          devLink?: string;
        };
        if (data.instant && data.session && data.user) {
          setSession(data.session);
          if (data.user.role === "admin") await renderAdmin(data.user);
          else await renderArtist(data.user);
          return;
        }
        if (data.devLink) {
          setMsg(msg, data.message || "Mail non inviata (dev).", {
            href: data.devLink,
            label: "Apri link",
          });
        } else if (data.emailed === false) {
          setMsg(
            msg,
            data.message ||
              "Invio mail fallito. Su Vercel controlla RESEND_API_KEY e MAIL_FROM (dominio verificato su Resend).",
          );
        } else {
          setMsg(msg, data.message || "Controlla la posta: ti abbiamo inviato il link.");
        }
      } catch (err) {
        const text =
          err instanceof TypeError && /fetch/i.test(String(err.message))
            ? "Connessione all’API fallita (spesso deploy in corso o crash server). Riprova tra un minuto."
            : err instanceof Error
              ? err.message
              : "Errore";
        setMsg(msg, text);
      } finally {
        btn.disabled = false;
      }
    });
    app!.append(form);
  }

  function toolbar(user: User) {
    const bar = el("div", "account-toolbar");
    const role = user.role === "admin" ? "admin" : "artista";
    const who = el("p", "account-who");
    who.append(
      el("strong", "", user.name || user.email),
      document.createTextNode(` · ${role}`),
    );
    if (user.name && user.email) {
      who.append(el("small", "account-who__email", user.email));
    }
    const out = el("button", "account-linkish", "Esci") as HTMLButtonElement;
    out.type = "button";
    out.addEventListener("click", async () => {
      try {
        await apiFetch(base, "auth", { method: "POST", body: JSON.stringify({ action: "logout" }) });
      } catch {
        /* ignore */
      }
      clearSession();
      renderLogin();
    });
    bar.append(who, out);
    return bar;
  }

  function metrics(rows: Array<[string, string]>) {
    const box = el("div", "account-metrics");
    for (const [k, v] of rows) {
      const row = el("div", "account-metric");
      row.append(el("span", "account-metric__label", k), el("span", "account-metric__value", v));
      box.append(row);
    }
    return box;
  }

  function settlementsByMonth(
    list: Dashboard["settlements"],
    opts?: { onUndo?: (id: string) => void },
  ) {
    const host = el("div", "account-settlements");
    const groups = new Map<string, Dashboard["settlements"]>();
    for (const s of list) {
      const key = settlementMonth(s);
      const arr = groups.get(key) || [];
      arr.push(s);
      groups.set(key, arr);
    }
    const months = [...groups.keys()].sort((a, b) => b.localeCompare(a));
    for (const month of months) {
      const items = (groups.get(month) || []).slice().sort((a, b) =>
        settlementDay(b).localeCompare(settlementDay(a)),
      );
      const monthTotal = euroLocal(items.reduce((sum, x) => sum + x.amount, 0));
      const head = el("div", "account-settlements__month");
      head.append(
        el("h4", "", formatMonthLabel(month)),
        el("span", "account-settlements__total", money(monthTotal)),
      );
      host.append(head);
      const ul = el("ul", "account-list");
      for (const s of items) {
        const li = el("li", "account-row");
        li.append(
          document.createTextNode(
            `${formatDayLabel(settlementDay(s))} · ${money(s.amount)}${s.note ? ` · ${s.note}` : ""}`,
          ),
        );
        if (opts?.onUndo) {
          const undo = el("button", "account-linkish", "Annulla") as HTMLButtonElement;
          undo.type = "button";
          undo.addEventListener("click", () => opts.onUndo!(s.id));
          li.append(undo);
        }
        ul.append(li);
      }
      host.append(ul);
    }
    return host;
  }

  function periodFilterBar(
    initial: PeriodFilter,
    onChange: (next: PeriodFilter) => void,
    opts?: {
      status?: {
        value: string;
        options: Array<{ value: string; label: string }>;
        onChange: (value: string) => void;
      };
    },
  ) {
    const bar = el("div", "account-filters");
    const toolbar = el("div", "account-filters__toolbar");

    const presets = el("div", "account-filters__group");
    presets.append(el("span", "account-filters__label", "Periodo"));
    const chipRow = el("div", "account-filters__chips");
    const chipMonth = el("button", "account-chip", "Questo mese") as HTMLButtonElement;
    chipMonth.type = "button";
    chipMonth.dataset.preset = "month";
    const chipAll = el("button", "account-chip", "Tutto") as HTMLButtonElement;
    chipAll.type = "button";
    chipAll.dataset.preset = "all";
    chipRow.append(chipMonth, chipAll);
    presets.append(chipRow);
    toolbar.append(presets);

    if (opts?.status) {
      const statusGroup = el("div", "account-filters__group");
      statusGroup.append(el("span", "account-filters__label", "Stato"));
      const statusChips = el("div", "account-filters__chips");
      for (const opt of opts.status.options) {
        const chip = el("button", "account-chip", opt.label) as HTMLButtonElement;
        chip.type = "button";
        chip.dataset.status = opt.value;
        if (opt.value === opts.status.value) chip.classList.add("is-active");
        chip.addEventListener("click", () => {
          statusChips.querySelectorAll(".account-chip").forEach((c) => c.classList.remove("is-active"));
          chip.classList.add("is-active");
          opts.status!.onChange(opt.value);
        });
        statusChips.append(chip);
      }
      statusGroup.append(statusChips);
      toolbar.append(statusGroup);
    }

    const fields = el("div", "account-filters__fields");
    const mkField = (name: string, label: string, type: string, value: string) => {
      const wrap = el("label", "account-filters__field");
      wrap.append(el("span", "account-filters__label", label));
      const shell = el("div", "account-filters__shell");
      const input = document.createElement("input");
      input.type = type;
      input.name = name;
      input.value = value;
      input.className = "account-filters__control";
      shell.append(input);
      wrap.append(shell);
      return wrap;
    };

    fields.append(
      mkField("month", "Mese", "month", initial.month || ""),
      mkField("from", "Da", "date", initial.from || ""),
      mkField("to", "A", "date", initial.to || ""),
    );

    bar.append(toolbar, fields);

    const month = () => bar.querySelector<HTMLInputElement>('[name="month"]')!;
    const from = () => bar.querySelector<HTMLInputElement>('[name="from"]')!;
    const to = () => bar.querySelector<HTMLInputElement>('[name="to"]')!;

    const syncChips = () => {
      const m = month().value;
      const hasRange = Boolean(from().value || to().value);
      chipMonth.classList.toggle("is-active", Boolean(m) && m === currentMonth() && !hasRange);
      chipAll.classList.toggle("is-active", !m && !hasRange);
    };

    const emit = () => {
      onChange({
        month: month().value || undefined,
        from: from().value || undefined,
        to: to().value || undefined,
      });
      syncChips();
    };

    month().addEventListener("change", () => {
      if (month().value) {
        from().value = "";
        to().value = "";
      }
      emit();
    });
    from().addEventListener("change", () => {
      if (from().value || to().value) month().value = "";
      emit();
    });
    to().addEventListener("change", () => {
      if (from().value || to().value) month().value = "";
      emit();
    });

    chipMonth.addEventListener("click", () => {
      const m = currentMonth();
      month().value = m;
      from().value = "";
      to().value = "";
      emit();
    });
    chipAll.addEventListener("click", () => {
      month().value = "";
      from().value = "";
      to().value = "";
      emit();
    });

    syncChips();
    return bar;
  }

  function orderRef(sale: DealSummary["sales"][number]) {
    if (sale.external_id) {
      const head = sale.external_id.split(":")[0];
      return head.length > 14 ? `${head.slice(0, 12)}…` : head;
    }
    return sale.id.replace(/^sale_/, "").slice(0, 10);
  }

  function sourceLabel(source: string) {
    if (source === "paypal") return "PayPal";
    if (source === "bank") return "Bonifico";
    if (source === "manual") return "Manuale";
    return source;
  }

  function dealBlock(
    s: DealSummary,
    opts?: {
      adminHints?: boolean;
      onPayArtist?: () => void | Promise<void>;
      onUndoSettlement?: (id: string) => void | Promise<void>;
    },
  ) {
    const adminHints = Boolean(opts?.adminHints);
    const planned = s.artistDuePlanned ?? plannedDueLocal(s.deal);
    const unsettled = s.artistDueUnsettled ?? s.artistDue;
    const paidEntries = s.dealSettlements || [];
    const remaining =
      s.remaining ??
      euroLocal(planned - euroLocal(paidEntries.reduce((sum, x) => sum + x.amount, 0)));

    const box = el("article", "account-deal");
    const costs = batchCostView(s.deal);
    box.append(
      el("h3", "", s.deal.product_title || s.deal.product_id),
      el(
        "p",
        "account-meta",
        [
          `${s.soldQty}/${s.deal.planned_qty} pezzi`,
          `${money(s.deal.unit_price)} / pezzo`,
          costs.perShirt > 0 ? `costo ${money(costs.perShirt)} / pezzo` : "",
          `IVA ${s.deal.vat_rate_pct}%`,
          `${s.deal.artist_share_pct}% artista`,
        ]
          .filter(Boolean)
          .join(" · "),
      ),
    );

    if (costs.lines.length) {
      const costi = el("div", "account-deal-costs");
      costi.append(el("h4", "", "Costi produzione"));
      const list = el("div", "account-metrics");
      for (const line of costs.lines) {
        const row = el("div", "account-metric");
        row.append(
          el("span", "account-metric__label", line.label),
          el("span", "account-metric__value", money(line.amount)),
        );
        list.append(row);
      }
      const tot = el("div", "account-metric");
      tot.append(
        el("span", "account-metric__label", "Costo totale"),
        el("span", "account-metric__value account-table__emphasis", money(costs.total)),
      );
      list.append(tot);
      const per = el("div", "account-metric");
      per.append(
        el("span", "account-metric__label", `Costo a maglietta (${costs.planned} pezzi)`),
        el("span", "account-metric__value", money(costs.perShirt)),
      );
      list.append(per);
      costi.append(list);
      box.append(costi);
    }

    const orders = el("div", "account-sales");
    orders.append(el("h4", "", "Ordini di questo deal"));
    if (!s.sales.length) {
      orders.append(
        el(
          "p",
          "account-lede",
          adminHints
            ? "Nessun ordine ancora. PayPal entra da solo; i bonifici si registrano con «Registra» qui sotto."
            : "Nessun ordine ancora.",
        ),
      );
    } else {
      const table = el("div", "account-table account-sales-table");
      const head = el("div", "account-table__head");
      for (const label of ["Data", "N°", "Qtà", "Taglia", "Totale", "Fonte"]) {
        head.append(el("span", "", label));
      }
      table.append(head);
      for (const sale of s.sales.slice(0, 80)) {
        const row = el("div", "account-table__row");
        const total = euroLocal(sale.qty * sale.unit_price);
        const ref = el("span", "account-table__num", orderRef(sale));
        ref.title = sale.external_id || sale.id;
        row.append(
          el("span", "", sale.sold_at.slice(0, 10)),
          ref,
          el("span", "account-table__num", String(sale.qty)),
          el("span", "", sale.size || "—"),
          el("span", "account-table__num", money(total)),
          el("span", "", sourceLabel(sale.source)),
        );
        table.append(row);
      }
      orders.append(table);
    }
    box.append(orders);

    box.append(el("h4", "", "Conti di questo deal"));
    const conti = el("div", "account-metrics account-deal-conti");

    const rowTotale = el("div", "account-metric");
    rowTotale.append(
      el("span", "account-metric__label", "Totale dovuto"),
      el("span", "account-metric__value", money(planned)),
    );
    conti.append(rowTotale);

    const rowVenduto = el("div", "account-metric account-metric--with-action");
    const vendutoLabel = el("span", "account-metric__label", "Venduto fino ad ora");
    const vendutoRight = el("span", "account-metric__value-wrap");
    vendutoRight.append(el("span", "account-metric__value", money(unsettled)));
    if (opts?.onPayArtist) {
      const payBtn = el("button", "account-linkish", "Paga artista") as HTMLButtonElement;
      payBtn.type = "button";
      payBtn.disabled = unsettled <= 0;
      payBtn.title =
        unsettled <= 0
          ? "Niente da saldare: aspetta nuovi ordini"
          : `Registra saldo di ${money(unsettled)} e azzera «Venduto fino ad ora»`;
      payBtn.addEventListener("click", async () => {
        if (unsettled <= 0) return;
        if (
          !confirm(
            `Pagare l’artista ${money(unsettled)} per «${s.deal.product_title || s.deal.product_id}»?\nVerrà registrato in «Saldato in data» e il conteggio ripartirà dagli ordini successivi.`,
          )
        ) {
          return;
        }
        await opts.onPayArtist!();
      });
      vendutoRight.append(payBtn);
    }
    rowVenduto.append(vendutoLabel, vendutoRight);
    conti.append(rowVenduto);

    if (paidEntries.length) {
      for (const entry of paidEntries) {
        const row = el("div", "account-metric");
        const label = `Saldato in data ${formatDayLabel(settlementDay(entry))}`;
        const valueWrap = el("span", "account-metric__value-wrap");
        valueWrap.append(el("span", "account-metric__value", money(entry.amount)));
        if (opts?.onUndoSettlement) {
          const undo = el("button", "account-linkish", "Annulla") as HTMLButtonElement;
          undo.type = "button";
          undo.addEventListener("click", () => opts.onUndoSettlement!(entry.id));
          valueWrap.append(undo);
        }
        row.append(el("span", "account-metric__label", label), valueWrap);
        conti.append(row);
      }
    } else {
      const row = el("div", "account-metric");
      row.append(
        el("span", "account-metric__label", "Saldato"),
        el("span", "account-metric__value", money(0)),
      );
      conti.append(row);
    }

    const rowRemain = el("div", "account-metric");
    rowRemain.append(
      el("span", "account-metric__label", "Rimanente"),
      el("span", "account-metric__value account-table__emphasis", money(remaining)),
    );
    conti.append(rowRemain);

    box.append(conti);
    return box;
  }

  async function renderStockPanel(
    mount: HTMLElement,
    opts?: { title?: string; lede?: string },
  ) {
    mount.append(
      el("h2", "account-section-title", opts?.title ?? "Magazzino"),
      el(
        "p",
        "account-lede",
        opts?.lede ??
          "Tina = pezzi caricati a catalogo. Live = disponibili dopo ordini e hold PayPal. Venduti ≈ Tina − Live.",
      ),
    );
    const msg = el("p", "account-msg");
    msg.hidden = true;
    mount.append(msg);

    const host = el("div", "account-stock");
    mount.append(host);

    let data: { products: StockProduct[] };
    try {
      data = (await apiFetch(base, "stock")) as { products: StockProduct[] };
    } catch (err) {
      setMsg(msg, err instanceof Error ? err.message : "Errore caricamento magazzino");
      return;
    }

    if (!data.products.length) {
      host.append(el("p", "account-lede", "Nessun prodotto in magazzino per questo profilo."));
      return;
    }

    const totals = data.products.reduce(
      (acc, p) => {
        acc.tina += p.tinaTotal;
        acc.live += p.liveTotal;
        return acc;
      },
      { tina: 0, live: 0 },
    );
    host.append(
      metrics([
        ["Tina (catalogo)", String(totals.tina)],
        ["Live (disponibili)", String(totals.live)],
        ["Venduti / riservati", String(Math.max(0, totals.tina - totals.live))],
      ]),
    );

    for (const p of data.products) {
      const block = el("section", "account-stock-product");
      const head = el("div", "account-stock-product__head");
      const title = el("strong", "", p.title);
      const meta = el(
        "small",
        "account-stock-product__meta",
        [
          p.status,
          p.artistSlug ? `artista: ${p.artistSlug}` : "",
          `Tina ${p.tinaTotal} · Live ${p.liveTotal}`,
        ]
          .filter(Boolean)
          .join(" · "),
      );
      head.append(title, meta);
      block.append(head);

      if (!p.sizes.length) {
        block.append(el("p", "account-lede", "Nessuna taglia in stock."));
        host.append(block);
        continue;
      }

      const table = el("div", "account-table account-stock-table");
      const thead = el("div", "account-table__head");
      thead.append(
        el("span", "", "Taglia"),
        el("span", "account-table__num", "Tina"),
        el("span", "account-table__num", "Live"),
        el("span", "account-table__num", "Venduti"),
      );
      table.append(thead);
      for (const row of p.sizes) {
        const tr = el("div", "account-table__row");
        if (row.live === 0) tr.classList.add("account-stock-row--empty");
        tr.append(
          el("span", "", row.size),
          el("span", "account-table__num", String(row.tina)),
          el("span", "account-table__num", String(row.live)),
          el("span", "account-table__num", String(row.sold)),
        );
        table.append(tr);
      }
      block.append(table);
      host.append(block);
    }
  }

  async function renderArtist(user: User, dashPrefetch?: Dashboard) {
    root!.classList.remove("account-page--admin");
    app!.innerHTML = "";
    app!.append(toolbar(user));

    const stockHost = el("section", "account-stock-artist");
    app!.append(stockHost);
    await renderStockPanel(stockHost, {
      title: "Magazzino",
      lede: "I tuoi pezzi: Tina (catalogo) vs Live (dopo gli ordini).",
    });

    app!.append(el("h2", "", "Il tuo prospetto"));
    const dashFull =
      dashPrefetch ||
      ((await apiFetch(base, "settle?dashboard=1")) as Dashboard);
    let filter: PeriodFilter = {};
    const summaryHost = el("section", "account-card");
    const dealsHost = el("div", "");
    const paint = () => {
      const dash = filterDashboard(dashFull, filter);
      summaryHost.replaceChildren(
        el("h3", "", "Totale (somma di tutti i deal)"),
        el(
          "p",
          "account-lede",
          "Qui sotto è solo la somma delle quote artista. Costi e conti sono in ogni deal.",
        ),
        metrics([
          ["Totale dovuto", money(dash.artistDueTotal)],
          ["Saldato", money(dash.paidTotal)],
          ["Rimanente", money(dash.outstanding)],
        ]),
      );
      dealsHost.replaceChildren(el("h2", "", "Deal"));
      if (!dash.deals.length) {
        dealsHost.append(el("p", "lede", "Nessun deal collegato ancora."));
      } else {
        for (const d of dash.deals) dealsHost.append(dealBlock(d));
      }
      const orphans = dash.settlements.filter((s) => !s.deal_id);
      if (orphans.length) {
        dealsHost.append(el("h2", "", "Saldi storici"));
        dealsHost.append(settlementsByMonth(orphans));
      }
    };
    app!.append(
      periodFilterBar(filter, (next) => {
        filter = next;
        paint();
      }),
      summaryHost,
      dealsHost,
    );
    paint();
  }

  function parseAdminRoute(): AdminRoute {
    const raw = (location.hash || "").replace(/^#/, "").replace(/^\//, "");
    if (raw.startsWith("artista/")) {
      const id = decodeURIComponent(raw.slice("artista/".length));
      if (id) return { name: "artist", id };
    }
    if (raw === "ordini") return { name: "orders" };
    if (raw === "magazzino") return { name: "stock" };
    if (raw === "newsletter") return { name: "newsletter" };
    if (raw === "impostazioni") return { name: "settings" };
    return { name: "artists" };
  }

  function setAdminRoute(route: AdminRoute) {
    const next =
      route.name === "artists"
        ? "#artisti"
        : route.name === "orders"
          ? "#ordini"
          : route.name === "stock"
            ? "#magazzino"
            : route.name === "newsletter"
              ? "#newsletter"
              : route.name === "settings"
                ? "#impostazioni"
                : `#artista/${encodeURIComponent(route.id)}`;
    if (location.hash === next) return;
    location.hash = next;
  }

  async function downloadOrderPdf(orderId: string) {
    const res = await fetch(
      `${base}/api/account/orders?id=${encodeURIComponent(orderId)}&pdf=1`,
      { credentials: "include" },
    );
    if (!res.ok) throw new Error("PDF non disponibile");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `corpoceleste-ordine-${orderId}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  let adminHashBound = false;
  let adminUserRef: User | null = null;
  type AdminShellCache = {
    users: User[];
    deals: DealSummary[];
    paidTotals: Record<string, number>;
    mailConfigured?: boolean;
    portalAdminEmail?: string | null;
    fetchedAt: number;
  };
  let adminShellCache: AdminShellCache | null = null;
  const ADMIN_SHELL_TTL_MS = 120_000;

  function invalidateAdminShell() {
    adminShellCache = null;
  }

  async function loadAdminShell(opts?: {
    force?: boolean;
    mailConfigured?: boolean;
    portalAdminEmail?: string | null;
  }): Promise<AdminShellCache> {
    const force = Boolean(opts?.force);
    const fresh =
      adminShellCache && Date.now() - adminShellCache.fetchedAt < ADMIN_SHELL_TTL_MS;
    if (!force && fresh && adminShellCache) {
      if (opts?.mailConfigured !== undefined) {
        adminShellCache.mailConfigured = opts.mailConfigured;
      }
      if (opts?.portalAdminEmail !== undefined) {
        adminShellCache.portalAdminEmail = opts.portalAdminEmail;
      }
      return adminShellCache;
    }
    const data = (await apiFetch(base, "auth", {
      method: "POST",
      body: JSON.stringify({ action: "bootstrap" }),
    })) as {
      mailConfigured?: boolean;
      portalAdminEmail?: string | null;
      shell?: {
        users: User[];
        deals: DealSummary[];
        paidTotals: Record<string, number>;
      };
    };
    if (!data.shell) throw new Error("Shell non disponibile");
    adminShellCache = {
      users: data.shell.users,
      deals: data.shell.deals,
      paidTotals: data.shell.paidTotals || {},
      mailConfigured:
        opts?.mailConfigured ?? data.mailConfigured ?? adminShellCache?.mailConfigured,
      portalAdminEmail:
        opts?.portalAdminEmail ??
        data.portalAdminEmail ??
        adminShellCache?.portalAdminEmail,
      fetchedAt: Date.now(),
    };
    return adminShellCache;
  }

  function syncAdminNav(nav: HTMLElement, route: ReturnType<typeof parseAdminRoute>) {
    const tabs = nav.querySelectorAll<HTMLButtonElement>(".account-subnav__tab");
    const labels = ["Ordini", "Magazzino", "Artisti", "Newsletter", "Impostazioni"];
    const activeIdx =
      route.name === "orders"
        ? 0
        : route.name === "stock"
          ? 1
          : route.name === "artists" || route.name === "artist"
            ? 2
            : route.name === "newsletter"
              ? 3
              : 4;
    tabs.forEach((btn, i) => {
      btn.classList.toggle("is-active", i === activeIdx);
      if (!btn.dataset.bound) {
        btn.dataset.bound = "1";
        btn.type = "button";
        btn.addEventListener("click", () => {
          if (labels[i] === "Ordini") setAdminRoute({ name: "orders" });
          else if (labels[i] === "Magazzino") setAdminRoute({ name: "stock" });
          else if (labels[i] === "Artisti") setAdminRoute({ name: "artists" });
          else if (labels[i] === "Newsletter") setAdminRoute({ name: "newsletter" });
          else setAdminRoute({ name: "settings" });
        });
      }
    });
  }

  async function renderAdmin(
    user: User,
    opts?: {
      force?: boolean;
      mailConfigured?: boolean;
      portalAdminEmail?: string | null;
    },
  ) {
    adminUserRef = user;
    root!.classList.add("account-page--admin");
    if (!adminHashBound) {
      adminHashBound = true;
      window.addEventListener("hashchange", () => {
        // Tab switches reuse cached users/deals — no full refetch.
        if (adminUserRef) void renderAdmin(adminUserRef);
      });
    }
    if (!location.hash || location.hash === "#") {
      history.replaceState(null, "", "#artisti");
    }
    const route = parseAdminRoute();

    const shellData = await loadAdminShell(opts);
    const artists = shellData.users.filter((u) => u.role === "artist");

    const title = document.querySelector(".account-page > h1");
    if (title) title.textContent = "Area personale";

    let shell = app!.querySelector<HTMLElement>(".account-shell");
    let main = app!.querySelector<HTMLElement>(".account-shell__main");
    let nav = app!.querySelector<HTMLElement>(".account-subnav");
    const hasStockTab = Boolean(
      nav &&
        [...nav.querySelectorAll(".account-subnav__tab")].some(
          (b) => b.textContent === "Magazzino",
        ),
    );
    const canReuse = Boolean(shell && main && nav && hasStockTab && !opts?.force);

    if (!canReuse) {
      app!.innerHTML = "";
      app!.append(toolbar(user));

      if (shellData.mailConfigured === false) {
        app!.append(
          el(
            "p",
            "account-banner account-banner--warn",
            "Mail non configurata su Vercel: manca RESEND_API_KEY oppure MAIL_FROM/SHOP_EMAIL. Finché non li imposti (Production) e fai Redeploy, login e inviti non partono da Resend.",
          ),
        );
      }

      shell = el("div", "account-shell");
      nav = el("nav", "account-subnav");
      nav.setAttribute("aria-label", "Sezioni admin");
      for (const label of [
        "Ordini",
        "Magazzino",
        "Artisti",
        "Newsletter",
        "Impostazioni",
      ]) {
        nav.append(el("button", "account-subnav__tab", label));
      }
      shell.append(nav);
      main = el("div", "account-shell__main");
      shell.append(main);
      app!.append(shell);
    }

    syncAdminNav(nav!, route);
    main!.replaceChildren();

    if (route.name === "orders") await renderAdminOrders(main!);
    else if (route.name === "stock") await renderStockPanel(main!);
    else if (route.name === "newsletter") await renderAdminNewsletter(main!);
    else if (route.name === "artists")
      await renderAdminArtists(main!, user, artists, shellData);
    else if (route.name === "artist") {
      const artist = artists.find((a) => a.id === route.id);
      if (!artist) {
        history.replaceState(null, "", "#artisti");
        await renderAdminArtists(main!, user, artists, shellData);
      } else {
        await renderAdminArtistDetail(main!, user, artist);
      }
    } else {
      await renderAdminSettings(main!, user, artists, shellData.deals);
    }
  }

  async function renderAdminNewsletter(mount: HTMLElement) {
    mount.append(
      el("h2", "account-section-title", "Newsletter"),
      el(
        "p",
        "account-lede",
        "Iscrizioni dal footer (double opt-in). Lista su Turso; invii via Resend Broadcast. Puoi anche scrivere e mandare dalla dashboard Resend (piano free fino a 1.000 contatti).",
      ),
    );

    const msg = el("p", "account-msg");
    msg.hidden = true;
    mount.append(msg);

    type NlRow = {
      email: string;
      confirmed_at: string;
      locale: string;
      unsubscribed_at: string | null;
    };

    let data: {
      subscribers: NlRow[];
      activeCount: number;
      marketingConfigured: boolean;
    };
    try {
      data = (await apiFetch(base, "newsletter?include=all")) as typeof data;
    } catch (err) {
      setMsg(msg, err instanceof Error ? err.message : "Errore caricamento");
      return;
    }

    if (!data.marketingConfigured) {
      mount.append(
        el(
          "p",
          "account-banner account-banner--warn",
          "Manca RESEND_NEWSLETTER_SEGMENT_ID su Vercel (e/o RESEND_API_KEY / MAIL_FROM). Crea un Segment «Newsletter» in Resend, incolla l’ID, Redeploy. Le iscrizioni restano su Turso comunque.",
        ),
      );
    }

    const meta = el("p", "account-lede");
    meta.textContent = `${data.activeCount} iscritti attivi · ${data.subscribers.length} in elenco`;
    mount.append(meta);

    const tools = el("div", "account-actions");
    const syncBtn = el("button", "btn", "Sincronizza → Resend") as HTMLButtonElement;
    syncBtn.type = "button";
    syncBtn.disabled = !data.marketingConfigured;
    syncBtn.addEventListener("click", async () => {
      syncBtn.disabled = true;
      try {
        const r = (await apiFetch(base, "newsletter", {
          method: "POST",
          body: JSON.stringify({ action: "sync" }),
        })) as { synced: number; failed: number; total: number };
        setMsg(msg, `Sync ok: ${r.synced}/${r.total} (falliti: ${r.failed})`);
        mount.replaceChildren();
        await renderAdminNewsletter(mount);
      } catch (err) {
        setMsg(msg, err instanceof Error ? err.message : "Sync fallita");
        syncBtn.disabled = !data.marketingConfigured;
      }
    });
    tools.append(syncBtn);
    mount.append(tools);

    const compose = el("section", "account-card");
    compose.append(el("h3", "", "Nuova newsletter"));
    const form = el("form", "account-stack-form") as HTMLFormElement;
    form.innerHTML = `
      <label class="account-stack-form__field"><span>Oggetto</span>
        <input name="subject" type="text" required maxlength="200" placeholder="Es. Nuove edizioni in stampa" />
      </label>
      <label class="account-stack-form__field"><span>Testo</span>
        <textarea name="text" required rows="10" placeholder="Scrivi qui. Due a capo = nuovo paragrafo. In coda: link Disiscriviti Resend (sincronizza elenco + mail a te)."></textarea>
      </label>
      <button class="btn account-action-form__btn" type="submit">Invia a tutti gli iscritti Resend</button>
    `;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!data.marketingConfigured) {
        setMsg(msg, "Configura RESEND_NEWSLETTER_SEGMENT_ID prima di inviare.");
        return;
      }
      const fd = new FormData(form);
      const subject = String(fd.get("subject") || "").trim();
      const text = String(fd.get("text") || "").trim();
      if (!confirm(`Inviare «${subject}» a tutti i contatti del segmento Resend?`)) return;
      const submit = form.querySelector('button[type="submit"]') as HTMLButtonElement;
      submit.disabled = true;
      try {
        const r = (await apiFetch(base, "newsletter", {
          method: "POST",
          body: JSON.stringify({ action: "send", subject, text }),
        })) as { broadcastId?: string };
        setMsg(
          msg,
          r.broadcastId
            ? `Inviata (broadcast ${r.broadcastId}). Controlla Resend → Broadcasts.`
            : "Inviata.",
        );
        form.reset();
      } catch (err) {
        setMsg(msg, err instanceof Error ? err.message : "Invio fallito");
      } finally {
        submit.disabled = false;
      }
    });
    compose.append(form);
    mount.append(compose);

    if (data.subscribers.length) {
      const table = el("div", "account-table account-table--roster");
      table.append(
        (() => {
          const head = el("div", "account-table__head");
          head.append(el("span", "", "Email"), el("span", "", "Lingua"), el("span", "", "Stato"));
          return head;
        })(),
      );
      for (const s of data.subscribers.slice(0, 200)) {
        const row = el("div", "account-table__row account-table__row--roster");
        row.append(
          el("span", "", s.email),
          el("span", "", s.locale || "it"),
          el("span", "", s.unsubscribed_at ? "disiscritto" : "attivo"),
        );
        table.append(row);
      }
      if (data.subscribers.length > 200) {
        mount.append(el("p", "account-lede", `Mostrate le prime 200 di ${data.subscribers.length}.`));
      }
      mount.append(table);
    } else {
      mount.append(el("p", "account-lede", "Nessun iscritto ancora."));
    }
  }

  async function renderAdminOrders(mount: HTMLElement) {
    mount.append(
      el("h2", "account-section-title", "Ordini"),
      el(
        "p",
        "account-lede",
        "PayPal e bonifico compaiono qui in automatico. Per i bonifici: segna «Pagato» quando arriva l’accredito: solo allora il magazzino viene scalato (prima il pezzo non è riservato). PDF per il pacco, CSV per il commercialista.",
      ),
    );

    let period: PeriodFilter = { month: currentMonth() };
    let statusFilter: "all" | "nuovo" | "evaso" = "all";

    const summaryHost = el("div", "");
    const listHost = el("div", "");
    const msg = el("p", "account-msg");
    msg.hidden = true;

    const csvBtn = el("button", "account-linkish", "Esporta CSV") as HTMLButtonElement;
    csvBtn.type = "button";
    csvBtn.addEventListener("click", async () => {
      try {
        const res = await fetch(
          `${base}/api/account/orders?status=${encodeURIComponent(statusFilter)}&csv=1`,
          { credentials: "include" },
        );
        if (!res.ok) throw new Error("Export fallito");
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "corpoceleste-ordini.csv";
        a.click();
        URL.revokeObjectURL(url);
      } catch (err) {
        setMsg(msg, err instanceof Error ? err.message : "Errore CSV");
      }
    });

    mount.append(
      periodFilterBar(
        period,
        (next) => {
          period = next;
          void paint();
        },
        {
          status: {
            value: statusFilter,
            options: [
              { value: "all", label: "Tutti" },
              { value: "nuovo", label: "Nuovi" },
              { value: "evaso", label: "Evasi" },
            ],
            onChange: (value) => {
              statusFilter = value as "all" | "nuovo" | "evaso";
              void paint();
            },
          },
        },
      ),
      csvBtn,
      summaryHost,
      listHost,
      msg,
    );

    type OrdersCache = { at: number; status: string; orders: ShopOrder[] };
    let ordersCache: OrdersCache | null = null;
    const ORDERS_TTL_MS = 45_000;

    const paint = async (opts?: { force?: boolean }) => {
      listHost.replaceChildren(el("p", "lede", "Caricamento…"));
      msg.hidden = true;
      try {
        const fresh =
          !opts?.force &&
          ordersCache &&
          ordersCache.status === statusFilter &&
          Date.now() - ordersCache.at < ORDERS_TTL_MS;
        if (!fresh) {
          const data = (await apiFetch(
            base,
            `orders?status=${encodeURIComponent(statusFilter)}`,
          )) as { orders: ShopOrder[] };
          ordersCache = {
            at: Date.now(),
            status: statusFilter,
            orders: data.orders,
          };
        }

        const orders = (ordersCache?.orders || []).filter((o) =>
          inRange(o.created_at.slice(0, 10), period),
        );
        const merceTotal = euroLocal(orders.reduce((s, o) => s + o.merchandise, 0));

        summaryHost.replaceChildren(
          metrics([
            ["Totale merce", money(merceTotal)],
            ["Ordini", String(orders.length)],
          ]),
        );

        listHost.replaceChildren();
        if (!orders.length) {
          listHost.append(el("p", "lede", "Nessun ordine in questo periodo / filtro."));
          return;
        }

        const table = el("div", "account-table account-orders-table");
        const head = el("div", "account-table__head");
        for (const label of ["N°", "Ordine", "Pz", "Totale", "Stato", ""]) {
          head.append(el("span", "", label));
        }
        table.append(head);

        for (const order of orders) {
          const row = el("div", "account-table__row account-table__row--order");
          const num = el("span", "account-orders__num account-table__num", order.number || "—");
          const primary = el("span", "account-table__primary");
          const title = el("strong", undefined, order.customer_name || order.customer_email || order.id);
          const paidLabel =
            order.source === "paypal" || order.paid_at
              ? "pagato"
              : "in attesa bonifico";
          const meta = el(
            "small",
            undefined,
            [
              order.source === "paypal" ? "PayPal" : "Bonifico",
              paidLabel,
              formatDayLabel(order.created_at.slice(0, 10)),
              order.ship_country && order.ship_zip
                ? `${order.ship_zip} ${order.ship_country}`
                : "",
            ]
              .filter(Boolean)
              .join(" · "),
          );
          primary.append(title, meta);

          const items = el("small", "account-orders__lines");
          items.textContent = order.lines
            .map((l) => `${l.title}${l.size ? ` ${l.size}` : ""} ×${l.qty}`)
            .join(", ");
          primary.append(items);

          const actions = el("div", "account-orders__actions");

          const pdfBtn = el("button", "account-linkish", "PDF") as HTMLButtonElement;
          pdfBtn.type = "button";
          pdfBtn.title = "Scarica fattura proforma";
          pdfBtn.addEventListener("click", async () => {
            try {
              await downloadOrderPdf(order.id);
            } catch (err) {
              setMsg(msg, err instanceof Error ? err.message : "Errore PDF");
            }
          });

          const statusBtn = el(
            "button",
            "account-linkish",
            order.status === "nuovo" ? "Segna evaso" : "Riapri",
          ) as HTMLButtonElement;
          statusBtn.type = "button";
          statusBtn.title =
            order.status === "nuovo"
              ? "Scala lo stock su Tina (se non già fatto) e invia mail di spedizione al cliente"
              : "Riporta l’ordine tra i nuovi (non ripristina lo stock)";
          statusBtn.addEventListener("click", async () => {
            const next = order.status === "nuovo" ? "evaso" : "nuovo";
            if (
              next === "evaso" &&
              !confirm(
                `Segnare ${order.number || order.id} come evaso?\n• Aggiorna magazzino Tina\n• Invia mail di spedizione a ${order.customer_email || "(nessuna email)"}`,
              )
            ) {
              return;
            }
            try {
              const res = (await apiFetch(base, "orders", {
                method: "PATCH",
                body: JSON.stringify({ id: order.id, status: next }),
              })) as { warning?: string };
              await paint({ force: true });
              if (res.warning) setMsg(msg, res.warning);
            } catch (err) {
              setMsg(msg, err instanceof Error ? err.message : "Errore aggiornamento");
            }
          });

          if (order.source === "bank") {
            const retry = Boolean(order.paid_at);
            const paidBtn = el("button", "account-linkish", retry ? "Sincronizza vendite" : "Pagato");
            paidBtn.type = "button";
            paidBtn.title = retry ? "Recupera le vendite artista mancanti" : "Segna bonifico ricevuto";
            paidBtn.addEventListener("click", async () => {
              if (!retry && !confirm(`Confermi l’accredito per ${order.number || order.id}?`)) return;
              paidBtn.disabled = true;
              try {
                await apiFetch(base, "orders", {
                  method: "PATCH",
                  body: JSON.stringify({ id: order.id, ...(retry ? { syncSales: true } : { paid: true }) }),
                });
                await paint({ force: true });
                if (retry) setMsg(msg, "Vendite sincronizzate");
              } catch (err) {
                if (!retry) await paint({ force: true });
                setMsg(msg, err instanceof Error ? err.message : "Errore pagamento");
              } finally {
                paidBtn.disabled = false;
              }
            });
            actions.append(paidBtn);
          }

          const delBtn = el("button", "account-linkish", "Elimina") as HTMLButtonElement;
          delBtn.type = "button";
          delBtn.addEventListener("click", async () => {
            if (!confirm(`Eliminare l’ordine ${order.number || order.customer_name || order.id}?`)) return;
            try {
              await apiFetch(base, "orders", {
                method: "DELETE",
                body: JSON.stringify({ id: order.id }),
              });
              await paint({ force: true });
            } catch (err) {
              setMsg(msg, err instanceof Error ? err.message : "Errore eliminazione");
            }
          });

          actions.append(pdfBtn, statusBtn, delBtn);

          const badge = el(
            "span",
            `account-orders__badge account-orders__badge--${order.status}`,
            order.status === "nuovo" ? "Nuovo" : "Evaso",
          );

          row.append(
            num,
            primary,
            el("span", "account-orders__qty", String(order.pieces ?? 0)),
            el("span", "account-table__num", money(order.total)),
            badge,
            actions,
          );
          table.append(row);
        }
        listHost.append(table);
      } catch (err) {
        summaryHost.replaceChildren();
        listHost.replaceChildren();
        setMsg(msg, err instanceof Error ? err.message : "Errore caricamento ordini");
      }
    };

    await paint();
  }

  async function renderAdminArtists(
    mount: HTMLElement,
    _user: User,
    artists: User[],
    shell: AdminShellCache,
  ) {
    mount.append(
      el("h2", "account-section-title", "Artisti attivi"),
      el("p", "account-lede", "Apri un artista per ordini, saldi e conti."),
    );

    if (!artists.length) {
      mount.append(el("p", "lede", "Nessun artista ancora. Vai in Impostazioni per invitarne uno."));
      return;
    }

    const table = el("div", "account-table account-table--artists");
    const head = el("div", "account-table__head");
    for (const label of ["Artista", "Deal", "Totale dovuto", "Rimanente", ""]) {
      head.append(el("span", "", label));
    }
    table.append(head);

    const paid = shell.paidTotals || {};
    const deals = shell.deals;

    for (const a of artists) {
      const artistDeals = deals.filter((d) => d.deal.user_id === a.id);
      const artistDueTotal = euroLocal(
        artistDeals.reduce(
          (s, d) => s + (d.artistDuePlanned ?? plannedDueLocal(d.deal)),
          0,
        ),
      );
      const paidTotal = euroLocal(paid[a.id] || 0);
      const outstanding = euroLocal(artistDueTotal - paidTotal);
      const row = el("div", "account-table__row account-table__row--artists");
      const open = el("button", "account-table__open") as HTMLButtonElement;
      open.type = "button";
      open.innerHTML = `
        <strong>${escapeHtml(a.name || a.email)}</strong>
        <small>${escapeHtml(a.email)}${a.artist_slug ? ` · ${escapeHtml(a.artist_slug)}` : ""}</small>
      `;
      open.classList.add("account-table__primary");
      open.addEventListener("click", () => {
        setAdminRoute({ name: "artist", id: a.id });
      });
      const del = el("button", "account-linkish", "Elimina") as HTMLButtonElement;
      del.type = "button";
      del.addEventListener("click", async () => {
        if (
          !confirm(
            `Eliminare ${a.name || a.email} dall’elenco artisti?\nNon potrà più accedere all’area personale.`,
          )
        ) {
          return;
        }
        await apiFetch(base, `users?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
        invalidateAdminShell();
        await renderAdmin(_user, { force: true });
      });
      row.append(
        open,
        el("span", "account-table__num", String(artistDeals.length)),
        el("span", "account-table__num", money(artistDueTotal)),
        el("span", "account-table__num account-table__emphasis", money(outstanding)),
        del,
      );
      table.append(row);
    }
    mount.append(table);
  }

  async function renderAdminArtistDetail(
    mount: HTMLElement,
    user: User,
    artist: User,
  ) {
    const back = el("button", "account-back", "← Artisti") as HTMLButtonElement;
    back.type = "button";
    back.addEventListener("click", () => {
      setAdminRoute({ name: "artists" });
    });
    mount.append(back);

    mount.append(
      el("h2", "account-section-title", artist.name || artist.email),
      el(
        "p",
        "account-lede",
        `${artist.email}${artist.artist_slug ? ` · slug ${artist.artist_slug}` : ""}`,
      ),
    );

    const dashFull = (await apiFetch(
      base,
      `settle?dashboard=1&user_id=${encodeURIComponent(artist.id)}`,
    )) as Dashboard;

    let filter: PeriodFilter = {};
    const summary = el("section", "account-card");
    summary.append(el("h3", "", "Totale (somma di tutti i deal)"));
    const summaryBody = el("div", "");
    summary.append(
      periodFilterBar(filter, (next) => {
        filter = next;
        paintSummary();
      }),
      summaryBody,
    );
    mount.append(summary);

    const paintSummary = () => {
      const dash = filterDashboard(dashFull, filter);
      summaryBody.replaceChildren(
        metrics([
          ["Totale dovuto", money(dash.artistDueTotal)],
          ["Saldato", money(dash.paidTotal)],
          ["Rimanente", money(dash.outstanding)],
        ]),
      );
    };
    paintSummary();

    // Full sales come from dashboard (shell uses lite deals without sale rows).
    const deals = dashFull.deals;
    const orders = el("section", "account-card");
    orders.append(el("h3", "", "Deal (conti per maglia)"));
    if (!deals.length) {
      orders.append(el("p", "account-lede", "Nessun deal ancora. Creane uno sotto in Deal."));
    } else {
      for (const s of deals) {
        const wrap = el("div", "account-deal-wrap");
        wrap.append(
          dealBlock(s, {
            adminHints: true,
            onPayArtist: async () => {
              await apiFetch(base, "settle", {
                method: "POST",
                body: JSON.stringify({ deal_id: s.deal.id, pay_artist: true }),
              });
              invalidateAdminShell();
              await renderAdmin(user, { force: true });
            },
            onUndoSettlement: async (id) => {
              if (!confirm("Annullare questo saldo?")) return;
              await apiFetch(base, `settle?id=${encodeURIComponent(id)}`, {
                method: "DELETE",
              });
              invalidateAdminShell();
              await renderAdmin(user, { force: true });
            },
          }),
        );

        const bank = el("form", "account-action-form");
        bank.innerHTML = `
          <p class="account-action-form__title">Conferma bonifico</p>
          <div class="account-action-form__row">
            <label class="account-action-form__field account-action-form__field--qty">
              <span>Pezzi</span>
              <input name="qty" type="number" min="1" value="1" required />
            </label>
            <label class="account-action-form__field account-action-form__field--size">
              <span>Taglia</span>
              <input name="size" placeholder="S / M / L / XL / XXL" list="cc-sizes" />
            </label>
            <div class="account-action-form__submit">
              <span class="account-action-form__ghost" aria-hidden="true">Salva</span>
              <button class="account-action-form__btn" type="submit">Registra</button>
            </div>
          </div>
          <p class="account-action-form__hint">Bonifico già ricevuto: entra in Ordini (PDF / Elimina) e nei conti artista.</p>
        `;
        bank.addEventListener("submit", async (e) => {
          e.preventDefault();
          const fd = new FormData(bank);
          await apiFetch(base, "sales", {
            method: "POST",
            body: JSON.stringify({
              deal_id: s.deal.id,
              qty: Number(fd.get("qty")),
              size: String(fd.get("size") || "").trim(),
              source: "bank",
              external_id: `bank-${Date.now()}`,
            }),
          });
          invalidateAdminShell();
          await renderAdmin(user, { force: true });
          setAdminRoute({ name: "orders" });
        });
        wrap.append(bank);

        const actions = el("div", "account-actions");
        const editBtn = el("button", "account-linkish", "Modifica deal") as HTMLButtonElement;
        editBtn.type = "button";
        editBtn.addEventListener("click", () => {
          fillDealForm(dealForm, s);
          dealForm.scrollIntoView({ behavior: "smooth" });
        });
        const delDeal = el("button", "account-linkish", "Elimina deal") as HTMLButtonElement;
        delDeal.type = "button";
        delDeal.addEventListener("click", async () => {
          if (!confirm("Eliminare questo deal?")) return;
          await apiFetch(base, `deals?id=${encodeURIComponent(s.deal.id)}`, { method: "DELETE" });
          invalidateAdminShell();
          await renderAdmin(user, { force: true });
        });
        actions.append(editBtn, delDeal);
        wrap.append(actions);
        orders.append(wrap);
      }
      if (!document.getElementById("cc-sizes")) {
        const dl = document.createElement("datalist");
        dl.id = "cc-sizes";
        for (const size of ["S", "M", "L", "XL", "XXL"]) {
          const opt = document.createElement("option");
          opt.value = size;
          dl.append(opt);
        }
        document.body.append(dl);
      }
    }
    mount.append(orders);

    const dealSection = el("section", "account-card");
    dealSection.append(el("h3", "", "Deal"));
    dealSection.append(
      el(
        "p",
        "account-lede",
        "Prezzo al cliente, costi di produzione (voci modificabili in ogni momento), percentuale artista.",
      ),
    );
    const catalogProducts = await loadDealProductOptions();
    const dealForm = buildDealForm(artist.id, catalogProducts);
    dealForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(dealForm);
      const msg = dealForm.querySelector<HTMLElement>("[data-msg]")!;
      msg.hidden = false;
      const costs = readDealCostRows(dealForm);
      try {
        await apiFetch(base, "deals", {
          method: "POST",
          body: JSON.stringify({
            id: String(fd.get("id") || "") || undefined,
            user_id: artist.id,
            product_id: fd.get("product_id"),
            product_title: fd.get("product_title") || fd.get("product_id"),
            unit_price: Number(fd.get("unit_price")),
            planned_qty: Number(fd.get("planned_qty")),
            artist_share_pct: Number(fd.get("artist_share_pct")),
            vat_rate_pct: Number(fd.get("vat_rate_pct")),
            notes: fd.get("notes") || "",
            costs,
          }),
        });
        msg.textContent = "Deal salvato.";
        invalidateAdminShell();
        await renderAdmin(user, { force: true });
      } catch (err) {
        msg.textContent = err instanceof Error ? err.message : "Errore";
      }
    });
    dealSection.append(dealForm);
    mount.append(dealSection);

    const orphanSettlements = dashFull.settlements.filter((s) => !s.deal_id);
    if (orphanSettlements.length) {
      const conti = el("section", "account-card");
      conti.append(
        el("h3", "", "Saldi senza deal"),
        el(
          "p",
          "account-lede",
          "Saldi storici non legati a un deal. I nuovi saldi si registrano con «Paga artista» sul deal.",
        ),
      );
      conti.append(
        settlementsByMonth(orphanSettlements, {
          onUndo: async (id) => {
            await apiFetch(base, `settle?id=${encodeURIComponent(id)}`, {
              method: "DELETE",
            });
            invalidateAdminShell();
            await renderAdmin(user, { force: true });
          },
        }),
      );
      mount.append(conti);
    }
  }

  type DealProductOption = {
    id: string;
    title: string;
    price: number;
    status: string;
    sellable: boolean;
  };

  let dealProductsCache: { at: number; products: DealProductOption[] } | null = null;
  const DEAL_PRODUCTS_TTL_MS = 120_000;

  async function loadDealProductOptions(): Promise<DealProductOption[]> {
    if (
      dealProductsCache &&
      Date.now() - dealProductsCache.at < DEAL_PRODUCTS_TTL_MS
    ) {
      return dealProductsCache.products;
    }
    try {
      const data = (await apiFetch(base, "deals?products=1")) as {
        products: DealProductOption[];
      };
      dealProductsCache = {
        at: Date.now(),
        products: data.products || [],
      };
      return dealProductsCache.products;
    } catch {
      return dealProductsCache?.products || [];
    }
  }

  function addDealCostRow(
    host: HTMLElement,
    label = "",
    amount: string | number = "",
  ) {
    const row = el("div", "account-stack-form__row account-cost-row");
    row.setAttribute("data-cost-row", "");
    const labelField = el("label", "account-stack-form__field");
    labelField.append(el("span", "", "Voce"));
    const labelInput = document.createElement("input");
    labelInput.name = "cost_label";
    labelInput.type = "text";
    labelInput.placeholder = "es. Maglie";
    labelInput.value = label;
    labelInput.autocomplete = "off";
    labelField.append(labelInput);
    const amountField = el("label", "account-stack-form__field");
    amountField.append(el("span", "", "Importo €"));
    const amountInput = document.createElement("input");
    amountInput.name = "cost_amount";
    amountInput.type = "number";
    amountInput.step = "0.01";
    amountInput.min = "0";
    amountInput.value = amount === "" ? "" : String(amount);
    amountField.append(amountInput);
    const remove = el("button", "account-linkish account-cost-row__remove", "Rimuovi") as HTMLButtonElement;
    remove.type = "button";
    remove.addEventListener("click", () => {
      row.remove();
      if (!host.querySelector("[data-cost-row]")) addDealCostRow(host);
    });
    row.append(labelField, amountField, remove);
    host.append(row);
  }

  function setDealCostRows(
    form: HTMLFormElement,
    lines: Array<{ label: string; amount: number }>,
  ) {
    const host = form.querySelector<HTMLElement>("[data-cost-rows]");
    if (!host) return;
    host.replaceChildren();
    if (lines.length) {
      for (const line of lines) addDealCostRow(host, line.label, line.amount);
    } else {
      for (const label of DEFAULT_COST_LABELS) addDealCostRow(host, label, "");
    }
  }

  function readDealCostRows(form: HTMLFormElement) {
    const costs: Array<{ label: string; amount: number; per_unit: boolean }> = [];
    for (const row of form.querySelectorAll("[data-cost-row]")) {
      const label = (
        row.querySelector('input[name="cost_label"]') as HTMLInputElement | null
      )?.value.trim();
      const amount = Number(
        (row.querySelector('input[name="cost_amount"]') as HTMLInputElement | null)
          ?.value || 0,
      );
      if (label && Number.isFinite(amount) && amount > 0) {
        costs.push({ label, amount, per_unit: false });
      }
    }
    return costs;
  }

  function buildDealForm(_artistId: string, products: DealProductOption[]) {
    const dealForm = el("form", "account-stack-form") as HTMLFormElement;
    const optionsHtml = products.length
      ? [
          `<option value="">Scegli prodotto Tina…</option>`,
          ...products.map((p) => {
            const label = p.sellable
              ? `${escapeHtml(p.title)} (${escapeHtml(p.id)})`
              : `${escapeHtml(p.title)} (${escapeHtml(p.id)}) · ${escapeHtml(p.status)}`;
            return `<option value="${escapeHtml(p.id)}" data-title="${escapeHtml(p.title)}" data-price="${escapeHtml(String(p.price))}">${label}</option>`;
          }),
        ].join("")
      : `<option value="">Nessun prodotto Tina (controlla GITHUB_TOKEN)</option>`;
    dealForm.innerHTML = `
      <label class="account-stack-form__field">
        <span>Prodotto Tina</span>
        <select name="product_id" required>${optionsHtml}</select>
      </label>
      <label class="account-stack-form__field">
        <span>Titolo</span>
        <input name="product_title" />
      </label>
      <div class="account-stack-form__row">
        <label class="account-stack-form__field">
          <span>Prezzo al cliente €</span>
          <input name="unit_price" type="number" step="0.01" min="0" required />
        </label>
        <label class="account-stack-form__field">
          <span>Pezzi previsti</span>
          <input name="planned_qty" type="number" min="1" value="50" required />
        </label>
      </div>
      <div class="account-stack-form__row">
        <label class="account-stack-form__field">
          <span>% artista</span>
          <input name="artist_share_pct" type="number" min="0" max="100" value="40" required />
        </label>
        <label class="account-stack-form__field">
          <span>IVA %</span>
          <input name="vat_rate_pct" type="number" min="0" value="22" required />
        </label>
      </div>
      <label class="account-stack-form__field">
        <span>Note</span>
        <input name="notes" />
      </label>
      <div class="account-cost-editor">
        <p class="account-lede">Costi di produzione (totali del lotto). Il costo a maglietta = somma ÷ pezzi previsti.</p>
        <div data-cost-rows class="account-cost-rows"></div>
        <button type="button" class="account-linkish" data-add-cost>Aggiungi voce</button>
      </div>
      <input type="hidden" name="id" value="" />
      <button class="account-action-form__btn" type="submit">Salva deal</button>
      <p class="account-msg" data-msg hidden></p>
    `;
    const costHost = dealForm.querySelector<HTMLElement>("[data-cost-rows]")!;
    setDealCostRows(dealForm, []);
    dealForm.querySelector("[data-add-cost]")!.addEventListener("click", () => {
      addDealCostRow(costHost);
    });
    const productSelect = dealForm.elements.namedItem("product_id") as HTMLSelectElement;
    const titleInput = dealForm.elements.namedItem("product_title") as HTMLInputElement;
    const priceInput = dealForm.elements.namedItem("unit_price") as HTMLInputElement;
    const applyProduct = () => {
      const opt = productSelect.selectedOptions[0];
      if (!opt?.value) return;
      const title = opt.getAttribute("data-title") || opt.value;
      const price = opt.getAttribute("data-price") || "";
      titleInput.value = title;
      if (price && Number(price) > 0) priceInput.value = price;
    };
    productSelect.addEventListener("change", applyProduct);
    return dealForm;
  }

  function fillDealForm(dealForm: HTMLFormElement, s: DealSummary) {
    (dealForm.elements.namedItem("id") as HTMLInputElement).value = s.deal.id;
    const productSelect = dealForm.elements.namedItem("product_id") as HTMLSelectElement;
    if (![...productSelect.options].some((o) => o.value === s.deal.product_id)) {
      const opt = document.createElement("option");
      opt.value = s.deal.product_id;
      opt.textContent = `${s.deal.product_title || s.deal.product_id} (${s.deal.product_id})`;
      opt.setAttribute("data-title", s.deal.product_title || s.deal.product_id);
      opt.setAttribute("data-price", String(s.deal.unit_price));
      productSelect.append(opt);
    }
    productSelect.value = s.deal.product_id;
    (dealForm.elements.namedItem("product_title") as HTMLInputElement).value = s.deal.product_title;
    (dealForm.elements.namedItem("unit_price") as HTMLInputElement).value = String(s.deal.unit_price);
    (dealForm.elements.namedItem("planned_qty") as HTMLInputElement).value = String(
      s.deal.planned_qty,
    );
    (dealForm.elements.namedItem("artist_share_pct") as HTMLInputElement).value = String(
      s.deal.artist_share_pct,
    );
    (dealForm.elements.namedItem("vat_rate_pct") as HTMLInputElement).value = String(
      s.deal.vat_rate_pct,
    );
    (dealForm.elements.namedItem("notes") as HTMLInputElement).value = s.deal.notes || "";
    setDealCostRows(dealForm, batchCostView(s.deal).lines);
  }

  async function renderAdminSettings(
    mount: HTMLElement,
    user: User,
    artists: User[],
    _deals: DealSummary[],
  ) {
    mount.append(
      el("h2", "account-section-title", "Impostazioni"),
      el("p", "account-lede", "Inviti e anagrafica artisti. I deal si gestiscono dalla scheda artista."),
    );

    const identity = el("section", "account-card");
    identity.append(
      el("h3", "", "Accesso corrente"),
      el(
        "p",
        "account-lede",
        `${user.name || "—"} · ${user.email} · admin. Solo PORTAL_ADMIN_EMAIL su Vercel è admin; le altre email vanno invitate come artisti.`,
      ),
    );
    mount.append(identity);

    const shipCard = el("section", "account-card");
    shipCard.append(
      el("h3", "", "Sovrapprezzo spedizione"),
      el(
        "p",
        "account-lede",
        "Si somma alla tariffa Sendcloud e il cliente vede solo il totale. Esempio: 7,00 + 2,00 = 9,00. Il ritiro a mano resta a 0. Imposta 0 per disattivarlo.",
      ),
    );
    const shipForm = el("form", "account-stack-form");
    shipForm.innerHTML = `
      <label class="account-stack-form__field">
        <span>Euro per ordine spedito</span>
        <input type="number" name="shippingSurchargeEur" min="0" max="50" step="0.01" required />
      </label>
      <button class="account-action-form__btn" type="submit">Salva sovrapprezzo</button>
      <p class="account-msg" data-msg hidden></p>
    `;
    const shipInput = shipForm.elements.namedItem("shippingSurchargeEur") as HTMLInputElement;
    const shipMsg = shipForm.querySelector<HTMLElement>("[data-msg]")!;
    void apiFetch(base, "orders?settings=1")
      .then((data) => {
        const n = Number((data as { shippingSurchargeEur?: number }).shippingSurchargeEur);
        shipInput.value = Number.isFinite(n) ? n.toFixed(2) : "0.00";
      })
      .catch((err) => {
        shipMsg.hidden = false;
        setMsg(shipMsg, err instanceof Error ? err.message : "Sovrapprezzo non letto");
      });
    shipForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      shipMsg.hidden = false;
      shipMsg.textContent = "…";
      try {
        const data = (await apiFetch(base, "orders?settings=1", {
          method: "PATCH",
          body: JSON.stringify({ shippingSurchargeEur: shipInput.value }),
        })) as { shippingSurchargeEur?: number };
        const n = Number(data.shippingSurchargeEur);
        if (Number.isFinite(n)) shipInput.value = n.toFixed(2);
        setMsg(shipMsg, "Sovrapprezzo salvato. Vale dal prossimo preventivo in checkout.");
      } catch (err) {
        setMsg(shipMsg, err instanceof Error ? err.message : "Errore");
      }
    });
    shipCard.append(shipForm);
    mount.append(shipCard);

    const inviteCard = el("section", "account-card");
    inviteCard.append(el("h3", "", "Invita artista"));
    inviteCard.append(
      el(
        "p",
        "account-lede",
        "Solo da qui si crea un artista nuovo. Il form in Area personale è solo login, non invita nessuno.",
      ),
    );
    const invite = el("form", "account-stack-form");
    invite.innerHTML = `
      <div class="account-stack-form__row">
        <label class="account-stack-form__field">
          <span>Nome artista</span>
          <input name="name" required autocomplete="off" placeholder="es. Mario Rossi" />
        </label>
        <label class="account-stack-form__field">
          <span>Email artista</span>
          <input type="email" name="email" required autocomplete="off" />
        </label>
      </div>
      <label class="account-stack-form__field">
        <span>Slug artista sul sito (opz.)</span>
        <input name="artist_slug" placeholder="es. ruco" autocomplete="off" />
      </label>
      <p class="account-lede">Stesso slug della cartella artista in Tina (opzionale).</p>
      <button class="account-action-form__btn" type="submit">Invia invito</button>
      <p class="account-msg" data-msg hidden></p>
    `;
    invite.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fd = new FormData(invite);
      const msg = invite.querySelector<HTMLElement>("[data-msg]")!;
      msg.hidden = false;
      msg.textContent = "…";
      try {
        const data = (await apiFetch(base, "auth", {
          method: "POST",
          body: JSON.stringify({
            action: "invite",
            name: fd.get("name"),
            email: fd.get("email"),
            artist_slug: fd.get("artist_slug") || undefined,
          }),
        })) as { emailed?: boolean; message?: string; devLink?: string };
        if (data.devLink) {
          setMsg(msg, data.message || "Utente creato (dev).", {
            href: data.devLink,
            label: "Apri link",
          });
        } else if (data.emailed === false) {
          setMsg(
            msg,
            data.message ||
              "Utente creato, ma email non inviata. Controlla RESEND_API_KEY e MAIL_FROM su Vercel (Production) e fai Redeploy.",
          );
        } else {
          setMsg(msg, data.message || "Invito inviato.");
        }
        invalidateAdminShell();
        await renderAdmin(user, { force: true });
      } catch (err) {
        setMsg(msg, err instanceof Error ? err.message : "Errore");
      }
    });
    inviteCard.append(invite);
    mount.append(inviteCard);

    const roster = el("section", "account-card");
    roster.append(el("h3", "", "Elenco artisti"));
    if (!artists.length) {
      roster.append(el("p", "account-lede", "Nessun artista."));
    } else {
      const table = el("div", "account-table account-table--roster");
      const head = el("div", "account-table__head");
      head.append(el("span", "", "Artista"), el("span", "", ""));
      table.append(head);
      for (const a of artists) {
        const row = el("div", "account-table__row account-table__row--roster");
        const open = el("button", "account-table__open") as HTMLButtonElement;
        open.type = "button";
        const primary = el("span", "account-table__primary");
        primary.append(el("strong", "", a.name || a.email), el("small", "", a.email));
        open.append(primary);
        open.addEventListener("click", () => {
          setAdminRoute({ name: "artist", id: a.id });
        });
        const del = el("button", "account-linkish", "Rimuovi") as HTMLButtonElement;
        del.type = "button";
        del.addEventListener("click", async () => {
          if (!confirm(`Rimuovere ${a.email}?`)) return;
          await apiFetch(base, `users?id=${encodeURIComponent(a.id)}`, { method: "DELETE" });
          invalidateAdminShell();
          await renderAdmin(user, { force: true });
        });
        row.append(open, del);
        table.append(row);
      }
      roster.append(table);
    }
    mount.append(roster);
  }

  function escapeHtml(s: string) {
    return s
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
}
