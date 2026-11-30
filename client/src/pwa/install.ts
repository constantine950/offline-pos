import { create } from "zustand";

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let deferred: BeforeInstallPromptEvent | null = null;

export const useInstall = create<{ canInstall: boolean }>(() => ({
  canInstall: false,
}));

// Registered at module load (see main.tsx) because the browser can fire this
// event before React has finished mounting.
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault(); // we show our own button instead of the browser's banner
  deferred = e as BeforeInstallPromptEvent;
  useInstall.setState({ canInstall: true });
});

window.addEventListener("appinstalled", () => {
  deferred = null;
  useInstall.setState({ canInstall: false });
});

export async function promptInstall() {
  if (!deferred) return;
  await deferred.prompt();
  await deferred.userChoice;
  deferred = null;
  useInstall.setState({ canInstall: false });
}
