
import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import PropertyDetails from "./propertydetails";
import AdminDashboard from "./AdminDashboard";

// ==========================================
// BACKEND API CONFIGURATION
// ==========================================

const API_BASE_URL = "http://127.0.0.1:5000";

const propertyImages = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900",
  "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=900",
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=900",
  "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=900",
  "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?w=900",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=900"
];

// Convert the Flask API's database fields into the names used by this UI.
function normalizeProperty(row, index = 0) {
  const amenities = Array.isArray(row.amenities) ? row.amenities : [];
  const matchedAmenities = Array.isArray(row.matched_amenities)
    ? row.matched_amenities
    : [];
  const rawLocation = row.location;
  const location = typeof rawLocation === "string"
    ? rawLocation
    : rawLocation && typeof rawLocation === "object"
      ? [rawLocation.locality, rawLocation.city, rawLocation.state].filter(Boolean).join(", ")
      : [row.locality, row.city, row.state].filter(Boolean).join(", ");
  const rawType = String(row.property_type ?? row.type_name ?? row.type ?? "Property");
  const type = /pg|room/i.test(rawType) ? "PG" : rawType;
  const status = String(row.status ?? "published").toLowerCase();
  const availability = ["published", "available"].includes(status)
    ? "Available"
    : "Not Available";
  const furnishing = amenities.some((item) => /furnished/i.test(String(item)))
    ? "Furnished"
    : "Unfurnished";
  const rent = Number(row.monthly_rent ?? row.rent ?? 0) || 0;
  const name = row.title ?? row.name ?? `Rental Property ${row.property_id ?? row.id ?? index + 1}`;
  const score = Number(row.ranking_score ?? row.score ?? 0) || 0;

  return {
    id: Number(row.property_id ?? row.id ?? index + 1),
    name,
    location: location || "Location not specified",
    rent,
    type,
    bedrooms: Number(row.bedrooms ?? 0),
    bathrooms: Number(row.bathrooms ?? 0),
    area_sqft: Number(row.area_sqft ?? 0),
    furnishing,
    availability,
    status,
    amenities,
    matchedAmenities,
    image: row.image_url || row.image || propertyImages[index % propertyImages.length],
    description: row.description || `${name} located in ${location || "Hubballi"}.`,
    rankingScore: score,
    rankingReason: matchedAmenities.length
      ? `Matched amenities: ${matchedAmenities.join(", ")}`
      : "Match score calculated by the backend ranking engine."
  };
}

// ==========================================
// INITIAL FILTERS
// ==========================================

const initialFilters = {
  location: "",
  minRent: "",
  maxRent: "",
  type: "All",
  bedrooms: "All",
  furnishing: "All",
  availability: "All"
};

function readFavorites() {
  try {
    const saved = localStorage.getItem("rentFinderFavorites");
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

// ==========================================
// MAIN APP
// ==========================================

function App() {
  const [filters, setFilters] = useState(initialFilters);
  const [searchFilters, setSearchFilters] = useState(initialFilters);
  const [favoriteIds, setFavoriteIds] = useState(readFavorites);
  const [properties, setProperties] = useState([]);
  const [apiLoading, setApiLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showFavorites, setShowFavorites] = useState(false);
  const [rankingMode, setRankingMode] = useState(false);
  const [sortBy, setSortBy] = useState("default");
  const [mobileMenu, setMobileMenu] = useState(false);

  // Admin states
  const [adminOpen, setAdminOpen] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminError, setAdminError] = useState("");
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminProperties, setAdminProperties] = useState([]);

  // Contact form states
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    message: ""
  });

  const [contactMessage, setContactMessage] = useState("");

  // Save favourites
  useEffect(() => {
    localStorage.setItem(
      "rentFinderFavorites",
      JSON.stringify(favoriteIds)
    );
  }, [favoriteIds]);

  // Load the real property records from Flask whenever submitted filters change.
  useEffect(() => {
    const controller = new AbortController();

    async function loadProperties() {
      setApiLoading(true);
      setApiError("");
      const params = new URLSearchParams();
      if (searchFilters.location.trim()) params.set("location", searchFilters.location.trim());
      if (searchFilters.maxRent !== "") params.set("max_rent", searchFilters.maxRent);
      if (searchFilters.bedrooms !== "All") params.set("bedrooms", searchFilters.bedrooms);
      if (searchFilters.type !== "All") {
        params.set("property_type", searchFilters.type === "PG" ? "PG / Room" : searchFilters.type);
      }

      try {
        const query = params.toString();
        const response = await fetch(
          `${API_BASE_URL}/api/properties/search${query ? `?${query}` : ""}`,
          { signal: controller.signal }
        );
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || "Unable to load properties from the backend.");
        }
        const rows = Array.isArray(data.properties) ? data.properties : [];
        setProperties(rows.map((row, index) => normalizeProperty(row, index)));
      } catch (error) {
        if (error.name !== "AbortError") {
          setApiError(error.message || "Could not connect to the Flask backend.");
          setProperties([]);
        }
      } finally {
        if (!controller.signal.aborted) setApiLoading(false);
      }
    }

    loadProperties();
    return () => controller.abort();
  }, [searchFilters]);

  // Search and filter handling
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSearch = (e) => {
    e.preventDefault();

    setSearchFilters({ ...filters });
    setShowFavorites(false);
    setRankingMode(false);
    setSelectedProperty(null);
    setMobileMenu(false);

    document.getElementById("properties")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  const handleBestMatch = () => {
    setSearchFilters({ ...filters });
    setShowFavorites(false);
    setRankingMode(true);
    setSelectedProperty(null);

    document.getElementById("properties")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  const clearFilters = () => {
    setFilters(initialFilters);
    setSearchFilters(initialFilters);
    setRankingMode(false);
    setShowFavorites(false);
    setSortBy("default");
  };

  // Favourite handling
  const toggleFavorite = (id) => {
    setFavoriteIds((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const openFavorites = () => {
    setShowFavorites(true);
    setRankingMode(false);
    setSelectedProperty(null);
    setMobileMenu(false);

    document.getElementById("properties")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  const showAllProperties = () => {
    setShowFavorites(false);
    setSelectedProperty(null);
    setRankingMode(false);
    setMobileMenu(false);
  };

  // Filter properties
  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const locationMatch = property.location
        .toLowerCase()
        .includes(searchFilters.location.trim().toLowerCase());

      const minMatch =
        searchFilters.minRent === "" ||
        property.rent >= Number(searchFilters.minRent);

      const maxMatch =
        searchFilters.maxRent === "" ||
        property.rent <= Number(searchFilters.maxRent);

      const typeMatch =
        searchFilters.type === "All" ||
        property.type === searchFilters.type;

      const bedroomMatch =
        searchFilters.bedrooms === "All" ||
        property.bedrooms === Number(searchFilters.bedrooms);

      const furnishingMatch =
        searchFilters.furnishing === "All" ||
        property.furnishing === searchFilters.furnishing;

      const availabilityMatch =
        searchFilters.availability === "All" ||
        property.availability === searchFilters.availability;

      return (
        locationMatch &&
        minMatch &&
        maxMatch &&
        typeMatch &&
        bedroomMatch &&
        furnishingMatch &&
        availabilityMatch
      );
    });
  }, [properties, searchFilters]);

  // Visible properties
  const visibleProperties = useMemo(() => {
    let result = showFavorites
      ? properties.filter((property) =>
          favoriteIds.includes(property.id)
        )
      : [...filteredProperties];

    if (rankingMode && !showFavorites) {
      result.sort(
        (a, b) => b.rankingScore - a.rankingScore || a.rent - b.rent
      );
    } else if (sortBy === "low") {
      result.sort((a, b) => a.rent - b.rent);
    } else if (sortBy === "high") {
      result.sort((a, b) => b.rent - a.rent);
    }

    return result;
  }, [
    showFavorites,
    favoriteIds,
    properties,
    filteredProperties,
    rankingMode,
    sortBy
  ]);

  // Authenticate against Flask and load the complete admin property list.
  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setAdminError("");
    setAdminLoading(true);

    try {
      const loginResponse = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: adminEmail.trim(), password: adminPassword })
      });
      const loginData = await loginResponse.json();
      if (!loginResponse.ok || !loginData.token) {
        throw new Error(loginData.message || "Admin login failed.");
      }

      const token = loginData.token;
      const propertiesResponse = await fetch(`${API_BASE_URL}/api/admin/properties`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const propertiesData = await propertiesResponse.json();
      if (!propertiesResponse.ok) {
        throw new Error(propertiesData.message || "Unable to load admin properties.");
      }

      const rows = Array.isArray(propertiesData.properties) ? propertiesData.properties : [];
      setAdminProperties(rows.map((row, index) => normalizeProperty(row, index)));
      setAdminOpen(false);
      setShowAdminDashboard(true);
      setAdminPassword("");
    } catch (error) {
      setAdminError(error.message || "Could not connect to admin services.");
    } finally {
      setAdminLoading(false);
    }
  };

  // Contact form
  const handleContactSubmit = (e) => {
    e.preventDefault();

    setContactMessage(
      "Thank you! Your message has been prepared. Connect the contact API to send it to the project team."
    );

    setContactForm({
      name: "",
      email: "",
      message: ""
    });
  };

  // =====================================
  // ADMIN DASHBOARD DISPLAY
  // =====================================

  if (showAdminDashboard) {
    return (
      <AdminDashboard
        properties={adminProperties}
        favoriteCount={favoriteIds.length}
        onClose={() => {
          setShowAdminDashboard(false);
          setAdminEmail("");
          setAdminPassword("");
          setAdminProperties([]);
        }}
      />
    );
  }

  // =====================================
  // PROPERTY DETAILS DISPLAY
  // =====================================

  if (selectedProperty) {
    return (
      <PropertyDetails
        property={selectedProperty}
        onBack={() => setSelectedProperty(null)}
        ranking={
          rankingMode
            ? { score: selectedProperty.rankingScore, reason: selectedProperty.rankingReason }
            : null
        }
      />
    );
  }

  return (
    <div className="app">

      {/* TOP STRIP */}
      <div className="top-strip">
        <div className="container top-strip-inner">
          <span>Find a place you'll love to call home.</span>
          <span>Hubballi, Karnataka</span>
        </div>
      </div>

      {/* NAVBAR */}
      <header className="navbar">
        <div className="container navbar-inner">

          <a
            className="logo"
            href="#home"
            onClick={showAllProperties}
          >
            Rent<span>Finder</span><b>.</b>
          </a>

          <button
            className="mobile-menu-btn"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation"
          >
            {mobileMenu ? "✕" : "☰"}
          </button>

          <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
            <a href="#home" onClick={showAllProperties}>
              Home
            </a>

            <a href="#properties" onClick={showAllProperties}>
              Properties
            </a>

            <button onClick={openFavorites}>
              ♡ Favourites
              <span className="nav-count">
                {favoriteIds.length}
              </span>
            </button>

            <a
              href="#contact"
              onClick={() => setMobileMenu(false)}
            >
              Contact
            </a>
          </nav>

          <button
            className="admin-nav-btn"
            onClick={() => setAdminOpen(true)}
          >
            <span>♙</span> Admin Login
          </button>

        </div>
      </header>

      <main>

        {/* HERO SECTION */}
        <section className="hero" id="home">
          <div className="hero-overlay"></div>

          <div className="container hero-content">
            <div className="hero-copy">

              <span className="eyebrow light-eyebrow">
                <span className="eyebrow-dot"></span>
                YOUR NEXT HOME STARTS HERE
              </span>

              <h1>
                Find a place
                <br />
                <span>to call home.</span>
              </h1>

              <p>
                Discover rental homes that match your lifestyle,
                preferences and budget. Your next chapter starts here.
              </p>

              <div className="hero-actions">
                <a href="#search" className="primary-btn">
                  Explore properties <span>→</span>
                </a>

                <a href="#properties" className="hero-text-link">
                  Browse listings
                </a>
              </div>

              <div className="hero-trust">
                <span>✓ Curated listings</span>
                <span>✓ Easy property search</span>
                <span>✓ Save your favourites</span>
              </div>

            </div>
          </div>

          <div className="hero-bottom-label">
            <span>01</span> FIND YOUR SPACE
          </div>
        </section>

        {/* SEARCH SECTION */}
        <section className="search-section" id="search">
          <div className="container">

            <div className="search-intro">
              <div>
                <span className="eyebrow">SMART PROPERTY SEARCH</span>
                <h2>Let's find your perfect place.</h2>
                <p>
                  Choose your preferences and explore available homes.
                </p>
              </div>
            </div>

            <form className="search-panel" onSubmit={handleSearch}>

              <div className="search-field location-field">
                <label htmlFor="location">LOCATION</label>

                <div className="field-control">
                  <span className="field-icon">⌖</span>

                  <input
                    id="location"
                    name="location"
                    placeholder="Enter area or locality"
                    value={filters.location}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="search-field">
                <label htmlFor="minRent">MINIMUM RENT</label>

                <div className="field-control">
                  <span className="field-icon">₹</span>

                  <input
                    id="minRent"
                    name="minRent"
                    type="number"
                    min="0"
                    placeholder="Min. budget"
                    value={filters.minRent}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="search-field">
                <label htmlFor="maxRent">MAXIMUM RENT</label>

                <div className="field-control">
                  <span className="field-icon">₹</span>

                  <input
                    id="maxRent"
                    name="maxRent"
                    type="number"
                    min="0"
                    placeholder="Max. budget"
                    value={filters.maxRent}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="search-field">
                <label htmlFor="type">PROPERTY TYPE</label>

                <div className="field-control">
                  <span className="field-icon">⌂</span>

                  <select
                    id="type"
                    name="type"
                    value={filters.type}
                    onChange={handleChange}
                  >
                    <option value="All">All types</option>
                    <option value="Apartment">Apartment</option>
                    <option value="Independent House">
                      Independent house
                    </option>
                    <option value="PG">PG / Room</option>
                  </select>
                </div>
              </div>

              <button className="search-submit" type="submit">
                Search <span>→</span>
              </button>

            </form>
          </div>
        </section>

        {/* STATS SECTION */}
        <section className="stats-section">
          <div className="container stats-grid">

            <div className="stat-item">
              <strong>{properties.length}</strong>
              <span>Database properties</span>
            </div>

            <div className="stat-item">
              <strong>
                {new Set(properties.map((p) => p.type)).size}
              </strong>
              <span>Property categories</span>
            </div>

            <div className="stat-item">
              <strong>07</strong>
              <span>Search preferences</span>
            </div>

            <div className="stat-item">
              <strong>24/7</strong>
              <span>Browse anytime</span>
            </div>

          </div>
        </section>

        {/* PROPERTIES SECTION */}
        <section className="properties-section" id="properties">
          <div className="container">

            <div className="section-heading">
              <div>

                <span className="eyebrow">
                  {showFavorites
                    ? "YOUR SAVED COLLECTION"
                    : "EXPLORE RENTALS"}
                </span>

                <h2>
                  {showFavorites
                    ? "Your favourite homes"
                    : rankingMode
                    ? "Your best matches"
                    : "Homes worth discovering."}
                </h2>

                <p>
                  {showFavorites
                    ? "All the properties you've saved in one place."
                    : rankingMode
                    ? "Properties ranked using scores returned by the Flask backend."
                    : "Explore available spaces and find the right fit."}
                </p>

              </div>

              <div className="results-meta">
                <span className="results-count">
                  {visibleProperties.length} properties
                </span>

                {showFavorites && (
                  <button
                    className="text-action"
                    onClick={showAllProperties}
                  >
                    Browse all properties →
                  </button>
                )}
              </div>
            </div>

            <div className="listing-layout">

              {/* FILTER PANEL */}
              <aside className="filter-panel">

                <div className="filter-heading">
                  <div>
                    <span className="eyebrow">REFINE SEARCH</span>
                    <h3>Filters</h3>
                  </div>

                  <button onClick={clearFilters}>
                    Reset
                  </button>
                </div>

                <form onSubmit={handleSearch}>

                  <div className="filter-group">
                    <label htmlFor="filterLocation">Location</label>

                    <input
                      id="filterLocation"
                      name="location"
                      placeholder="Search locality"
                      value={filters.location}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="filter-group">
                    <label>Monthly budget (₹)</label>

                    <div className="budget-inputs">
                      <input
                        name="minRent"
                        type="number"
                        min="0"
                        placeholder="Min"
                        value={filters.minRent}
                        onChange={handleChange}
                      />

                      <input
                        name="maxRent"
                        type="number"
                        min="0"
                        placeholder="Max"
                        value={filters.maxRent}
                        onChange={handleChange}
                      />
                    </div>
                  </div>

                  <div className="filter-group">
                    <label htmlFor="filterType">Property type</label>

                    <select
                      id="filterType"
                      name="type"
                      value={filters.type}
                      onChange={handleChange}
                    >
                      <option value="All">All types</option>
                      <option value="Apartment">Apartment</option>
                      <option value="Independent House">
                        Independent house
                      </option>
                      <option value="PG">PG / Room</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label htmlFor="bedrooms">Bedrooms</label>

                    <select
                      id="bedrooms"
                      name="bedrooms"
                      value={filters.bedrooms}
                      onChange={handleChange}
                    >
                      <option value="All">Any bedrooms</option>
                      <option value="1">1 bedroom</option>
                      <option value="2">2 bedrooms</option>
                      <option value="3">3 bedrooms</option>
                      <option value="4">4 bedrooms</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label htmlFor="furnishing">Furnishing</label>

                    <select
                      id="furnishing"
                      name="furnishing"
                      value={filters.furnishing}
                      onChange={handleChange}
                    >
                      <option value="All">Any furnishing</option>
                      <option value="Furnished">Furnished</option>
                      <option value="Semi-furnished">Semi-furnished</option>
                      <option value="Unfurnished">Unfurnished</option>
                    </select>
                  </div>

                  <div className="filter-group">
                    <label htmlFor="availability">Availability</label>

                    <select
                      id="availability"
                      name="availability"
                      value={filters.availability}
                      onChange={handleChange}
                    >
                      <option value="Available">Available</option>
                      <option value="Not Available">Not available</option>
                      <option value="All">All properties</option>
                    </select>
                  </div>

                  <button className="filter-apply-btn" type="submit">
                    Apply filters →
                  </button>

                  <button
                    className="filter-reset-btn"
                    type="button"
                    onClick={clearFilters}
                  >
                    Clear all filters
                  </button>

                </form>

                <div className="match-card">
                  <span className="match-card-icon">✦</span>
                  <h4>Find your best match</h4>
                  <p>
                    Discover properties ranked by the Flask matching algorithm.
                  </p>

                  <button onClick={handleBestMatch}>
                    Find best match →
                  </button>
                </div>

              </aside>

              {/* PROPERTY RESULTS */}
              <div className="listing-results">

                <div className="listing-toolbar">
                  <div>
                    <span className="toolbar-label">
                      {showFavorites
                        ? "SAVED PROPERTIES"
                        : "PROPERTY COLLECTION"}
                    </span>

                    <p>{visibleProperties.length} results found</p>
                  </div>

                  <div className="sort-control">
                    <label htmlFor="sortBy">Sort by</label>

                    <select
                      id="sortBy"
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                        setRankingMode(false);
                      }}
                    >
                      <option value="default">Recommended</option>
                      <option value="low">Rent: Low to high</option>
                      <option value="high">Rent: High to low</option>
                    </select>
                  </div>
                </div>

                {rankingMode && !showFavorites && (
                  <div className="demo-notice">
                    <strong>Backend ranking:</strong> These match scores are returned
                    by the Flask ranking engine using your search preferences.
                  </div>
                )}

                {apiLoading && (
                  <div className="demo-notice">Loading property listings from the MySQL database...</div>
                )}
                {apiError && (
                  <div className="demo-notice">Backend connection error: {apiError}. Make sure Flask is running on port 5000.</div>
                )}

                {visibleProperties.length > 0 ? (

                  <div className="property-grid">

                    {visibleProperties.map((property, index) => (

                      <article className="property-card" key={property.id}>

                        <div className="property-image-wrap">

                          <img
                            src={property.image}
                            alt={property.name}
                            loading="lazy"
                          />

                          <span className="availability-badge">
                            {property.availability}
                          </span>

                          <button
                            className={`favorite-btn ${
                              favoriteIds.includes(property.id)
                                ? "active"
                                : ""
                            }`}
                            onClick={() => toggleFavorite(property.id)}
                            aria-label="Toggle favourite"
                            title="Toggle favourite"
                          >
                            {favoriteIds.includes(property.id) ? "♥" : "♡"}
                          </button>

                          {rankingMode && (
                            <span className="rank-badge">
                              #{index + 1} · {property.rankingScore}% match
                            </span>
                          )}

                        </div>

                        <div className="property-card-content">

                          <div className="property-card-type">
                            {property.type}
                          </div>

                          <h3>{property.name}</h3>

                          <p className="property-location">
                            <span>⌖</span> {property.location}
                          </p>

                          <div className="property-features">
                            <span>▣ {property.bedrooms} Bedroom(s)</span>
                            <span>▤ {property.furnishing}</span>
                          </div>

                          {rankingMode && (
                            <p className="match-reason">
                              {property.rankingReason}
                            </p>
                          )}

                          <div className="property-card-footer">

                            <div className="property-price">
                              <strong>
                                ₹{property.rent.toLocaleString("en-IN")}
                              </strong>
                              <span>/ month</span>
                            </div>

                            <button
                              onClick={() => setSelectedProperty(property)}
                              className="details-btn"
                            >
                              View details <span>→</span>
                            </button>

                          </div>
                        </div>
                      </article>

                    ))}

                  </div>

                ) : apiLoading ? null : (

                  <div className="empty-state">
                    <span>⌂</span>

                    <h3>
                      {showFavorites
                        ? "No favourites saved yet"
                        : "No properties found"}
                    </h3>

                    <p>
                      {showFavorites
                        ? "Tap the heart on a property to save it here."
                        : "Try adjusting your filters to discover more homes."}
                    </p>

                    <button
                      onClick={
                        showFavorites
                          ? showAllProperties
                          : clearFilters
                      }
                    >
                      {showFavorites
                        ? "Explore properties"
                        : "Clear filters"}
                    </button>
                  </div>

                )}

              </div>
            </div>
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section className="contact-section" id="contact">
          <div className="container contact-layout">

            <div className="contact-copy">
              <span className="eyebrow light-eyebrow">
                WE'RE HERE TO HELP
              </span>

              <h2>
                Have a question?
                <br />
                Let's talk.
              </h2>

              <p>
                Need help finding a rental home? Send us a message using
                the form. We'll be happy to help.
              </p>

              <div className="contact-detail">
                <span>⌖</span>

                <div>
                  <strong>Our location</strong>
                  <p>Hubballi, Karnataka, India</p>
                </div>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleContactSubmit}>

              <h3>Send us a message</h3>
              <p>Fill in your details and message below.</p>

              <label htmlFor="contactName">Your name</label>

              <input
                id="contactName"
                required
                placeholder="Enter your name"
                value={contactForm.name}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    name: e.target.value
                  })
                }
              />

              <label htmlFor="contactEmail">Email address</label>

              <input
                id="contactEmail"
                type="email"
                required
                placeholder="Enter your email"
                value={contactForm.email}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    email: e.target.value
                  })
                }
              />

              <label htmlFor="contactMessage">Message</label>

              <textarea
                id="contactMessage"
                required
                rows="4"
                placeholder="How can we help you?"
                value={contactForm.message}
                onChange={(e) =>
                  setContactForm({
                    ...contactForm,
                    message: e.target.value
                  })
                }
              />

              <button type="submit" className="contact-submit">
                Send message →
              </button>

              {contactMessage && (
                <p className="form-feedback">
                  {contactMessage}
                </p>
              )}

            </form>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container footer-main">

          <div>
            <a className="logo footer-logo" href="#home">
              Rent<span>Finder</span><b>.</b>
            </a>

            <p>Find a place you'll love to call home.</p>
          </div>

          <div className="footer-links">
            <a href="#home">Home</a>
            <a href="#properties">Properties</a>
            <button onClick={openFavorites}>Favourites</button>
            <a href="#contact">Contact</a>
          </div>

        </div>

        <div className="container footer-bottom">
          <span>© 2026 RentFinder. All rights reserved.</span>
          <span>Rental Property Search and Ranking System</span>
        </div>
      </footer>

      {/* ADMIN LOGIN MODAL */}
      {adminOpen && (
        <div
          className="modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              setAdminOpen(false);
            }
          }}
        >

          <div className="admin-modal">

            <button
              className="modal-close"
              onClick={() => setAdminOpen(false)}
              aria-label="Close login"
            >
              ×
            </button>

            <div className="admin-modal-icon">♙</div>

            <span className="eyebrow">
              RENTFINDER MANAGEMENT
            </span>

            <h2>Welcome back.</h2>

            <p>
              Sign in to access the administration interface.
            </p>

            <form onSubmit={handleAdminLogin}>

              <label htmlFor="adminEmail">
                Username
              </label>

              <input
                id="adminEmail"
                type="text"
                required
                placeholder="Enter admin username"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
              />

              <label htmlFor="adminPassword">
                Password
              </label>

              <input
                id="adminPassword"
                type="password"
                required
                placeholder="Enter your password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
              />

              <button className="admin-submit" type="submit" disabled={adminLoading}>
                {adminLoading ? "Signing in..." : "Sign in →"}
              </button>

              {adminError && <p className="form-feedback">{adminError}</p>}
            </form>

            <small>
              Secure login connected to the Flask backend
            </small>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
