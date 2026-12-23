import categories from "./categories.en.json" with { type: "json" };
import { american, english, tr } from "./language.js";
import { dollarPrice } from "./currency.js";
import { displaySpeed } from "./speed.js";
import { displayWeight } from "./weight.js";

function engineName(text) {
  return text
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(
      /Deux moteurs électriques · transmission intégrale/i,
      "Dual electric motors · AWD",
    )
    .replace(/BVA ZF 6 rapports/g, "ZF 6-speed automatic")
    .replace(/hybride léger/gi, "mild hybrid")
    .replace(/hybride rechargeable/gi, "plug-in hybrid")
    .replace(/hybride/gi, "hybrid")
    .replace(/moteur à hélice/gi, "propeller motor")
    .replace(/(\d+) cylindres en ligne/gi, "inline-$1")
    .replace(/bicylindre parallèle/gi, "parallel twin")
    .replace(/bicylindre/gi, "twin-cylinder")
    .replace(/monocylindre/gi, "single-cylinder")
    .replace(/trois-cylindres/gi, "three-cylinder")
    .replace(/quatre-cylindres/gi, "four-cylinder")
    .replace(/cylindres?/gi, "cylinder")
    .replace(/atmosphérique/gi, "naturally aspirated")
    .replace(/biturbo/gi, "twin-turbo")
    .replace(/compresseur/gi, "supercharged")
    .replace(/[eé]lectrique/gi, "electric")
    .replace(/essence/gi, "petrol")
    .replace(/Rallye/g, "Rally");
}

// One metric horsepower (ch, CV, PS) is 735.49875 W. One mechanical HP is 745.699872 W.
export function mechanicalPower(value) {
  const match = String(value)
    .trim()
    .match(/^([\d\s]+(?:[.,]\d+)?)\s*(?:ch|cv|ps)$/i);
  if (!match) return value;
  const metric = Number(match[1].replace(/\s/g, "").replace(",", "."));
  const hp = (metric * 735.49875) / 745.699872;
  return hp.toFixed(/[.,]/.test(match[1]) ? 1 : 0) + " HP";
}

function displaySpecifications(car) {
  return {
    ...car,
    topSpeed: displaySpeed(car.topSpeed),
    weight: displayWeight(car.weight),
    power: american
      ? mechanicalPower(car.power)
      : english
        ? String(car.power)
            .replace(/\b(ch|cv)\b/gi, "PS")
            .replace(",", ".")
        : car.power,
    price: american ? dollarPrice(car.price) : car.price,
  };
}

export function localCars(cars = []) {
  return cars.map(displaySpecifications);
}

export function catalogueCar(car) {
  const result = displaySpecifications(car);
  if (!english) return result;
  return {
    ...result,
    category: categories[car.category] ?? car.category,
    engine: car.engine && engineName(car.engine),
    weightLabel: tr(car.weightLabel),
    price: tr(result.price),
    unitsProduced:
      typeof car.unitsProduced === "string"
        ? car.unitsProduced.replace("1 (unique)", "1 (one-off)")
        : car.unitsProduced,
  };
}
