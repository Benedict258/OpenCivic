import { render } from "preact";
import { useEffect } from "preact/hooks";
import { App } from "./app.tsx";
import { Landing } from "./landing.tsx";
import { appRoute, navigate, upgradeLegacyHash, usePath } from "./router.tsx";
import "./fonts.css";
import "./styles.css";

upgradeLegacyHash();

function Root() {
  const path = usePath();
  const route = appRoute(path);
  useEffect(() => {
    // Unknown paths go to the landing page.
    if (path !== "/" && !route) navigate("/", true);
  }, [path, route]);
  return route ? <App route={route} /> : <Landing />;
}

render(<Root />, document.getElementById("app")!);

if ("serviceWorker" in navigator && import.meta.env.PROD) {
  navigator.serviceWorker.register("/sw.js").catch(() => undefined);
}
