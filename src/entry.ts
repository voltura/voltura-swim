import { base, isMarketChooser, marketHome, preferredMarket } from "./markets.ts";

const preferred = isMarketChooser() && location.pathname === base && !location.search && preferredMarket();
const root = document.documentElement;
root.dataset.swimStarting = "app";
if (preferred) location.replace(marketHome(preferred));
else void import("./main.ts").finally(() => { delete root.dataset.swimStarting; });
