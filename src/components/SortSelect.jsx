import { tr } from "../utils/language.js";
import React from "react";

const SortSelect = ({ sortOption, setSortOption }) => {
  return (
    <select
      value={sortOption}
      onChange={(e) => setSortOption(e.target.value)}
      className="sort-select"
    >
      <option value="">Trier par...</option>
      <option value="year">Année</option>
      <option value="acceleration">{tr("0–100 km/h")}</option>
      <option value="power">Puissance</option>
      <option value="topSpeed">Vitesse max</option>
      <option value="price">Prix</option>
      <option value="weight">Poids</option>
      <option value="unitsProduced">Exemplaires produits</option>
    </select>
  );
};

export default SortSelect;
