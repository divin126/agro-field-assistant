import { useEffect } from "react";
import { AppShell } from "@/components/Shell";
import { AppProvider, useApp } from "@/lib/store";
import { go, useHashRoute } from "@/lib/utils";
import Advice from "@/screens/Advice";
import CropHealth from "@/screens/CropHealth";
import Home from "@/screens/Home";
import Irrigation from "@/screens/Irrigation";
import Profile from "@/screens/Profile";
import Soil from "@/screens/Soil";
import Welcome from "@/screens/Welcome";

export default function App() {
  return (
    <AppProvider>
      <Experience />
    </AppProvider>
  );
}

function Experience() {
  const { onboarded } = useApp();
  const route = useHashRoute();
  const routeKey = `${route.name || "start"}|${route.tab ?? ""}`;

  // Keep the address bar honest about which screen is actually showing.
  useEffect(() => {
    if (!onboarded && route.name !== "welcome") go("welcome");
    else if (onboarded && (route.name === "welcome" || route.name === "")) go("home");
  }, [onboarded, route.name]);

  // Fresh screens start at the top, like a native app would.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [routeKey]);

  if (!onboarded) return <Welcome />;

  const name = route.name === "" ? "home" : route.name;
  const tab = route.tab ?? "irrigation";

  return (
    <AppShell route={{ name: route.name === "" ? "home" : route.name, tab: route.tab }}>
      <div key={routeKey} className="page-enter">
        {name === "farm" ? (
          tab === "soil" ? (
            <Soil />
          ) : tab === "crop" ? (
            <CropHealth />
          ) : (
            <Irrigation />
          )
        ) : name === "advice" ? (
          <Advice />
        ) : name === "profile" ? (
          <Profile />
        ) : (
          <Home />
        )}
      </div>
    </AppShell>
  );
}
