import { useState } from "react";
import { CheckoutScreen } from "./features/checkout/CheckoutScreen";
import { ProductList } from "./features/products/ProductList";
import { StockList } from "./features/inventory/StockList";
import { useStockAlerts } from "./features/inventory/useStockAlerts";
import { SalesHistory } from "./features/sales/SalesHistory";
import { LoginScreen } from "./features/auth/LoginScreen";
import { useAuth } from "./features/auth/authStore";
import { SyncBadge } from "./components/SyncBadge";
import { OfflineBanner } from "./components/OfflineBanner";
import { InstallButton } from "./components/InstallButton";
import { UpdateBanner } from "./components/UpdateBanner";
import { useSyncStatus } from "./sync/useSyncStatus";

type Tab = "checkout" | "sales" | "products" | "alerts";

export default function App() {
  const [tab, setTab] = useState<Tab>("checkout");
  const alerts = useStockAlerts();
  const { pending } = useSyncStatus();
  const token = useAuth((s) => s.token);
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);

  if (!token || !user) return <LoginScreen />;

  const isOwner = user.role === "owner";
  const currentTab: Tab =
    isOwner || tab === "checkout" || tab === "sales" ? tab : "checkout";

  const tabClass = (t: Tab) =>
    `rounded-lg px-4 py-2 text-sm font-medium ${
      currentTab === t ? "bg-black text-white" : "bg-white"
    }`;

  function handleLogout() {
    if (
      pending > 0 &&
      !confirm(
        `${pending} changes haven't synced yet. They stay safely on this device and sync after you log in again. Log out?`,
      )
    ) {
      return;
    }
    logout();
  }

  return (
    <div className="min-h-screen bg-neutral-100 p-4">
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold">Offline POS</h1>
        <div className="flex flex-wrap items-center gap-3">
          <InstallButton />
          <SyncBadge />
          <span className="text-sm text-neutral-600">{user.name}</span>
          <button onClick={handleLogout} className="text-sm underline">
            Log out
          </button>
        </div>
      </header>

      <UpdateBanner />
      <OfflineBanner />

      <nav className="mb-4 flex flex-wrap gap-2">
        <button
          className={tabClass("checkout")}
          onClick={() => setTab("checkout")}
        >
          Checkout
        </button>
        <button className={tabClass("sales")} onClick={() => setTab("sales")}>
          Sales
        </button>
        {isOwner && (
          <>
            <button
              className={tabClass("products")}
              onClick={() => setTab("products")}
            >
              Products
            </button>
            <button
              className={tabClass("alerts")}
              onClick={() => setTab("alerts")}
            >
              Stock alerts
              {alerts.length > 0 && (
                <span className="ml-2 rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">
                  {alerts.length}
                </span>
              )}
            </button>
          </>
        )}
      </nav>

      {currentTab === "checkout" && <CheckoutScreen />}
      {currentTab === "sales" && <SalesHistory />}
      {isOwner && currentTab === "products" && <ProductList />}
      {isOwner && currentTab === "alerts" && <StockList />}
    </div>
  );
}
