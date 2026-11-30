import { applyUpdate, useUpdate } from "../pwa/update";
import { useCart } from "../features/checkout/cartStore";

export function UpdateBanner() {
  const needRefresh = useUpdate((s) => s.needRefresh);
  const cartLines = useCart((s) => s.lines.length);
  if (!needRefresh) return null;

  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white">
      <span>
        A new version is ready.
        {cartLines > 0 &&
          " Finish the current sale first, updating clears the cart."}
      </span>
      <button
        onClick={applyUpdate}
        className="rounded bg-white px-3 py-1 font-medium text-blue-700"
      >
        Update now
      </button>
    </div>
  );
}
