import { isArmsCreditsPage } from "./html.ts";
import { prepareCatalogue } from "./live-catalogue.ts";
import { base, isMarketChooser, marketHome, preferredMarket } from "./markets.ts";

const preferred = isMarketChooser() && location.pathname === base && !location.search && preferredMarket();
const root = document.documentElement;
root.dataset.swimStarting = "app";
if (preferred) location.replace(marketHome(preferred));
else {
  const initial = isMarketChooser() || isArmsCreditsPage() ? undefined : prepareCatalogue();
  void import("./main.ts").then(app => app.start(initial)).finally(() => { delete root.dataset.swimStarting; });
}
