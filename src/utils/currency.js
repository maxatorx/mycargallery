import { american } from "./language.js";

// ECB reference rate, 22 December 2026. Keep the gallery usable offline.
// https://www.ecb.europa.eu/stats/eurofxref/eurofxref-daily.xml
const usdPerTenThousandEuros = 10690;

export function dollars(euros) {
  return Math.round((euros * usdPerTenThousandEuros) / 10000);
}

export function formatMoney(amount) {
  return american ? "$" + amount.toLocaleString("en-US") : amount.toLocaleString("fr-FR") + " €";
}

export function dollarPrice(price) {
  if (price == null) return price;
  const amount = String(price).trim().replace(/\s/g, "");
  if (!/^€?\d+(,\d{3})*€?$/.test(amount)) return price;
  const euros = Number(amount.replace(/[€,]/g, ""));
  return "$" + dollars(euros).toLocaleString("en-US");
}
