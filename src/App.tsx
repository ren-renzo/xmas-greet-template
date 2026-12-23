import { useEffect, useRef, useState, type CSSProperties } from "react";
import { deliveryConfig } from "./pages/landing/deliveryConfig";
import { LandingPage } from "./pages/landing/landingPage";
import { PasswordPage } from "./pages/password/passwordPage";
import { UnlockedPage } from "./pages/password/unlockedPage";

function App() {
  const [page, setPage] = useState<"landing" | "password" | "unlocked">("landing");
  const passwordPage = useRef<HTMLElement>(null);

  useEffect(() => {
    if (page === "password") passwordPage.current?.focus();
  }, [page]);

  if (page === "unlocked") return <UnlockedPage />;

  return page === "password" ? (
    <main
      ref={passwordPage}
      className="delivery-password"
      tabIndex={-1}
      aria-label="Enter code"
      style={
        {
          "--delivery-page-fade": `${deliveryConfig.pageTransitionMs}ms`,
        } as CSSProperties
      }
    >
      <PasswordPage onUnlock={() => setPage("unlocked")} />
    </main>
  ) : (
    <LandingPage onReceive={() => setPage("password")} />
  );
}

export default App;
