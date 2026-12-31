// Shared by server.js and src/App.jsx so the preview always equals the saved total.
const PRICE_PER_KG = {wash: 15000, wash_dry: 20000, wash_iron: 30000};

export function calculateTotal(service, weight, express) {
  let total = PRICE_PER_KG[service] * weight;
  if (weight >= 5) total = total - total * 0.1;
  if (express) total = total * 1.3;
  return Math.round(total);
}
