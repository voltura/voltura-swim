import { base, isMarketChooser, marketHome, preferredMarket } from "./markets.ts";

const preferred = isMarketChooser() && location.pathname === base && !location.search && preferredMarket();
if (preferred) location.replace(marketHome(preferred));
else void import("./main.ts");
