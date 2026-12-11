import { StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { ToasterContainer } from "./components/global/Toaster.jsx";
import { ReduxProvider } from "./lib/store/provider.jsx";
import AppRouter from "./config/router/AppRouter.jsx";
import "./index.css";
import './App.css'
import ReactQueryProvider from "./lib/query/ReactQueryProvider.jsx";
import Loader from "./components/global/Loader.jsx";

// A new deploy removes the old page files, so a tab opened before it can no longer load them.
// Reload once to pick up the new version; the time check stops a reload loop if it still fails.
window.addEventListener("vite:preloadError", () => {
  const last = Number(sessionStorage.getItem("pi_reloaded_at")) || 0;
  if (Date.now() - last < 10000) return;
  sessionStorage.setItem("pi_reloaded_at", String(Date.now()));
  window.location.reload();
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Suspense fallback={<Loader />}>
      <ReduxProvider>
        <ReactQueryProvider>
          <ToasterContainer />
          <AppRouter />
        </ReactQueryProvider>
      </ReduxProvider>
    </Suspense>
  </StrictMode>
);
