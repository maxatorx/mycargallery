import { useState } from "react";
import PropTypes from 'prop-types';
import CarDetails from "./CarDetails";
import LazyImage from "./LazyImage";

const CarCard = ({ car }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedCar, setSelectedCar] = useState(car);
  
  const hasImages = car.images && car.images.length > 0;
  const imageCount = hasImages ? car.images.length : 0;
  const currentImage = hasImages ? car.images[currentIndex] : null;

  const nextImage = (e) => {
    e.stopPropagation();
    if (imageCount > 1) {
      setCurrentIndex((prev) => (prev + 1) % imageCount);
    }
  };

  const prevImage = (e) => {
    e.stopPropagation();
    if (imageCount > 1) {
      setCurrentIndex((prev) => (prev - 1 + imageCount) % imageCount);
    }
  };

  const handleCardClick = () => {
    setSelectedCar(car);
    setShowDetails(true);
  };

  const handleSelectCar = (newCar) => {
    setSelectedCar(newCar);
  };

  return (
    <>
      <figure
        onClick={handleCardClick}
        style={{ cursor: "pointer", position: "relative" }}
        className="car-card"
      >
        <div className="carousel-container" style={{ position: "relative" }}>
          {hasImages ? (
            <LazyImage
              src={currentImage}
              alt={`${car.brand} ${car.model}`}
              style={{ width: "100%", height: "200px", objectFit: "cover" }}
            />
          ) : (
            <div
              style={{
                width: "100%",
                height: "200px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#ccc",
                color: "#333",
              }}
            >
              Aucune image disponible
            </div>
          )}
          {imageCount > 1 && (
            <>
              <button className="prev-btn" onClick={prevImage} style={buttonStyle}>
                ‹
              </button>
              <button className="next-btn" onClick={nextImage} style={buttonStyle}>
                ›
              </button>
            </>
          )}
        </div>
        <figcaption>
          <h2>{car.brand} {car.model}</h2>
          <p>{car.year} • {car.category} • {car.price}</p>
        </figcaption>
      </figure>

      {showDetails && (
        <CarDetails 
          car={selectedCar} 
          onBack={() => setShowDetails(false)}
          onSelectCar={handleSelectCar}
        />
      )}
    </>
  );
};

CarCard.propTypes = {
  car: PropTypes.shape({
    id: PropTypes.number.isRequired,
    brand: PropTypes.string.isRequired,
    model: PropTypes.string.isRequired,
    year: PropTypes.number,
    category: PropTypes.string,
    price: PropTypes.string,
    images: PropTypes.arrayOf(PropTypes.string),
  }).isRequired,
};

const buttonStyle = {
  position: "absolute",
  top: "50%",
  transform: "translateY(-50%)",
  background: "rgba(0,0,0,0.4)",
  color: "#fff",
  border: "none",
  borderRadius: "50%",
  width: "30px",
  height: "30px",
  fontSize: "20px",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

export default CarCard;
