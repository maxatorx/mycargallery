import { american } from "./language.js";

const kmPerMile = 1.609344;
export const speedUnit = american ? "mph" : "km/h";
export const distanceUnit = american ? "mi" : "km";

export function displaySpeed(kmh) {
  return american ? Math.round(kmh / kmPerMile) : kmh;
}

export function storedSpeed(value) {
  return american ? Math.round(Number(value) * kmPerMile) : Number(value);
}
