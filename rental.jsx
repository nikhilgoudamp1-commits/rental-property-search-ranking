
import React from "react";
import "./rental.css";

const properties = [
  {
    name: "Modern 2BHK Apartment",
    location: "Vidyanagar, Hubballi",
    rent: "₹12,000",
    beds: 2,
    type: "Apartment",
    image: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=700"
  },
  {
    name: "Luxury Family House",
    location: "Keshwapur, Hubballi",
    rent: "₹18,000",
    beds: 3,
    type: "Independent House",
    image: "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=700"
  },
  {
    name: "Comfortable 1BHK Flat",
    location: "Unkal, Hubballi",
    rent: "₹8,000",
    beds: 1,
    type: "Apartment",
    image: "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=700"
  }
];

function App() {
  return (
    <div className="app">
      <nav className="navbar">
        <h2 className="logo">Rent<span>Finder.</span></h2>
        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#properties">Properties</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </div>
        <button className="login-btn">Admin Login</button>
      </nav>

      <section className="hero" id="home">
        <div className="hero-content">
          <p className="tagline">FIND YOUR PERFECT HOME</p>
          <h1>Find a Place You'll<br />
            <span>Love to Live.</span>
          </h1>
          <p>
            Discover rental properties that match your
            budget, lifestyle and location.
          </p>

          <div className="search-box">
            <input placeholder="Enter location" />
            <input type="number" placeholder="Min Rent ₹" />
            <input type="number" placeholder="Max Rent ₹" />
            <button onClick={() =>
              document.getElementById("properties").scrollIntoView({
                behavior: "smooth"
              })
            }>
              Search
            </button>
          </div>
        </div>
      </section>

      <section className="categories">
        <h2>Explore Properties</h2>
        <p>Find the right property for your needs.</p>
        <div className="category-list">
          <div>🏢 Apartments</div>
          <div>🏡 Independent Houses</div>
          <div>🛏️ PG / Rooms</div>
        </div>
      </section>

      <section className="properties" id="properties">
        <div className="section-heading">
          <div>
            <h2>Featured Properties</h2>
            <p>Explore some of our available rental homes.</p>
          </div>
          <a href="#properties">View All</a>
        </div>

        <div className="property-grid">
          {properties.map((property, index) => (
            <div className="property-card" key={index}>
              <img src={property.image} alt={property.name} />
              <div className="property-info">
                <span className="property-type">{property.type}</span>
                <h3>{property.name}</h3>
                <p>📍 {property.location}</p>
                <p>🛏️ {property.beds} Bedroom(s)</p>
                <div className="property-bottom">
                  <h3>{property.rent}<small>/month</small></h3>
                  <button>View Details</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="about" id="about">
        <h2>Why Choose RentFinder?</h2>
        <p>
          Our system helps tenants search, filter and rank
          rental properties based on their preferences.
        </p>
      </section>

      <footer id="contact">
        <h2>RentFinder.</h2>
        <p>Rental Property Search and Ranking System</p>
        <p>© 2026 RentFinder. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;
