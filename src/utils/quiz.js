import { displayWeight, formatWeight, weightPerPower } from "./weight.js";
import { speedUnit, displaySpeed, distanceUnit } from "./speed.js";
import { american, english, numberLocale, tr } from "./language.js";
function shuffled(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
const name = (c) => c.brand + " " + c.model;
const fmt = (n) => n.toLocaleString(numberLocale);
const unique = (items, key) => [
  ...new Map(items.map((item) => [key(item), item])).values(),
];
const power = (c) => parseFloat(String(c.power).replace(",", "."));
const ratio = (c) => Math.round((power(c) * 1000) / c.weight);
const decade = (c) => Math.floor(c.year / 10) * 10;

export function makeQuiz(cars, day) {
  let seed = Number(day?.replaceAll("-", ""));
  function random() {
    if (!day) return Math.random();
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  const shuffle = (items) => shuffled(items, random);
  const pool = unique(
    shuffle(
      cars.filter(
        (c) =>
          c.year >= 1900 &&
          power(c) > 0 &&
          c.weight > 0 &&
          c.acceleration > 0 &&
          c.topSpeed > 0 &&
          c.images?.length,
      ),
    ),
    name,
  );
  const used = new Set();
  const rounds = [];
  function add(theme, title, options, correct, why, car, extra = {}) {
    rounds.push({
      theme,
      title,
      options: shuffle(options),
      correct,
      why,
      car,
      ...extra,
    });
    if (car) used.add(name(car));
  }
  function draw(test = () => true) {
    return shuffle(pool.filter((c) => !used.has(name(c)) && test(c)));
  }
  const photo = draw(
    (c) => pool.filter((x) => x.brand === c.brand).length >= 5,
  )[0];
  const siblings = draw(
    (c) => c.brand === photo.brand && c.model !== photo.model,
  ).slice(0, 3);
  add(
    tr("Coup d’œil"),
    tr("Quel modèle se cache sur cette photo ?"),
    [photo, ...siblings].map(name),
    name(photo),
    name(photo) + " · " + photo.year + " · " + photo.engine,
    photo,
    { photo: true, hint: tr("Année ") + photo.year + " · " + photo.power },
  );
  const brands = unique(
    draw((c) => c.country && c.founded > 1800),
    (c) => c.brand,
  );
  const origins = unique(brands, (c) => c.country).slice(0, 4);
  const first = origins[0];
  add(
    tr("Passeport"),
    tr("Quel est le pays d’origine de la marque ") + first.brand + (english ? "?" : " ?"),
    origins.map((c) => c.country),
    first.country,
    first.brand +
      " · " +
      first.country +
      tr(" · Fondation en ") +
      first.founded +
      ".",
    first,
  );
  const founders = unique(
    brands.filter((c) => c.brand !== first.brand),
    (c) => c.founded,
  )
    .slice(0, 4)
    .sort((a, b) => a.founded - b.founded);
  add(
    tr("Histoire"),
    tr("Laquelle de ces marques a été fondée en premier ?"),
    founders.map((c) => c.brand),
    founders[0].brand,
    founders.map((c) => c.brand + " (" + c.founded + ")").join(" → "),
    founders[0],
  );
  const countries = Object.groupBy(
    draw((c) => c.country),
    (c) => c.country,
  );
  const home = shuffle(
    Object.values(countries)
      .map((group) => unique(group, (c) => c.brand))
      .filter((group) => group.length >= 3),
  )[0].slice(0, 3);
  const intruder = draw((c) => c.country && c.country !== home[0].country)[0];
  add(
    tr("L’intrus"),
    tr("Trois marques partagent le même pays d’origine. Quelle est l’intruse ?"),
    [...home, intruder].map((c) => c.brand),
    intruder.brand,
    intruder.brand +
      " · " +
      intruder.country +
      tr(". Les trois autres marques ont la même origine (") +
      home[0].country +
      ").",
    intruder,
  );
  const engines = unique(
    draw(
      (c) =>
        !/V(6|8|10|12)/i.test(c.model) && /\bV(6|8|10|12)\b/i.test(c.engine),
    ),
    (c) => c.engine.match(/\bV(6|8|10|12)\b/i)[0].toUpperCase(),
  );
  const motor = engines[0];
  add(
    tr("Sous le capot"),
    tr("Quelle architecture moteur équipe ce modèle de ") + motor.year + (english ? "?" : " ?"),
    ["V6", "V8", "V10", "V12"],
    motor.engine.match(/\bV(6|8|10|12)\b/i)[0].toUpperCase(),
    name(motor) + " · " + motor.engine + " · " + motor.power,
    motor,
    { clue: name(motor) },
  );
  const mystery = unique(
    draw((c) => c.country),
    (c) => c.country,
  ).slice(0, 4);
  const secret = mystery[0];
  add(
    tr("Portrait-robot"),
    tr("Quel modèle correspond aux trois indices ?"),
    mystery.map(name),
    name(secret),
    name(secret) + " · " + secret.engine + " · " + secret.topSpeed + " " + speedUnit,
    secret,
    { clue: [secret.country, secret.year, secret.power].join("   ·   ") },
  );
  const vintage = unique(draw(), decade)
    .slice(0, 4)
    .sort((a, b) => a.year - b.year);
  add(
    tr("Chronologie"),
    tr("Lequel de ces modèles est le plus ancien dans la galerie ?"),
    vintage.map(name),
    name(vintage[0]),
    vintage.map((c) => name(c) + " (" + c.year + ")").join(" → "),
    vintage[0],
  );
  const sprint = random() < 0.5;
  const metric = (c) => (sprint ? c.acceleration : c.topSpeed);
  const racers = unique(
    draw((c) => c.acceleration < 5 && c.topSpeed >= displaySpeed(250)),
    metric,
  )
    .slice(0, 4)
    .sort((a, b) => (sprint ? 1 : -1) * (metric(a) - metric(b)));
  add(
    tr("Sur la piste"),
    sprint
      ? tr("Qui atteint 100 km/h en premier, départ arrêté ?")
      : tr("Qui atteint la plus grande vitesse de pointe ?"),
    racers.map(name),
    name(racers[0]),
    racers
      .map((c) => name(c) + " · " + fmt(metric(c)) + (sprint ? " s" : " " + speedUnit))
      .join(" / "),
    racers[0],
  );
  const duel = draw((c) => c.weight > displayWeight(700) && power(c) > 200);
  const heavy = duel.find((c) =>
    duel.some(
      (x) =>
        x.weight < c.weight && power(x) < power(c) && ratio(x) > ratio(c) + 10,
    ),
  );
  const light = duel.find(
    (x) => power(x) < power(heavy) && ratio(x) > ratio(heavy) + 10,
  );
  const pair = shuffle([light, heavy]);
  const perTon = random() < 0.5;
  add(
    tr("Le piège du poids"),
    perTon
      ? tr("Qui développe le plus de chevaux par tonne ?")
      : tr("Qui doit déplacer le plus de kilos par cheval ?"),
    pair.map(name),
    name(perTon ? light : heavy),
    pair
      .map(
        (c) =>
          name(c) +
          " · " +
          (perTon && !american
            ? fmt(ratio(c)) + tr(" ch/t")
            : weightPerPower(c.weight, power(c)) + tr(" kg/ch")),
      )
      .join(" / ") +
      (perTon
        ? tr(". Divise la puissance par la masse en tonnes.")
        : tr(". Divise le poids en kilos par la puissance.")),
    perTon ? light : heavy,
    {
      clue: pair
        .map(
          (c) => name(c) + " · " + c.power + tr(" pour ") + formatWeight(c.weight),
        )
        .join("\n"),
    },
  );
  const minutes = shuffle([15, 20, 30, 45])[0];
  const speed = draw(
    (c) => c.topSpeed >= displaySpeed(180) && (c.topSpeed * minutes) % 60 === 0,
  )[0];
  const distance = (speed.topSpeed * minutes) / 60;
  const formatDistance = (n) => fmt(n) + " " + distanceUnit;
  add(
    tr("Calcul express"),
    tr("À vitesse maximale constante, quelle distance parcourrait ce modèle en ") +
      minutes +
      tr(" minutes ?"),
    [distance - 20, distance, distance + 15, distance + 30].map(formatDistance),
    formatDistance(distance),
    tr("Multiplie la vitesse par la durée en heures. ") +
      speed.topSpeed +
      " × " +
      minutes +
      " ÷ 60 = " +
      formatDistance(distance) +
      ".",
    speed,
    { clue: name(speed) + " · " + speed.topSpeed + " " + speedUnit },
  );
  return [rounds[0], ...shuffle(rounds.slice(1))];
}
