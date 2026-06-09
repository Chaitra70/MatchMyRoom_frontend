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
.edit-tb {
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

.edit-tb-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.edit-logo {
  width: 42px;
  height: 42px;
  background: linear-gradient(135deg, var(--or1), var(--or3));
  border-radius: var(--r-xs);
  display: grid;
  place-items: center;
  font-size: 22px;
  box-shadow: 0 4px 14px var(--or-glow);
}

.edit-tb-name {
  font-family: 'Fraunces', serif;
  font-size: 22px;
  font-weight: 900;
  color: var(--ink);
}

.edit-tb-name em {
  font-style: normal;
  color: var(--or1);
}

.edit-back-btn {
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

.edit-back-btn:hover {
  background: var(--or-md);
  transform: translateX(-2px);
}

/* Main Container */
.edit-container {
  max-width: 900px;
  margin: 40px auto;
  padding: 0 24px;
}

.edit-card {
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--r);
  overflow: hidden;
}

.edit-header {
  background: linear-gradient(135deg, var(--or1), var(--or3));
  padding: 32px;
  color: white;
}

.edit-header h1 {
  font-size: 28px;
  font-weight: 800;
  margin-bottom: 8px;
}

.edit-form {
  padding: 32px;
}

.form-group {
  margin-bottom: 24px;
}

.form-group label {
  display: block;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--ink2);
}

.form-group input,
.form-group textarea,
.form-group select {
  width: 100%;
  padding: 12px 16px;
  border: 1.5px solid var(--border);
  border-radius: var(--r-xs);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px;
  transition: all 0.2s;
}

.form-group input:focus,
.form-group textarea:focus,
.form-group select:focus {
  outline: none;
  border-color: var(--or1);
  box-shadow: 0 0 0 3px var(--or-glow);
}

.form-group textarea {
  resize: vertical;
  min-height: 100px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

/* Facilities Checkboxes */
.facilities-group {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 12px;
  margin-top: 8px;
}

.facility-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px;
  background: var(--bg);
  border-radius: var(--r-xs);
  cursor: pointer;
}

.facility-checkbox input {
  width: auto;
  margin: 0;
}

/* Image Gallery */
.image-gallery-section {
  margin: 24px 0;
  padding: 20px;
  background: var(--bg);
  border-radius: var(--r-sm);
}

.image-gallery-title {
  font-weight: 700;
  margin-bottom: 16px;
  color: var(--ink2);
}

.image-preview-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 16px;
  margin-bottom: 20px;
}

.image-preview-item {
  position: relative;
  border-radius: var(--r-xs);
  overflow: hidden;
  border: 2px solid var(--border);
}

.image-preview-item img {
  width: 100%;
  height: 120px;
  object-fit: cover;
}

.remove-image-btn {
  position: absolute;
  top: 4px;
  right: 4px;
  background: rgba(220, 38, 38, 0.9);
  color: white;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  cursor: pointer;
  display: grid;
  place-items: center;
  font-size: 12px;
  transition: all 0.2s;
}

.remove-image-btn:hover {
  background: var(--red);
  transform: scale(1.1);
}

.add-image-btn {
  padding: 12px 20px;
  background: var(--surface);
  border: 2px dashed var(--border);
  border-radius: var(--r-xs);
  cursor: pointer;
  text-align: center;
  transition: all 0.2s;
}

.add-image-btn:hover {
  border-color: var(--or1);
  background: var(--or-lt);
}

/* Action Buttons */
.form-actions {
  display: flex;
  gap: 16px;
  margin-top: 32px;
  padding-top: 24px;
  border-top: 1.5px solid var(--border);
}

.save-btn, .cancel-btn {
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

.save-btn {
  background: linear-gradient(135deg, var(--or1), var(--or2));
  color: white;
}

.save-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: var(--sh-md);
}

.save-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.cancel-btn {
  background: var(--bg);
  color: var(--ink);
  border: 1.5px solid var(--border);
}

.cancel-btn:hover {
  background: var(--or-lt);
  border-color: var(--or1);
}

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

.success-message {
  background: #dcfce7;
  color: var(--green);
  padding: 12px;
  border-radius: var(--r-xs);
  margin-bottom: 20px;
  text-align: center;
}

.error-message {
  background: #fee2e2;
  color: var(--red);
  padding: 12px;
  border-radius: var(--r-xs);
  margin-bottom: 20px;
  text-align: center;
}
`;

export default function EditPg() {
  const { pgId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    city: '',
    area: '',
    rent: '',
    contact: '',
    mapLink: '',
    rules: '',
    description: '',
    pgType: 'Mixed',
    food: 'Veg',
    facilities: []
  });
  const [images, setImages] = useState([]);
  const [newImages, setNewImages] = useState([]);
  const [removedImages, setRemovedImages] = useState([]);

  const facilitiesList = [
    'AC', 'WiFi', 'Parking', 'Attached Bath', 'Power Backup', 
    'CCTV', 'Laundry', 'Gym', 'TV', 'Refrigerator', 'Study Table', 'Bed'
  ];

  useEffect(() => {
    fetchPGDetails();
  }, [pgId]);

  const fetchPGDetails = async () => {
    try {
      setLoading(true);
      const response = await fetch(`http://localhost:2006/api/pg/${pgId}`);
      const data = await response.json();

      if (data.success) {
        const pg = data.data;
        setFormData({
          name: pg.name || '',
          city: pg.city || '',
          area: pg.area || '',
          rent: pg.rent || '',
          contact: pg.contact || '',
          mapLink: pg.mapLink || '',
          rules: pg.rules || '',
          description: pg.description || '',
          pgType: pg.pgType || 'Mixed',
          food: pg.food || 'Veg',
          facilities: pg.facilities || []
        });
        
        // Load images
        const pgImages = pg.firestoreImages || pg.images || [];
        setImages(pgImages);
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFacilityToggle = (facility) => {
    setFormData(prev => {
      if (prev.facilities.includes(facility)) {
        return { ...prev, facilities: prev.facilities.filter(f => f !== facility) };
      } else {
        return { ...prev, facilities: [...prev.facilities, facility] };
      }
    });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    setNewImages(prev => [...prev, ...files]);
  };

  const handleRemoveExistingImage = (index) => {
    const removedImage = images[index];
    setRemovedImages(prev => [...prev, removedImage]);
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleRemoveNewImage = (index) => {
    setNewImages(prev => prev.filter((_, i) => i !== index));
  };

  const getImageUrl = (imageData) => {
    if (!imageData) return null;
    if (typeof imageData === 'string') {
      if (imageData.startsWith('data:image')) {
        return imageData;
      }
      return `data:image/jpeg;base64,${imageData}`;
    }
    if (imageData.imageData) {
      if (imageData.imageData.startsWith('data:image')) {
        return imageData.imageData;
      }
      return `data:image/jpeg;base64,${imageData.imageData}`;
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form
    if (!formData.name || !formData.city || !formData.rent || !formData.contact) {
      setError('Please fill in all required fields');
      return;
    }

    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // Create FormData for file upload
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('city', formData.city);
      submitData.append('area', formData.area);
      submitData.append('rent', formData.rent);
      submitData.append('contact', formData.contact);
      submitData.append('mapLink', formData.mapLink);
      submitData.append('rules', formData.rules);
      submitData.append('description', formData.description);
      submitData.append('pgType', formData.pgType);
      submitData.append('food', formData.food);
      submitData.append('facilities', JSON.stringify(formData.facilities));
      
      // Add removed image IDs
      if (removedImages.length > 0) {
        submitData.append('removedImages', JSON.stringify(removedImages.map(img => img.id)));
      }
      
      // Add new images
      newImages.forEach(file => {
        submitData.append('photos', file);
      });

      const response = await fetch(`http://localhost:2006/api/pg/${pgId}/update`, {
        method: 'PUT',
        body: submitData
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('PG updated successfully!');
        setTimeout(() => {
          navigate(`/view/${pgId}`);
        }, 1500);
      } else {
        setError(data.error || 'Failed to update PG');
      }
    } catch (error) {
      console.error('Error updating PG:', error);
      setError('Failed to update PG. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <>
        <style>{css}</style>
        <div className="edit-container">
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Loading PG details...</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{css}</style>

      {/* Topbar */}
      <header className="edit-tb">
        <div className="edit-tb-brand" onClick={() => navigate("/pgownerdashboard")}>
          <div className="edit-logo">🏠</div>
          <div>
            <div className="edit-tb-name">Match<em>MyRoom</em></div>
          </div>
        </div>
        <button className="edit-back-btn" onClick={() => navigate(`/view/${pgId}`)}>
          ← Back to View
        </button>
      </header>

      <div className="edit-container">
        <div className="edit-card">
          <div className="edit-header">
            <h1>Edit PG</h1>
            <p>Update your PG listing details</p>
          </div>

          <form className="edit-form" onSubmit={handleSubmit}>
            {success && <div className="success-message">✅ {success}</div>}
            {error && <div className="error-message">❌ {error}</div>}

            <div className="form-row">
              <div className="form-group">
                <label>PG Name *</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="e.g., Sunshine PG"
                  required
                />
              </div>

              <div className="form-group">
                <label>City *</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleInputChange}
                  placeholder="e.g., Mumbai"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Area/Locality</label>
                <input
                  type="text"
                  name="area"
                  value={formData.area}
                  onChange={handleInputChange}
                  placeholder="e.g., Andheri East"
                />
              </div>

              <div className="form-group">
                <label>Monthly Rent (₹) *</label>
                <input
                  type="number"
                  name="rent"
                  value={formData.rent}
                  onChange={handleInputChange}
                  placeholder="e.g., 8000"
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Contact Number *</label>
                <input
                  type="tel"
                  name="contact"
                  value={formData.contact}
                  onChange={handleInputChange}
                  placeholder="10-digit mobile number"
                  required
                />
              </div>

              <div className="form-group">
                <label>Map Link (Optional)</label>
                <input
                  type="url"
                  name="mapLink"
                  value={formData.mapLink}
                  onChange={handleInputChange}
                  placeholder="Google Maps URL"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>PG Type</label>
                <select name="pgType" value={formData.pgType} onChange={handleInputChange}>
                  <option value="Mixed">Mixed</option>
                  <option value="Boys">Boys Only</option>
                  <option value="Girls">Girls Only</option>
                </select>
              </div>

              <div className="form-group">
                <label>Food</label>
                <select name="food" value={formData.food} onChange={handleInputChange}>
                  <option value="Veg">Vegetarian</option>
                  <option value="Non-Veg">Non-Vegetarian</option>
                  <option value="Both">Both</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Facilities</label>
              <div className="facilities-group">
                {facilitiesList.map(facility => (
                  <label key={facility} className="facility-checkbox">
                    <input
                      type="checkbox"
                      checked={formData.facilities.includes(facility)}
                      onChange={() => handleFacilityToggle(facility)}
                    />
                    {facility}
                  </label>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label>Rules (Optional)</label>
              <textarea
                name="rules"
                value={formData.rules}
                onChange={handleInputChange}
                placeholder="e.g., No smoking, No alcohol, Visitors allowed till 10 PM"
              />
            </div>

            <div className="form-group">
              <label>Description (Optional)</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Describe your PG, nearby facilities, transport options, etc."
              />
            </div>

            {/* Image Gallery Section */}
            <div className="image-gallery-section">
              <div className="image-gallery-title">📸 PG Images</div>
              
              {/* Existing Images */}
              {images.length > 0 && (
                <div className="image-preview-grid">
                  {images.map((img, idx) => (
                    <div key={`existing-${idx}`} className="image-preview-item">
                      <img src={getImageUrl(img)} alt={`PG ${idx + 1}`} />
                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() => handleRemoveExistingImage(idx)}
                        title="Remove image"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* New Images */}
              {newImages.length > 0 && (
                <div className="image-preview-grid">
                  {newImages.map((file, idx) => (
                    <div key={`new-${idx}`} className="image-preview-item">
                      <img src={URL.createObjectURL(file)} alt={`New ${idx + 1}`} />
                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={() => handleRemoveNewImage(idx)}
                        title="Remove image"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <label className="add-image-btn">
                📷 Add New Images
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
              </label>
              <small style={{ display: 'block', marginTop: '8px', color: 'var(--muted)' }}>
                You can upload up to 8 images. Supported formats: JPG, PNG, WEBP
              </small>
            </div>

            <div className="form-actions">
              <button type="submit" className="save-btn" disabled={saving}>
                {saving ? '💾 Saving...' : '💾 Save Changes'}
              </button>
              <button type="button" className="cancel-btn" onClick={() => navigate(`/view/${pgId}`)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}