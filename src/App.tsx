import { useState } from "react";
import { GreetingPage } from "./pages/greeting/GreetingPage";
import { preloadGreetingArtwork } from "./pages/greeting/greetingArtwork";
import { LandingPage } from "./pages/landing/LandingPage";
import { PasswordPage } from "./pages/password/PasswordPage";

function App() {
  const [page, setPage] = useState<"landing" | "password" | "greeting">("landing");

  if (page === "password") return <PasswordPage onUnlock={() => setPage("greeting")} />;
  if (page === "greeting") return <GreetingPage />;

  function receiveGift() {
    preloadGreetingArtwork();
    setPage("password");
  }

  return <LandingPage onReceive={receiveGift} />;
}

export default App;
