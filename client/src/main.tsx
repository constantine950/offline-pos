import { lazy, StrictMode, Suspense } from "react";
import ReactDOM from "react-dom/client";
import "./pwa/install";
import "./pwa/update";
import "./index.css";

const Landing = lazy(() => import("./landing/Landing"));
const App = lazy(() => import("./App"));

// "/" is the landing page. The till itself lives at "/app".
const showLanding = window.location.pathname === "/";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Suspense fallback={null}>{showLanding ? <Landing /> : <App />}</Suspense>
  </StrictMode>,
);

// Syncing only matters inside the till, not on the landing page.
if (!showLanding) {
  import("./sync/syncEngine").then((m) => m.startSyncEngine());
}
