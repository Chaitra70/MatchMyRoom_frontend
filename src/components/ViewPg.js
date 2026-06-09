import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,700;9..144,900&display=swap');

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

:root {
  --or1: #f97316;
  --or2: #ea6010;
  --or3: #c2410c;
  --or-lt: #fff7ed;
  --or-md: #fed7aa;
  --or-glow: rgba(249,115,22,0.18);
  --bg: #faf8f5;
  --surface: #ffffff;
  --ink: #18110a;
  --ink2: #4b3828;
  --muted: #a8917a;
  --border: #edddd0;
  --green: #16a34a;
  --red: #dc2626;
  --blue: #3b82f6;
  --sh-sm: 0 2px 12px rgba(249,115,22,0.10);
  --sh-md: 0 6px 28px rgba(249,115,22,0.14);
  --r: 16px;
  --r-sm: 12px;
  --r-xs: 8px;
}

body {
  font-family: 'Plus Jakarta Sans', sans-serif;
  background: var(--bg);
  color: var(--ink);
}

/* Topbar */
.view-tb {
  background: var(--surface);
  border-bottom: 1.5px solid var(--border);
  padding: 0 36px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 30;
  box-shadow: var(--sh-sm);
}

.view-tb-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.view-logo {
  width: 42px;
  height: 42px;
  background: linear-gradient(135deg, var(--or1), var(--or3));
  border-radius: var(--r-xs);
  display: grid;
  place-items: center;
  font-size: 22px;
  box-shadow: 0 4px 14px var(--or-glow);
}

.view-tb-name {
  font-family: 'Fraunces', serif;
  font-size: 22px;
  font-weight: 900;
  color: var(--ink);
}

.view-tb-name em {
  font-style: normal;
  color: var(--or1);
}

.view-back-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 18px;
  background: var(--or-lt);
  border: 1.5px solid var(--or-md);
  border-radius: var(--r-xs);
  color: var(--or2);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.18s;
}

.view-back-btn:hover {
  background: var(--or-md);
  transform: translateX(-2px);
}

/* Main Container */
.view-container {
  max-width: 1200px;
  margin: 40px auto;
  padding: 0 24px;
}

/* PG Card */
.pg-card {
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--r);
  overflow: hidden;
}

.pg-header {
  background: linear-gradient(135deg, var(--or1), var(--or3));
  padding: 32px;
  color: white;
}

.pg-header h1 {
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 8px;
}

.pg-header .location {
  font-size: 16px;
  opacity: 0.9;
  display: flex;
  align-items: center;
  gap: 8px;
}

.pg-content {
  padding: 32px;
}

/* Image Gallery */
.image-gallery {
  margin-bottom: 32px;
}

.main-image {
  width: 100%;
  height: 400px;
  border-radius: var(--r);
  overflow: hidden;
  margin-bottom: 16px;
  background: var(--bg);
}

.main-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr));
  gap: 12px;
}

.thumbnail {
  width: 100%;
  height: 80px;
  border-radius: var(--r-xs);
  overflow: hidden;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s;
}

.thumbnail.active {
  border-color: var(--or1);
  transform: scale(1.05);
}

.thumbnail img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Info Grid */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
  margin-bottom: 32px;
}

.info-section {
  background: var(--bg);
  padding: 20px;
  border-radius: var(--r-sm);
  border: 1px solid var(--border);
}

.info-section h3 {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 16px;
  color: var(--or1);
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid var(--border);
}

.info-row:last-child {
  border-bottom: none;
}

.info-label {
  font-weight: 600;
  color: var(--ink2);
}

.info-value {
  color: var(--ink);
}

.status-badge {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 30px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
}

.status-badge.pending {
  background: var(--or-lt);
  color: var(--or2);
}

.status-badge.approved, .status-badge.active {
  background: #dcfce7;
  color: var(--green);
}

.status-badge.rejected {
  background: #fee2e2;
  color: var(--red);
}

/* Facilities List */
.facilities-list {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 12px;
}

.facility-tag {
  background: white;
  padding: 6px 12px;
  border-radius: 20px;
  font-size: 13px;
  color: var(--ink);
  border: 1px solid var(--border);
}

/* Action Buttons */
.action-buttons {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1.5px solid var(--border);
}

.edit-btn, .delete-btn, .back-btn {
  padding: 12px 24px;
  border: none;
  border-radius: var(--r-xs);
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.edit-btn {
  background: linear-gradient(135deg, var(--or1), var(--or2));
  color: white;
}

.edit-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--sh-md);
}

.delete-btn {
  background: #fee2e2;
  color: var(--red);
  border: 1px solid var(--red);
}

.delete-btn:hover {
  background: var(--red);
  color: white;
  transform: translateY(-2px);
}

.back-btn {
  background: var(--bg);
  color: var(--ink);
  border: 1.5px solid var(--border);
}

.back-btn:hover {
  background: var(--or-lt);
  border-color: var(--or1);
}

/* Loading & Error States */
.loading, .error {
  text-align: center;
  padding: 60px;
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--r);
  margin: 40px auto;
  max-width: 600px;
}

.loading-spinner {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 3px solid var(--border);
  border-radius: 50%;
  border-top-color: var(--or1);
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}
`;

export default function ViewPg() {
  const { pgId } = useParams();
  const navigate = useNavigate();
  const [pg, setPg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    fetchPGDetails();
  }, [pgId]);

  const fetchPGDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:2006/api/pg/${pgId}`);
      const data = await response.json();

      if (data.success) {
        setPg(data.data);
        console.log('✅ PG details fetched:', data.data);
      } else {
        setError(data.error || 'Failed to fetch PG details');
      }
    } catch (error) {
      console.error('Error fetching PG details:', error);
      setError('Failed to load PG details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    navigate(`/edit/${pgId}`);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${pg?.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:2006/pgs/${pgId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        alert('PG deleted successfully!');
        navigate('/managepg');
      } else {
        throw new Error('Failed to delete PG');
      }
    } catch (error) {
      console.error('Error deleting PG:', error);
      alert('Failed to delete PG. Please try again.');
    }
  };

  const getImageUrl = (imageData) => {
    if (!imageData) return null;
    if (imageData.startsWith('data:image')) {
      return imageData;
    }
    return `data:image/jpeg;base64,${imageData}`;
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="view-container">
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Loading PG details...</p>
          </div>
        </div>
      </>
    );
  }

  if (error || !pg) {
    return (
      <>
        <style>{css}</style>
        <div className="view-container">
          <div className="error">
            <p>❌ {error || 'PG not found'}</p>
            <button className="back-btn" onClick={() => navigate('/manage')} style={{ marginTop: '20px' }}>
              ← Back to Manage PG
            </button>
          </div>
        </div>
      </>
    );
  }

  const images = pg.firestoreImages || pg.images || [];

  return (
    <>
      <style>{css}</style>

      {/* Topbar */}
      <header className="view-tb">
        <div className="view-tb-brand" onClick={() => navigate("/pgownerdashboard")}>
          <div className="view-logo">🏠</div>
          <div>
            <div className="view-tb-name">Match<em>MyRoom</em></div>
          </div>
        </div>
        <button className="view-back-btn" onClick={() => navigate("/managepg")}>
          ← Back to Manage PG
        </button>
      </header>

      <div className="view-container">
        <div className="pg-card">
          {/* Header */}
          <div className="pg-header">
            <h1>{pg.name || 'Unnamed PG'}</h1>
            <div className="location">
              📍 {pg.area}, {pg.city}
            </div>
          </div>

          <div className="pg-content">
            {/* Image Gallery */}
            {images.length > 0 && (
              <div className="image-gallery">
                <div className="main-image">
                  <img
                    src={getImageUrl(images[selectedImage]?.imageData)}
                    alt={pg.name}
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/800x400?text=No+Image';
                    }}
                  />
                </div>
                {images.length > 1 && (
                  <div className="thumbnail-grid">
                    {images.map((img, idx) => (
                      <div
                        key={idx}
                        className={`thumbnail ${selectedImage === idx ? 'active' : ''}`}
                        onClick={() => setSelectedImage(idx)}
                      >
                        <img
                          src={getImageUrl(img.imageData)}
                          alt={`${pg.name} ${idx + 1}`}
                          onError={(e) => {
                            e.target.src = 'https://via.placeholder.com/100x80?text=No+Image';
                          }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Information Grid */}
            <div className="info-grid">
              {/* Basic Info */}
              <div className="info-section">
                <h3>📋 Basic Information</h3>
                <div className="info-row">
                  <span className="info-label">PG Name:</span>
                  <span className="info-value">{pg.name}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Status:</span>
                  <span className={`status-badge ${pg.status || 'pending'}`}>
                    {(pg.status || 'pending').toUpperCase()}
                  </span>
                </div>
                <div className="info-row">
                  <span className="info-label">PG Type:</span>
                  <span className="info-value">{pg.pgType || 'Mixed'}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Food:</span>
                  <span className="info-value">{pg.food || 'Veg'}</span>
                </div>
              </div>

              {/* Location Details */}
              <div className="info-section">
                <h3>📍 Location Details</h3>
                <div className="info-row">
                  <span className="info-label">City:</span>
                  <span className="info-value">{pg.city}</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Area:</span>
                  <span className="info-value">{pg.area || 'Not specified'}</span>
                </div>
                {pg.mapLink && (
                  <div className="info-row">
                    <span className="info-label">Map Link:</span>
                    <a href={pg.mapLink} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--or1)' }}>
                      View on Map
                    </a>
                  </div>
                )}
              </div>

              {/* Rent & Contact */}
              <div className="info-section">
                <h3>💰 Rent & Contact</h3>
                <div className="info-row">
                  <span className="info-label">Rent:</span>
                  <span className="info-value">₹{pg.rent?.toLocaleString()}/month</span>
                </div>
                <div className="info-row">
                  <span className="info-label">Contact:</span>
                  <span className="info-value">{pg.contact}</span>
                </div>
              </div>

              {/* Facilities */}
              {pg.facilities && pg.facilities.length > 0 && (
                <div className="info-section">
                  <h3>✨ Facilities</h3>
                  <div className="facilities-list">
                    {pg.facilities.map((facility, idx) => (
                      <span key={idx} className="facility-tag">{facility}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Rules & Description */}
              {pg.rules && (
                <div className="info-section">
                  <h3>📜 Rules</h3>
                  <p>{pg.rules}</p>
                </div>
              )}

              {pg.description && (
                <div className="info-section">
                  <h3>📝 Description</h3>
                  <p>{pg.description}</p>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="action-buttons">
              <button className="edit-btn" onClick={handleEdit}>
                ✏️ Edit PG
              </button>
              <button className="delete-btn" onClick={handleDelete}>
                🗑️ Delete PG
              </button>
              <button className="back-btn" onClick={() => navigate('/manage')}>
                ← Back to List
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}