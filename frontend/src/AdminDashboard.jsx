
import React, { useMemo, useState } from "react";
import "./AdminDashboard.css";

function AdminDashboard({
  properties = [],
  onClose,
  favoriteCount = 0,
}) {
  const [activeTab, setActiveTab] = useState("Overview");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const formatRent = (amount) =>
    Number(amount || 0).toLocaleString("en-IN");

  const available = properties.filter(
    (property) => property.availability === "Available"
  ).length;

  const unavailable = properties.length - available;

  const totalRent = properties.reduce(
    (sum, property) => sum + Number(property.rent || 0),
    0
  );

  const averageRent = properties.length
    ? Math.round(totalRent / properties.length)
    : 0;

  const availabilityRate = properties.length
    ? Math.round((available / properties.length) * 100)
    : 0;

  const filtered = useMemo(() => {
    return properties.filter((property) => {
      const name = String(property.name || "").toLowerCase();
      const location = String(property.location || "").toLowerCase();
      const query = search.trim().toLowerCase();

      const matchesSearch =
        name.includes(query) || location.includes(query);

      const matchesStatus =
        status === "All" || property.availability === status;

      return matchesSearch && matchesStatus;
    });
  }, [properties, search, status]);

  const categories = useMemo(() => {
    const counts = {};

    properties.forEach((property) => {
      const type = property.type || "Unspecified";
      counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([name, count]) => ({
        name,
        count,
        percentage: properties.length
          ? Math.round((count / properties.length) * 100)
          : 0,
      }))
      .sort((a, b) => b.count - a.count);
  }, [properties]);

  const menu = [
    { name: "Overview", icon: "▦", description: "Dashboard overview" },
    { name: "Properties", icon: "⌂", description: "Manage listings" },
    { name: "Analytics", icon: "▥", description: "Property insights" },
  ];

  const renderStatus = (availability) => {
    const isAvailable = availability === "Available";

    return (
      <span className={`rf-status ${isAvailable ? "available" : "unavailable"}`}>
        <span className="rf-status-dot"></span>
        {availability || "Unspecified"}
      </span>
    );
  };

  const renderPropertyRows = (items, showType = false) => {
    if (items.length === 0) {
      return (
        <tr>
          <td colSpan={showType ? 5 : 4} className="rf-empty-cell">
            <span>⌂</span>
            <strong>No properties found</strong>
            <small>
              {search
                ? "Try changing your search or filter."
                : "Property listings will appear here when available."}
            </small>
          </td>
        </tr>
      );
    }

    return items.map((property, index) => (
      <tr key={property.id ?? `${property.name}-${index}`}>
        <td>
          <div className="rf-property-name">
            <span className="rf-property-icon">⌂</span>
            <div>
              <strong>{property.name || "Unnamed property"}</strong>
              <small>{property.location || "Location not specified"}</small>
            </div>
          </div>
        </td>

        {showType && <td>{property.type || "—"}</td>}

        {showType && <td>{property.bedrooms ?? "—"}</td>}

        {!showType && (
          <td>{property.location || "Not specified"}</td>
        )}

        <td>₹{formatRent(property.rent)}</td>

        <td>{renderStatus(property.availability)}</td>
      </tr>
    ));
  };

  return (
    <div className="rf-admin">

      {/* SIDEBAR */}
      <aside className="rf-admin-sidebar">
        <div className="rf-admin-brand">
          Rent<span>Finder.</span>
          <small>ADMINISTRATION</small>
        </div>

        <div className="rf-sidebar-section">
          <p className="rf-menu-label">WORKSPACE</p>

          <nav className="rf-admin-menu">
            {menu.map((item) => (
              <button
                key={item.name}
                className={activeTab === item.name ? "active" : ""}
                onClick={() => setActiveTab(item.name)}
                aria-current={activeTab === item.name ? "page" : undefined}
              >
                <span className="rf-menu-icon">{item.icon}</span>
                <span className="rf-menu-text">{item.name}</span>
                {activeTab === item.name && (
                  <span className="rf-menu-indicator">›</span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="rf-sidebar-bottom">
          <div className="rf-sidebar-help">
            <span>✦</span>
            <strong>RentFinder Admin</strong>
            <p>Manage your property listings and platform overview.</p>
          </div>

          <div className="rf-admin-profile">
            <div className="rf-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Authenticated administrator</span>
            </div>
            <span className="rf-profile-dot"></span>
          </div>

          <button className="rf-logout" onClick={onClose}>
            <span>←</span> Back to website
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="rf-admin-main">

        <header className="rf-admin-header">
          <div>
            <span className="rf-admin-eyebrow">
              RENTFINDER MANAGEMENT
            </span>
            <h1>{activeTab}</h1>
            <p>Manage and monitor your rental property platform.</p>
          </div>

          <button className="rf-view-site" onClick={onClose}>
            View website <span>↗</span>
          </button>
        </header>

        {/* OVERVIEW */}
        {activeTab === "Overview" && (
          <>
            <section className="rf-welcome">
              <div className="rf-welcome-content">
                <span>ADMINISTRATION OVERVIEW</span>
                <h2>Welcome to RentFinder.</h2>
                <p>
                  Here's an overview of your current property listings
                  and rental platform.
                </p>

                <button
                  onClick={() => setActiveTab("Properties")}
                  className="rf-welcome-button"
                >
                  Manage properties <span>→</span>
                </button>
              </div>

              <div className="rf-welcome-icon">⌂</div>
              <div className="rf-welcome-decoration"></div>
            </section>

            <section className="rf-stat-grid">
              <div className="rf-stat-card">
                <div className="rf-stat-top">
                  <span>Total Properties</span>
                  <div className="rf-stat-icon">⌂</div>
                </div>
                <strong>{properties.length}</strong>
                <small>All registered listings</small>
              </div>

              <div className="rf-stat-card">
                <div className="rf-stat-top">
                  <span>Available Properties</span>
                  <div className="rf-stat-icon green">✓</div>
                </div>
                <strong>{available}</strong>
                <small>Currently available</small>
              </div>

              <div className="rf-stat-card">
                <div className="rf-stat-top">
                  <span>Unavailable</span>
                  <div className="rf-stat-icon red">◷</div>
                </div>
                <strong>{unavailable}</strong>
                <small>Currently unavailable</small>
              </div>

              <div className="rf-stat-card">
                <div className="rf-stat-top">
                  <span>Saved Favourites</span>
                  <div className="rf-stat-icon gold">♡</div>
                </div>
                <strong>{favoriteCount}</strong>
                <small>Saved by this browser</small>
              </div>
            </section>

            <section className="rf-admin-panel">
              <div className="rf-panel-heading">
                <div>
                  <span>PROPERTY COLLECTION</span>
                  <h2>Recent listings</h2>
                </div>

                <button onClick={() => setActiveTab("Properties")}>
                  View all properties →
                </button>
              </div>

              <div className="rf-table-wrap">
                <table className="rf-table">
                  <thead>
                    <tr>
                      <th>Property</th>
                      <th>Location</th>
                      <th>Monthly Rent</th>
                      <th>Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {renderPropertyRows(properties.slice(0, 5))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="rf-overview-bottom">
              <div className="rf-admin-panel rf-rent-panel">
                <div className="rf-panel-heading">
                  <div>
                    <span>RENT OVERVIEW</span>
                    <h2>Combined rental value</h2>
                  </div>
                  <span className="rf-panel-icon">₹</span>
                </div>

                <div className="rf-rent-total">
                  <span>Combined monthly rent of all listings</span>
                  <strong>₹{formatRent(totalRent)}</strong>
                </div>

                <p className="rf-demo-note">
                  Calculated from the current property data.
                  This is not actual collected rental revenue.
                </p>
              </div>

              <div className="rf-admin-panel rf-availability-panel">
                <div className="rf-panel-heading">
                  <div>
                    <span>LISTING STATUS</span>
                    <h2>Availability overview</h2>
                  </div>
                </div>

                <div className="rf-availability-number">
                  <strong>{availabilityRate}%</strong>
                  <span>Available properties</span>
                </div>

                <div className="rf-progress">
                  <div style={{ width: `${availabilityRate}%` }} />
                </div>

                <div className="rf-availability-legend">
                  <span>Available ({available})</span>
                  <span>Unavailable ({unavailable})</span>
                </div>
              </div>
            </section>
          </>
        )}

        {/* PROPERTIES */}
        {activeTab === "Properties" && (
          <section className="rf-admin-panel rf-properties-panel">
            <div className="rf-panel-heading">
              <div>
                <span>LISTING MANAGEMENT</span>
                <h2>All properties</h2>
                <p>Search and review your current property listings.</p>
              </div>

              <span className="rf-total-label">
                {filtered.length} of {properties.length} listings
              </span>
            </div>

            <div className="rf-property-controls">
              <div className="rf-search-box">
                <span>⌕</span>
                <input
                  type="search"
                  placeholder="Search property or location..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search properties"
                />
              </div>

              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by availability"
              >
                <option value="All">All statuses</option>
                <option value="Available">Available</option>
                <option value="Not Available">Not Available</option>
              </select>
            </div>

            <div className="rf-table-wrap">
              <table className="rf-table">
                <thead>
                  <tr>
                    <th>Property</th>
                    <th>Type</th>
                    <th>Bedrooms</th>
                    <th>Monthly Rent</th>
                    <th>Availability</th>
                  </tr>
                </thead>

                <tbody>
                  {renderPropertyRows(filtered, true)}
                </tbody>
              </table>
            </div>

            <div className="rf-properties-footer">
              Showing {filtered.length} matching properties
            </div>
          </section>
        )}

        {/* ANALYTICS */}
        {activeTab === "Analytics" && (
          <>
            <section className="rf-stat-grid">
              <div className="rf-stat-card">
                <div className="rf-stat-top">
                  <span>Total Listings</span>
                  <div className="rf-stat-icon">⌂</div>
                </div>
                <strong>{properties.length}</strong>
                <small>All property listings</small>
              </div>

              <div className="rf-stat-card">
                <div className="rf-stat-top">
                  <span>Available</span>
                  <div className="rf-stat-icon green">✓</div>
                </div>
                <strong>{available}</strong>
                <small>Available properties</small>
              </div>

              <div className="rf-stat-card">
                <div className="rf-stat-top">
                  <span>Average Rent</span>
                  <div className="rf-stat-icon gold">₹</div>
                </div>
                <strong className="rf-stat-currency">
                  ₹{formatRent(averageRent)}
                </strong>
                <small>Average listed monthly rent</small>
              </div>

              <div className="rf-stat-card">
                <div className="rf-stat-top">
                  <span>Favourites</span>
                  <div className="rf-stat-icon red">♡</div>
                </div>
                <strong>{favoriteCount}</strong>
                <small>Saved by this browser</small>
              </div>
            </section>

            <section className="rf-admin-panel">
              <div className="rf-panel-heading">
                <div>
                  <span>PROPERTY DISTRIBUTION</span>
                  <h2>Properties by category</h2>
                  <p>Distribution based on property types.</p>
                </div>
              </div>

              {categories.length > 0 ? (
                categories.map((category) => (
                  <div className="rf-analytics-row" key={category.name}>
                    <div>
                      <strong>{category.name}</strong>
                      <span>
                        {category.count} {category.count === 1 ? "property" : "properties"}
                      </span>
                    </div>

                    <div className="rf-progress">
                      <div style={{ width: `${category.percentage}%` }} />
                    </div>

                    <small>{category.percentage}%</small>
                  </div>
                ))
              ) : (
                <div className="rf-analytics-empty">
                  No property data available for analysis.
                </div>
              )}
            </section>

            <section className="rf-overview-bottom">
              <div className="rf-admin-panel">
                <div className="rf-panel-heading">
                  <div>
                    <span>RENT INSIGHTS</span>
                    <h2>Rental statistics</h2>
                  </div>
                </div>

                <div className="rf-analytics-metric">
                  <span>Combined monthly rent</span>
                  <strong>₹{formatRent(totalRent)}</strong>
                </div>

                <div className="rf-analytics-metric">
                  <span>Average monthly rent</span>
                  <strong>₹{formatRent(averageRent)}</strong>
                </div>

                <div className="rf-analytics-metric">
                  <span>Availability rate</span>
                  <strong>{availabilityRate}%</strong>
                </div>
              </div>

              <div className="rf-admin-panel">
                <div className="rf-panel-heading">
                  <div>
                    <span>FAVOURITE ACTIVITY</span>
                    <h2>Saved properties</h2>
                  </div>
                </div>

                <div className="rf-favorite-metric">
                  <span>♡</span>
                  <strong>{favoriteCount}</strong>
                  <p>Favourite count reported by the current application.</p>
                </div>
              </div>
            </section>

            <p className="rf-demo-note">
              Analytics are calculated from the property data passed
              into this component. They do not represent live traffic,
              actual revenue or platform-wide user activity.
            </p>
          </>
        )}

        <footer className="rf-admin-footer">
          <strong>RentFinder.</strong>
          <span>Administration · Frontend demonstration · © 2026</span>
        </footer>
      </main>
    </div>
  );
}

export default AdminDashboard;
