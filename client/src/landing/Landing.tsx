import { BRAND, whatsappUrl } from "./config";
import { Demo } from "./Demo";

const btn =
  "inline-flex items-center justify-center rounded-md px-5 py-2.5 text-sm font-semibold";
const primary = `${btn} bg-ink text-white hover:bg-ink/90`;
const secondary = `${btn} border border-rule bg-panel text-ink hover:bg-paper`;

const STEPS = [
  {
    bar: "border-ink",
    title: "You sell.",
    text: "The moment you tap Complete sale, the sale and the stock change are saved on your phone or laptop. Nothing waits for the network.",
  },
  {
    bar: "border-wait",
    title: "The network is down. Sales wait in a queue.",
    text: "The top of the screen shows how many are waiting. You keep selling and giving receipts as normal.",
  },
  {
    bar: "border-sync",
    title: "The network is back. Sales send themselves.",
    text: "Each sale reaches the server once, even if the connection drops halfway through. Your other tills then pick up the new stock.",
  },
];

const MOVES = [
  { what: "Stock before", change: "", balance: 5 },
  { what: "Till A sells 3 while offline", change: "-3", balance: 2 },
  { what: "Till B sells 4 while offline", change: "-4", balance: -2 },
];

const FEATURES: [string, string][] = [
  [
    "Selling",
    "Add items to a sale, take cash, transfer or POS payment, and see the total. An item with no stock left can't be added.",
  ],
  [
    "Receipts",
    "Print from the browser or send the receipt to your customer on WhatsApp. Each one shows who served them.",
  ],
  [
    "Products and stock",
    "Add products, change prices, hide items you've stopped selling, restock, and record damaged or lost goods.",
  ],
  [
    "Daily totals",
    "Today's takings split by cash, transfer and POS, and by cashier.",
  ],
  [
    "Owner and cashier logins",
    "Cashiers can sell and see sales. Only the owner can change products and stock, and the server enforces that, not just the screen.",
  ],
  [
    "More than one till",
    "A phone at the counter and a laptop in the back share the same products, stock and sales.",
  ],
  [
    "Installs like an app",
    "Add it to your home screen or desktop from the browser. No app store.",
  ],
];

const LIMITS: [string, string][] = [
  [
    "Log in once with internet.",
    "A device needs a connection the first time you log in. After that it can run all day without one.",
  ],
  [
    "Sales live on the device until they sync.",
    "Don't clear the browser's data on a till that still shows sales waiting to sync.",
  ],
  ["No refunds or voids yet.", "A sale, once made, stays in the record."],
  [
    "Receipts print through your browser.",
    "They don't go straight to a thermal printer, but they can go to your customer on WhatsApp.",
  ],
];

function Receipt() {
  const lines: [string, string][] = [
    ["2 x Indomie (carton)", "₦15,000"],
    ["1 x Peak Milk Tin", "₦1,200"],
    ["3 x Bottled Water 75cl", "₦600"],
  ];
  return (
    <div
      aria-label="Sample receipt"
      className="w-full max-w-xs border border-rule bg-panel p-5 font-mono text-[13px] leading-relaxed"
    >
      <div className="text-center font-bold">{BRAND}</div>
      <div className="text-center text-xs text-muted">4 Dec 2026, 14:20</div>
      <div className="text-center text-xs">Receipt 9F2A-00014</div>
      <div className="text-center text-xs">Served by Ada</div>
      <div className="mt-3 border-y border-dashed border-ink/40 py-2">
        {lines.map(([name, price]) => (
          <div key={name} className="flex justify-between gap-2">
            <span>{name}</span>
            <span>{price}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 flex justify-between font-bold">
        <span>Total</span>
        <span>₦16,800</span>
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>Paid by</span>
        <span>Transfer</span>
      </div>
      <div className="mt-3 text-center text-xs">Thank you!</div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="min-h-screen bg-paper tabular-nums text-ink">
      <header className="border-b border-rule bg-panel">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <span className="text-base font-bold">{BRAND}</span>
          <a href="/app" className={secondary}>
            Log in
          </a>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-6xl px-4 pb-14 pt-14 lg:pt-20">
          <h1 className="max-w-3xl text-balance text-4xl font-bold leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
            A till that keeps selling when the network drops.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-ink/80">
            Ring up sales, track stock and give receipts with no internet. When
            the connection comes back, every sale syncs by itself.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {whatsappUrl ? (
              <>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={primary}
                >
                  Ask for a demo on WhatsApp
                </a>
                <a href="#how" className={secondary}>
                  See how it works
                </a>
              </>
            ) : (
              <>
                <a href="#how" className={primary}>
                  See how it works
                </a>
                <a href="/app" className={secondary}>
                  Log in
                </a>
              </>
            )}
          </div>

          <div className="mt-10">
            <Demo />
            <p className="mt-2 text-sm text-muted">
              This is a demo. Nothing you do here is saved or sent.
            </p>
          </div>
        </section>

        <section id="how" className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="max-w-2xl text-balance text-2xl font-bold tracking-tight">
              What happens to a sale when the network is down
            </h2>
            <ol className="mt-8 grid gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className={`border-t-[3px] pt-4 ${s.bar}`}>
                  <div className="text-sm font-semibold text-muted">
                    {i + 1}
                  </div>
                  <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-ink/80">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-rule bg-panel">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-balance text-2xl font-bold tracking-tight">
                Two tills sell the last of an item
              </h2>
              <p className="mt-4 max-w-prose text-ink/80">
                Say you have 5 cartons of Indomie and both tills are offline.
                One sells 3 and the other sells 4. Both customers already left
                with their goods, so both sales stand.
              </p>
              <p className="mt-3 max-w-prose text-ink/80">
                The app doesn&apos;t undo a sale or lose one. It adds the two
                together, sees the stock is now below zero, and tells the owner
                to count the shelf. The count you enter corrects the record.
              </p>
            </div>

            <div className="overflow-hidden rounded-lg border border-rule">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-rule bg-paper text-xs text-muted">
                    <th className="py-2.5 pl-4 pr-3 font-medium">
                      What happened
                    </th>
                    <th className="px-3 py-2.5 text-right font-medium">
                      Change
                    </th>
                    <th className="py-2.5 pl-3 pr-4 text-right font-medium">
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {MOVES.map((m) => (
                    <tr
                      key={m.what}
                      className="border-b border-rule last:border-0"
                    >
                      <td className="py-3 pl-4 pr-3">{m.what}</td>
                      <td className="px-3 py-3 text-right text-muted">
                        {m.change || "-"}
                      </td>
                      <td
                        className={`py-3 pl-3 pr-4 text-right font-bold ${m.balance < 0 ? "text-alert" : ""}`}
                      >
                        {m.balance}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="border-l-[3px] border-alert bg-alert-soft px-4 py-3 text-sm text-alert">
                Indomie is at -2. Count the shelf and enter the real number.
              </p>
            </div>
          </div>
        </section>

        <section className="border-t border-rule">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <div>
              <h2 className="text-balance text-2xl font-bold tracking-tight">
                What you get
              </h2>
              <dl className="mt-6 divide-y divide-rule rounded-md border border-rule bg-panel">
                {FEATURES.map(([term, text]) => (
                  <div
                    key={term}
                    className="grid gap-1 px-4 py-3.5 sm:grid-cols-[12rem_1fr] sm:gap-6"
                  >
                    <dt className="font-semibold">{term}</dt>
                    <dd className="text-ink/80">{text}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="lg:pt-14">
              <Receipt />
            </div>
          </div>
        </section>

        <section className="border-t border-rule">
          <div className="mx-auto max-w-6xl px-4 py-14">
            <h2 className="text-balance text-2xl font-bold tracking-tight">
              Good to know before you start
            </h2>
            <ul className="mt-6 max-w-3xl space-y-4">
              {LIMITS.map(([title, text]) => (
                <li key={title}>
                  <span className="font-semibold">{title}</span>{" "}
                  <span className="text-ink/80">{text}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="border-t border-rule bg-panel">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-12">
            <h2 className="text-balance text-2xl font-bold tracking-tight">
              Try it with your own products.
            </h2>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className={primary}
              >
                Ask for a demo on WhatsApp
              </a>
            ) : (
              <a href="/app" className={primary}>
                Log in
              </a>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-6 text-sm text-muted">
          <span>{BRAND}</span>
          <a href="/app" className="font-medium text-ink underline">
            Log in
          </a>
        </div>
      </footer>
    </div>
  );
}
