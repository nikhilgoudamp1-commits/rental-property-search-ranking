
import React from "react";
import "./propertydetails.css";

function PropertyDetails({ property, onBack, ranking }) {
  if (!property) return null;

  const rent = Number(property.rent || 0).toLocaleString("en-IN");
  const isAvailable = property.availability === "Available";

  const amenities = Array.isArray(property.amenities)
    ? property.amenities
    : [];

  const specifications = [
    { icon: "🛏️", label: "Bedrooms", value: property.bedrooms },
    { icon: "🚿", label: "Bathrooms", value: property.bathrooms },
    { icon: "⌂", label: "Property Type", value: property.type },
    { icon: "✦", label: "Furnishing", value: property.furnishing },
    {
      icon: "▤",
      label: "Area",
      value: property.area_sqft
        ? `${property.area_sqft} sq. ft.`
        : "Not specified",
    },
    { icon: "●", label: "Availability", value: property.availability },
  ];

  const address = [
    property.location,
    property.pincode ? `PIN: ${property.pincode}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="details-page">
      <header className="details-navbar">
        <a
          href="#home"
          className="details-logo"
          onClick={(e) => {
            e.preventDefault();
            onBack?.();
          }}
        >
          Rent<span>Finder.</span>
        </a>

        <button className="back-btn" onClick={onBack}>
          <span>←</span> Back to Properties
        </button>
      </header>

      <main className="details-container">
        <div className="details-breadcrumb">
          <button onClick={onBack}>Home</button>
          <span>/</span>
          <button onClick={onBack}>Properties</button>
          <span>/</span>
          <strong>{property.name}</strong>
        </div>

        <section className="details-heading">
          <div className="details-heading-info">
            <span className="details-type">{property.type}</span>

            <h1>{property.name}</h1>

            <p className="details-location">
              <span>⌖</span> {address || "Location not specified"}
            </p>
          </div>

          <div className="details-price">
            <span className="price-caption">MONTHLY RENT</span>
            <h2>₹{rent}</h2>
            <span className="price-period">Per month</span>
          </div>
        </section>

        <section className="details-image-section">
          {property.image ? (
            <img
              src={property.image}
              alt={property.name}
              className="details-main-image"
            />
          ) : (
            <div className="details-image-placeholder">
              <span>⌂</span>
              <p>Property photograph unavailable</p>
            </div>
          )}

          <span
            className={`availability-badge ${
              isAvailable ? "available" : "unavailable"
            }`}
          >
            <span className="availability-dot"></span>
            {property.availability || "Status not specified"}
          </span>

          <div className="image-caption">
            <span>PROPERTY DETAILS</span>
            <strong>{property.name}</strong>
          </div>
        </section>

        <div className="details-content-grid">
          <section className="details-main-content">
            {/* Property overview */}
            <div className="details-card">
              <div className="section-heading">
                <div>
                  <span className="section-eyebrow">
                    PROPERTY INFORMATION
                  </span>
                  <h2>Overview</h2>
                </div>
                <span className="section-number">01</span>
              </div>

              <p className="details-description">
                {property.description ||
                  "No property description has been provided."}
              </p>

              <div className="property-specifications">
                {specifications.map((item) => (
                  <div
                    className="specification-item"
                    key={item.label}
                  >
                    <div className="specification-icon">
                      {item.icon}
                    </div>

                    <div>
                      <span>{item.label}</span>
                      <strong>{item.value || "Not specified"}</strong>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Amenities */}
            <div className="details-card">
              <div className="section-heading">
                <div>
                  <span className="section-eyebrow">
                    PROPERTY FEATURES
                  </span>
                  <h2>Amenities & Facilities</h2>
                </div>
                <span className="section-number">02</span>
              </div>

              {amenities.length > 0 ? (
                <div className="property-specifications">
                  {amenities.map((amenity) => (
                    <div
                      className="specification-item"
                      key={amenity}
                    >
                      <div className="specification-icon">✓</div>
                      <div>
                        <strong>{amenity}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="details-description">
                  No amenities have been listed for this property.
                </p>
              )}
            </div>

            {/* Ranking information */}
            {ranking && (
              <div className="details-card ranking-details">
                <div className="section-heading">
                  <div>
                    <span className="section-eyebrow">
                      SMART PROPERTY SEARCH
                    </span>
                    <h2>Your Match Information</h2>
                  </div>
                  <span className="section-number">03</span>
                </div>

                <div className="ranking-content">
                  <div className="details-match-score">
                    <strong>{ranking.score}%</strong>
                    <span>Backend Match Score</span>
                  </div>

                  <div className="ranking-description">
                    <h3>Matching result</h3>
                    <p>{ranking.reason}</p>
                  </div>
                </div>

                <div className="ranking-notice">
                  <span>✦</span>
                  This score is supplied by the Flask backend ranking engine.
                </div>
              </div>
            )}
          </section>

          {/* Rental summary */}
          <aside className="details-sidebar">
            <div className="rent-summary-card">
              <span className="summary-eyebrow">
                RENTAL SUMMARY
              </span>

              <span className="summary-label">
                Monthly rental price
              </span>

              <h2>₹{rent}</h2>
              <p className="summary-period">Per month</p>

              <div className="summary-divider"></div>

              <div className="summary-row">
                <span>Property</span>
                <strong>{property.name}</strong>
              </div>

              <div className="summary-row">
                <span>Location</span>
                <strong>{property.location || "Not specified"}</strong>
              </div>

              <div className="summary-row">
                <span>Bedrooms</span>
                <strong>{property.bedrooms || "Not specified"}</strong>
              </div>

              <div className="summary-row">
                <span>Furnishing</span>
                <strong>{property.furnishing || "Not specified"}</strong>
              </div>

              <div className="summary-row">
                <span>Availability</span>
                <strong className={isAvailable ? "status-available" : ""}>
                  {property.availability || "Not specified"}
                </strong>
              </div>

              <button
                className="details-back-button"
                onClick={onBack}
              >
                Back to Search Results <span>→</span>
              </button>

              <div className="summary-trust">
                <span>✓</span>
                Browse properties with RentFinder
              </div>
            </div>

            <div className="sidebar-help-card">
              <span className="help-icon">?</span>
              <h3>Looking for another home?</h3>
              <p>
                Explore more rental properties and find a place
                that suits your preferences.
              </p>
              <button onClick={onBack}>
                Explore properties →
              </button>
            </div>
          </aside>
        </div>
      </main>

      <footer className="details-footer">
        <div className="footer-brand">
          Rent<span>Finder.</span>
        </div>
        <p>Find a place you'll love to call home.</p>
        <div className="footer-divider"></div>
        <p>© 2026 RentFinder. All Rights Reserved.</p>
      </footer>
    </div>
  );
}

export default PropertyDetails;
