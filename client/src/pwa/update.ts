import { create } from "zustand";
import { registerSW } from "virtual:pwa-register";

export const useUpdate = create<{ needRefresh: boolean }>(() => ({
  needRefresh: false,
}));

const updateSW = registerSW({
  onNeedRefresh() {
    useUpdate.setState({ needRefresh: true });
  },
  onRegisteredSW(_url, registration) {
    // Look for a new version every hour (a till can stay open for days).
    if (registration) {
      setInterval(() => registration.update().catch(() => {}), 60 * 60 * 1000);
    }
  },
});

// Reloads the page into the new version.
export const applyUpdate = () => updateSW(true);
