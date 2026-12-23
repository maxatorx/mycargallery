import { tr } from "../utils/language.js";
import { useEffect, useRef, useState } from "react";
import { useUser } from "../context/UserContext";
import cars from "../data/cars";

const valid = new Set(cars.map((c) => c.id));
const ids = (list) =>
  Array.isArray(list) ? list.filter((id) => valid.has(id)) : [];
function decode(raw) {
  if (raw.length > 4000000) throw Error();
  const data = JSON.parse(raw);
  if (
    data.format !== "mcg-v1" ||
    !Array.isArray(data.favorites) ||
    !data.notes ||
    !data.stats
  )
    throw Error();
  const notes = {};
  for (const [id, note] of Object.entries(data.notes)) {
    if (!valid.has(+id)) continue;
    notes[id] = Object.fromEntries(
      Object.entries(note).filter(([key, v]) =>
        key === "star" ? typeof v === "boolean" : typeof v === "string",
      ),
    );
  }
  const stats = Object.fromEntries(
    Object.entries(data.stats).filter(([key, v]) =>
      key === "day" ? typeof v === "string" : Number.isSafeInteger(v) && v >= 0,
    ),
  );
  if (data.stats.garage) stats.garage = ids(data.stats.garage).slice(0, 5);
  return {
    notes,
    stats,
    favorites: ids(data.favorites),
    recent: ids(data.recent),
  };
}
export default function Sync({ prefs, favorites, save }) {
  const { user, setUser } = useUser();
  const [handle, link] = useState(null);
  const [message, status] = useState("");
  const previous = useRef("");
  const busy = useRef(false);
  const snapshot = JSON.stringify({
    format: "mcg-v1",
    favorites: ids(favorites),
    notes: prefs.notes || {},
    stats: prefs.stats || {},
    recent: ids(prefs.recent),
  });
  function restore(raw) {
    const incoming = decode(raw);
    if (
      !confirm(
        tr("Remplacer les favoris du catalogue, le carnet, les scores et l’historique de ce navigateur par ceux du fichier ?"),
      )
    )
      return false;
    if (user)
      setUser({
        ...user,
        favorites: [
          ...(user.favorites || []).filter((c) => !valid.has(c.id)),
          ...cars.filter((c) => incoming.favorites.includes(c.id)),
        ],
      });
    save((old) => ({ ...old, ...incoming }));
    previous.current = raw;
    status(tr("Données importées."));
    return true;
  }
  async function connect() {
    try {
      const [file] = await window.showOpenFilePicker({
        types: [
          {
            description: "MyCarGallery",
            accept: { "application/json": [".json"] },
          },
        ],
      });
      if ((await file.requestPermission({ mode: "readwrite" })) !== "granted") {
        status(tr("Autorisation de lecture et écriture nécessaire."));
        return;
      }
      const raw = await (await file.getFile()).text();
      if (raw !== snapshot && !restore(raw)) return;
      previous.current = raw;
      link(file);
    } catch (e) {
      if (e.name !== "AbortError") status(tr("Impossible de lire ce fichier."));
    }
  }
  useEffect(() => {
    if (!handle) return;
    let active = true;
    async function sync() {
      if (busy.current) return;
      busy.current = true;
      try {
        const other = await (await handle.getFile()).text();
        if (!active) return;
        if (other !== previous.current) {
          if (snapshot !== previous.current || !restore(other)) {
            link(null);
            status(
              tr("Fichier modifié ailleurs. Liaison suspendue pour éviter un écrasement."),
            );
          }
        } else if (snapshot !== previous.current) {
          const writer = await handle.createWritable();
          await writer.write(snapshot);
          await writer.close();
          previous.current = snapshot;
          status(tr("Fichier mis à jour."));
        }
      } catch {
        link(null);
        status(tr("Liaison interrompue. Vérifie les droits du fichier."));
      } finally {
        busy.current = false;
      }
    }
    const timer = setInterval(sync, 3500);
    return () => {
      active = false;
      clearInterval(timer);
    };
  });
  return (
    <details className="sync">
      <summary>
        {tr("Sauvegarde et synchronisation")} {handle ? "· active" : ""}
      </summary>
      <p>
        {tr("Enregistre ce fichier privé dans ton dossier synchronisé. Il contient tes favoris du catalogue, tes notes et lieux, ton historique et tes scores. Relie le même fichier dans chaque navigateur compatible. La liaison dure tant que cette page reste ouverte.")}
      </p>
      <a
        download="MyCarGallery.json"
        href={
          "data:application/json;charset=utf-8," + encodeURIComponent(snapshot)
        }
      >
        {tr("Exporter")}
      </a>
      {window.showOpenFilePicker && (
        <button onClick={handle ? () => link(null) : connect}>
          {handle ? tr("Déconnecter") : tr("Relier un fichier")}
        </button>
      )}
      {!handle && (
        <label>
          {tr("Importer")}{" "}
          <input
            type="file"
            accept=".json"
            onChange={async (e) => {
              try {
                restore(await e.target.files[0].text());
              } catch {
                status(tr("Sauvegarde invalide."));
              }
            }}
          />
        </label>
      )}
      <p role="status">{message}</p>
    </details>
  );
}
