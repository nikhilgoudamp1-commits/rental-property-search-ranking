
import React, { useEffect, useMemo, useState } from "react";
import "./App.css";
import PropertyDetails from "./propertydetails";
import AdminDashboard from "./AdminDashboard";

// ==========================================
// 73 SAMPLE PROPERTY LISTINGS
// ==========================================

const locations = [
  "Vidyanagar, Hubballi",
  "Keshwapur, Hubballi",
  "Unkal, Hubballi",
  "Gokul Road, Hubballi",
  "Deshpande Nagar, Hubballi",
  "Navanagar, Hubballi",
  "Akshay Colony, Hubballi",
  "Kusugal Road, Hubballi",
  "Old Hubballi, Hubballi",
  "Saptapur, Hubballi",
  "Siddharoodha Math Road, Hubballi",
  "Bairidevarkoppa, Hubballi",
  "Manjunath Nagar, Hubballi"
];

const propertyTypes = [
  "Apartment",
  "Independent House",
  "PG"
];

const furnishingTypes = [
  "Furnished",
  "Semi-furnished",
  "Unfurnished"
];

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

const propertyData = Array.from({ length: 73 }, (_, index) => {
  const id = index + 1;

  const type = propertyTypes[index % propertyTypes.length];

  const bedrooms =
    type === "PG"
      ? 1
      : ((Math.floor(index / 3) % 4) + 1);

  const furnishing = furnishingTypes[
    Math.floor(index / 2) % furnishingTypes.length
  ];

  const location = locations[
    (index * 5 + Math.floor(index / 4)) % locations.length
  ];

  const rent = type === "PG"
    ? 4000 + ((index * 700) % 3500)
    : type === "Apartment"
    ? 7000 + ((index * 1300) % 14000)
    : 11000 + ((index * 1700) % 20000);

  const availability =
    index % 5 === 0 || index % 11 === 0
      ? "Not Available"
      : "Available";

  const name =
    type === "PG"
      ? `PG Accommodation ${id}`
      : type === "Apartment"
      ? `${bedrooms}BHK Apartment ${id}`
      : `${bedrooms}BHK Independent House ${id}`;

  return {
    id,
    name,
    location,
    rent,
    type,
    bedrooms,
    furnishing,
    availability,
    image: propertyImages[index % propertyImages.length],
    description:
      `${name} located in ${location}. ` +
      `This sample ${type.toLowerCase()} offers ${bedrooms} bedroom(s), ` +
      `${furnishing.toLowerCase()} facilities and a monthly rent of ₹${rent.toLocaleString("en-IN")}.`
  };
});

// ==========================================
// DEMO PROPERTY RANKING
// ==========================================

const demoRanking = Object.fromEntries(
  propertyData.map((property, index) => [
    property.id,
    {
      score: Math.max(60, 98 - ((index * 7) % 35)),
      reason:
        `${property.furnishing} ${property.bedrooms}-bedroom ` +
        `${property.type.toLowerCase()} in ${property.location.split(",")[0]}.`
    }
  ])
);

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
    return propertyData.filter((property) => {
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
  }, [searchFilters]);

  // Visible properties
  const visibleProperties = useMemo(() => {
    let result = showFavorites
      ? propertyData.filter((property) =>
          favoriteIds.includes(property.id)
        )
      : [...filteredProperties];

    if (rankingMode && !showFavorites) {
      result.sort(
        (a, b) => demoRanking[b.id].score - demoRanking[a.id].score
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
    filteredProperties,
    rankingMode,
    sortBy
  ]);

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
        properties={propertyData}
        favoriteCount={favoriteIds.length}
        onClose={() => {
          setShowAdminDashboard(false);
          setAdminEmail("");
          setAdminPassword("");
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
            ? demoRanking[selectedProperty.id]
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
              <strong>{propertyData.length}</strong>
              <span>Sample properties</span>
            </div>

            <div className="stat-item">
              <strong>
                {new Set(propertyData.map((p) => p.type)).size}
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
                    ? "Properties arranged by the sample matching scores."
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
                    Discover properties ordered by the sample matching score.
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
                    <strong>Best Match demonstration:</strong> Sample scores
                    are used for frontend testing. Actual ranking will come
                    from your friend's backend engine.
                  </div>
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
                              #{index + 1} · {demoRanking[property.id].score}% match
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
                              {demoRanking[property.id].reason}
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

                ) : (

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

            <form
              onSubmit={(e) => {
                e.preventDefault();

                setAdminOpen(false);
                setShowAdminDashboard(true);
              }}
            >

              <label htmlFor="adminEmail">
                Email address
              </label>

              <input
                id="adminEmail"
                type="email"
                required
                placeholder="admin@example.com"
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

              <button className="admin-submit" type="submit">
                Sign in →
              </button>

            </form>

            <small>
              Demo interface · Authentication not connected
            </small>

          </div>
        </div>
      )}

    </div>
  );
}

export default App;
