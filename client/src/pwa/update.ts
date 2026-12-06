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
    if (registration) {
      setInterval(() => registration.update().catch(() => {}), 60 * 60 * 1000);
    }
  },
});

export const applyUpdate = () => updateSW(true);
