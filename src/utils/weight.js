import { american } from "./language.js";

const kgPerPound = 0.45359237;
export const weightUnit = american ? "lb" : "kg";

export function displayWeight(kg) {
  const value = Number(String(kg).replace(/\s/g, "").replace(",", "."));
  if (!Number.isFinite(value)) return kg;
  return american ? Math.round(value / kgPerPound) : value;
}

export function storedWeight(value) {
  const amount = Number(value.replace(/[\s,]/g, ""));
  return american ? Math.round(amount * kgPerPound) : value;
}

export function formatWeight(weight) {
  return weight.toLocaleString(american ? "en-US" : "fr-FR") + " " + weightUnit;
}

export function weightPerPower(weight, power) {
  return (weight / power).toLocaleString(american ? "en-US" : "fr-FR", {
    maximumFractionDigits: american ? 2 : 3,
  });
}
