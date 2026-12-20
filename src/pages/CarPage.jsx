import { useState } from "react";
import PropTypes from "prop-types";
import CarDetails from "../components/CarDetails";
import LazyImage from "../components/LazyImage";

export default function CardPage({ car }) {
  const [showDetails, setShowDetails] = useState(false);
  const [selectedCar, setSelectedCar] = useState(car);
  const hasImages = car.images && car.images.length > 0;

  const handleSelectCar = (newCar) => {
    setSelectedCar(newCar);
  };

  return (
    <>
      {/* Carte de la voiture */}
      <figure
        className="car-card"
        onClick={() => {
          setSelectedCar(car);
          setShowDetails(true);
        }}
        style={{ cursor: "pointer" }}
      >
        {hasImages ? (
          <LazyImage src={car.images[0]} alt={`${car.brand} ${car.model}`} />
        ) : (
          <div className="no-image-placeholder">
            <p>Aucune image disponible</p>
          </div>
        )}
        <figcaption>
          {car.brand} {car.model}
        </figcaption>
      </figure>

      {/* Popup/carousel au clic */}
      {showDetails && (
        <CarDetails 
          car={selectedCar} 
          onBack={() => setShowDetails(false)}
          onSelectCar={handleSelectCar}
        />
      )}
    </>
  );
}

CardPage.propTypes = {
  car: PropTypes.shape({
    id: PropTypes.number.isRequired,
    brand: PropTypes.string.isRequired,
    model: PropTypes.string.isRequired,
    images: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
};
