import { promptInstall, useInstall } from "../pwa/install";

export function InstallButton() {
  const canInstall = useInstall((s) => s.canInstall);
  if (!canInstall) return null;
  return (
    <button
      onClick={promptInstall}
      className="rounded-full bg-black px-3 py-1 text-sm text-white"
    >
      Install app
    </button>
  );
}
