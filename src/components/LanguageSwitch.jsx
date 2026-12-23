import {
  american,
  english,
  switchLanguage,
  switchUnits,
} from "../utils/language";

function UnitSwitch() {
  const target = american
    ? "EU · km/h, kg, €, " + (english ? "PS" : "ch")
    : "US · mph, lb, $, HP";
  const label = (english ? "Switch to " : "Passer au format ") + target;
  return (
    <button
      className="unitSwitch"
      type="button"
      onClick={switchUnits}
      title={label}
      aria-label={label}
    >
      <svg
        viewBox="0 0 20 20"
        width="17"
        height="17"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M2 6h15l-4-4M18 14H3l4 4" />
      </svg>
      {american ? "US" : "EU"}
    </button>
  );
}

export default function LanguageSwitch() {
  const label = english ? "Switch to French" : "Passer en anglais";
  return (
    <div className="displayPreferences">
      <button
        className="languageSwitch"
        type="button"
        onClick={switchLanguage}
        title={label}
        aria-label={label}
      >
        <svg viewBox="0 0 60 36" width="25" height="15" aria-hidden="true">
          {english ? (
            <>
              <path fill="#fff" d="M0 0h60v36H0z" />
              <path fill="#002395" d="M0 0h20v36H0z" />
              <path fill="#ed2939" d="M40 0h20v36H40z" />
            </>
          ) : (
            <>
              <path fill="#012169" d="M0 0h60v36H0z" />
              <path stroke="white" strokeWidth="7" d="M0 0l60 36M60 0L0 36" />
              <path
                fill="#c8102e"
                d="M0 0l30 18h-5L0 3zm60 36L30 18h5l25 15zM60 0L30 18v-3L55 0zM0 36l30-18v3L5 36z"
              />
              <path stroke="white" strokeWidth="12" d="M30 0v36M0 18h60" />
              <path stroke="#c8102e" strokeWidth="7" d="M30 0v36M0 18h60" />
            </>
          )}
        </svg>
      </button>
      <UnitSwitch />
    </div>
  );
}
