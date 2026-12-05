import { useEffect, useState } from "react";

const naira = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
}

const PRODUCTS: Product[] = [
  { id: "indomie", name: "Indomie (carton)", price: 7500, stock: 6 },
  { id: "milk", name: "Peak Milk Tin", price: 1200, stock: 12 },
  { id: "water", name: "Bottled Water 75cl", price: 200, stock: 24 },
  { id: "gala", name: "Gala Sausage Roll", price: 300, stock: 15 },
  { id: "coke", name: "Coke 50cl", price: 300, stock: 20 },
  { id: "bread", name: "Agege Bread", price: 1000, stock: 8 },
];

const startingStock = () =>
  Object.fromEntries(PRODUCTS.map((p) => [p.id, p.stock]));

interface Sale {
  no: string;
  total: number;
  synced: boolean;
}

// A pretend till. Nothing here is saved or sent anywhere.
export function Demo() {
  const [online, setOnline] = useState(true);
  const [stock, setStock] = useState<Record<string, number>>(startingStock);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [sales, setSales] = useState<Sale[]>([]);

  const waiting = sales.filter((s) => !s.synced).length;
  // Sales are waiting AND the network is on: they're being sent right now.
  const syncing = online && waiting > 0;

  useEffect(() => {
    if (!syncing) return;
    const timer = setTimeout(
      () => setSales((prev) => prev.map((s) => ({ ...s, synced: true }))),
      900,
    );
    return () => clearTimeout(timer);
  }, [syncing]);

  const lines = PRODUCTS.filter((p) => cart[p.id]);
  const total = lines.reduce((sum, p) => sum + p.price * cart[p.id], 0);
  const left = (p: Product) => stock[p.id] - (cart[p.id] ?? 0);

  function setQty(p: Product, qty: number) {
    const clamped = Math.max(0, Math.min(qty, stock[p.id]));
    setCart((c) => {
      const next = { ...c };
      if (clamped === 0) delete next[p.id];
      else next[p.id] = clamped;
      return next;
    });
  }

  function completeSale() {
    if (lines.length === 0) return;
    const no = `DEMO-${String(sales.length + 1).padStart(4, "0")}`;
    // Online: it goes straight through. Offline: it's saved here and waits.
    setSales((prev) => [{ no, total, synced: online }, ...prev]);
    setStock((s) => {
      const next = { ...s };
      for (const p of lines) next[p.id] -= cart[p.id];
      return next;
    });
    setCart({});
  }

  function reset() {
    setOnline(true);
    setStock(startingStock());
    setCart({});
    setSales([]);
  }

  const status = syncing
    ? { wait: true, text: "Syncing..." }
    : waiting > 0
      ? { wait: true, text: `${waiting} waiting to sync` }
      : { wait: false, text: "All synced" };

  return (
    <section
      aria-label="Try the till"
      className="overflow-hidden rounded-lg border border-rule bg-panel"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold">Network</span>
          <div
            role="group"
            aria-label="Network"
            className="inline-flex rounded-md border border-rule p-0.5"
          >
            {([true, false] as const).map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={online === value}
                onClick={() => setOnline(value)}
                className={`rounded px-4 py-1.5 text-sm font-semibold ${
                  online === value
                    ? "bg-ink text-white"
                    : "text-muted hover:text-ink"
                }`}
              >
                {value ? "On" : "Off"}
              </button>
            ))}
          </div>
        </div>

        <p
          role="status"
          className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-medium ${
            status.wait
              ? "bg-wait-soft text-wait-ink"
              : "bg-sync-soft text-sync-ink"
          }`}
        >
          <span
            aria-hidden
            className={`h-2 w-2 rounded-full ${status.wait ? "bg-wait" : "bg-sync"}`}
          />
          {status.text}
        </p>
      </div>

      {!online && (
        <p className="bg-ink px-4 py-2 text-sm text-white">
          No network. Sales are saved on this device and will sync when
          it&apos;s back.
        </p>
      )}

      <div className="grid md:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="p-4">
          <p className="mb-3 text-sm text-muted">
            Tap items to build a sale. Switch the network off, complete the
            sale, then switch it back on.
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {PRODUCTS.map((p) => (
              <button
                key={p.id}
                type="button"
                disabled={left(p) <= 0}
                onClick={() => setQty(p, (cart[p.id] ?? 0) + 1)}
                className="rounded-md border border-rule p-3 text-left hover:bg-paper disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <span className="block text-sm font-medium">{p.name}</span>
                <span className="block font-bold">{naira.format(p.price)}</span>
                <span className="block text-xs text-muted">
                  {stock[p.id]} in stock
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="border-t border-rule p-4 md:border-l md:border-t-0">
          <h3 className="mb-3 font-semibold">Sale</h3>
          {lines.length === 0 && (
            <p className="text-sm text-muted">Nothing added yet.</p>
          )}
          <ul className="space-y-2">
            {lines.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="min-w-0 truncate">{p.name}</span>
                <span className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    aria-label={`One less ${p.name}`}
                    onClick={() => setQty(p, cart[p.id] - 1)}
                    className="h-7 w-7 rounded border border-rule hover:bg-paper"
                  >
                    -
                  </button>
                  <span className="w-5 text-center">{cart[p.id]}</span>
                  <button
                    type="button"
                    aria-label={`One more ${p.name}`}
                    disabled={left(p) <= 0}
                    onClick={() => setQty(p, cart[p.id] + 1)}
                    className="h-7 w-7 rounded border border-rule hover:bg-paper disabled:opacity-40"
                  >
                    +
                  </button>
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-baseline justify-between border-t border-rule pt-3">
            <span className="font-semibold">Total</span>
            <span className="text-xl font-bold">{naira.format(total)}</span>
          </div>
          <button
            type="button"
            disabled={lines.length === 0}
            onClick={completeSale}
            className="mt-3 w-full rounded-md bg-ink py-3 font-semibold text-white hover:bg-ink/90 disabled:opacity-40"
          >
            Complete sale
          </button>
        </div>
      </div>

      <div className="border-t border-rule px-4 py-3">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="text-sm font-semibold">Recent sales</h3>
          <button
            type="button"
            onClick={reset}
            className="text-sm text-muted underline hover:text-ink"
          >
            Reset demo
          </button>
        </div>
        {sales.length === 0 ? (
          <p className="text-sm text-muted">Sales you make appear here.</p>
        ) : (
          <ul className="space-y-1.5">
            {sales.slice(0, 4).map((s) => (
              <li
                key={s.no}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex items-center gap-2">
                  <span
                    aria-hidden
                    className={`h-2 w-2 rounded-full ${s.synced ? "bg-sync" : "bg-wait"}`}
                  />
                  <span className="font-medium">{s.no}</span>
                  <span className="text-muted">
                    {s.synced ? "Synced" : "Waiting to sync"}
                  </span>
                </span>
                <span className="font-semibold">{naira.format(s.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
