import { useEffect, useRef, useState, type CSSProperties } from "react";
import { deliveryConfig } from "./pages/deliveryConfig";
import { LandingPage } from "./pages/landingPage";
import { PasswordPage } from "./pages/passwordPage";

function App() {
  const [hasReceivedGift, setHasReceivedGift] = useState(false);
  const passwordPage = useRef<HTMLElement>(null);

  useEffect(() => {
    if (hasReceivedGift) passwordPage.current?.focus();
  }, [hasReceivedGift]);

  return hasReceivedGift ? (
    <main
      ref={passwordPage}
      className="delivery-password"
      tabIndex={-1}
      aria-label="Enter code"
      style={{ "--delivery-page-fade": `${deliveryConfig.pageTransitionMs}ms` } as CSSProperties}
    >
      <PasswordPage />
    </main>
  ) : (
    <LandingPage onReceive={() => setHasReceivedGift(true)} />
  );
}

export default App;
