import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import {
  Building, Home, Users, Calendar, Clock,
  MapPin, Wifi, Coffee, DollarSign, Star,
  Camera, Phone, Mail, User, Heart, Bookmark,
  CheckCircle, AlertCircle, X, ChevronLeft, ChevronRight,
  IndianRupee, Utensils
} from "lucide-react";

export default function HomePage() {
  const navigate = useNavigate();
  const [allPGs, setAllPGs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [selectedPGType, setSelectedPGType] = useState("");
  const [cities, setCities] = useState([]);
  const [savedPGs, setSavedPGs] = useState([]);       // pgIds already saved in Firebase
  const [bookmarkedPGs, setBookmarkedPGs] = useState([]);
  const [pgImages, setPgImages] = useState({});
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedPGForImages, setSelectedPGForImages] = useState(null);

  useEffect(() => {
    fetchAllData();
    loadBookmarkedPGs();
    fetchUserSavedPGs();   // <-- fetch saved PGs from Firebase on mount
  }, []);

  // Function to refresh booked PGs count (can be called after booking)
  const refreshBookedPGs = async () => {
    await loadBookmarkedPGs();
  };

  /* ─────────────────────────────────────────
     1.  Fetch saved PG ids from Firebase via
         GET /get-user?phone=<userPhone>
  ───────────────────────────────────────── */
  const fetchUserSavedPGs = async () => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) return;

    try {
      const response = await fetch(
        `http://localhost:2006/get-user?phone=${userPhone}`
      );
      const result = await response.json();

      if (result.success && result.user) {
        // savedPGs is an object keyed by pgId in Firebase, e.g. { "-OoirO4...": { pgId, name, ... } }
        const savedPGsObj = result.user.savedPGs || {};
        // Store just the pgId strings so we can do fast look-ups
        const savedPGIds = Object.keys(savedPGsObj);
        setSavedPGs(savedPGIds);
      }
    } catch (error) {
      console.error("Error fetching user saved PGs:", error);
    }
  };

  /* ─────────────────────────────────────────
     2.  Fetch all PG listings + images
  ───────────────────────────────────────── */
  const fetchAllData = async () => {
    try {
      setLoading(true);

      const [pgDataResponse, imagesResponse] = await Promise.all([
        fetch("http://localhost:2006/api/all-pg-data"),
        fetch("http://localhost:2006/api/all-images"),
      ]);

      const pgData = await pgDataResponse.json();
      const imagesData = await imagesResponse.json();

      // Build pgId → images map (skip entries without imageData)
      const imagesMap = {};
      if (imagesData.success && imagesData.data) {
        imagesData.data.forEach((image) => {
          if (image.imageData) {
            const pgId = image.pgId;
            if (!imagesMap[pgId]) imagesMap[pgId] = [];
            imagesMap[pgId].push(image);
          }
        });
      }
      setPgImages(imagesMap);

      // Build flat PG list (approved only)
      if (pgData.success) {
        const allPGsList = [];

        pgData.data.forEach((owner) => {
          if (owner.pgs && owner.pgs.length > 0) {
            owner.pgs.forEach((pg) => {
              if (
                pg.approvalStatus === "approved" ||
                pg.status === "approved" ||
                pg.status === "active"
              ) {
                const pgId = pg.pgId;
                const imagesForPG = imagesMap[pgId] || [];

                allPGsList.push({
                  ...pg,
                  id: pgId,
                  pgId,
                  ownerId: owner.id,
                  ownerName: owner.fullName || owner.firstName || "Unknown",
                  ownerEmail: owner.email || "",
                  ownerPhone: owner.phone || "",
                  images: imagesForPG,
                  imageCount: imagesForPG.length,
                  hasImages: imagesForPG.length > 0,
                });
              }
            });
          }
        });

        setAllPGs(allPGsList);

        const uniqueCities = [
          ...new Set(allPGsList.map((pg) => pg.city).filter(Boolean)),
        ];
        setCities(uniqueCities);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

const loadBookmarkedPGs = async () => {
  const userPhone = localStorage.getItem("userPhone");
  if (!userPhone) {
    setBookmarkedPGs([]);
    return;
  }

  try {
    console.log("📚 Fetching bookings for user phone:", userPhone);
    
    // Fetch all PG owners data (same as MyBookings page)
    const response = await fetch("http://localhost:2006/api/all-pg-data");
    const result = await response.json();
    
    const allBookings = [];
    
    if (result.success && result.data) {
      // Loop through all owners to find bookings with matching user phone
      result.data.forEach(owner => {
        if (owner.bookingrequests) {
          Object.keys(owner.bookingrequests).forEach(key => {
            const booking = owner.bookingrequests[key];
            
            // Check if booking belongs to this user
            if (booking.userPhone === userPhone) {
              allBookings.push({
                id: key,
                pgId: booking.pgId,
                ...booking
              });
            }
          });
        }
      });
      
      // Extract unique pgIds from bookings (so same PG doesn't count multiple times)
      const bookedPGIds = [...new Set(allBookings.map(booking => booking.pgId))];
      setBookmarkedPGs(bookedPGIds);
      console.log(`📚 Loaded ${bookedPGIds.length} booked PGs from bookings:`, bookedPGIds);
      console.log(`📚 Total booking requests: ${allBookings.length}`);
    } else {
      setBookmarkedPGs([]);
    }
  } catch (error) {
    console.error("Error fetching booked PGs:", error);
    // Fallback to localStorage if API fails
    const localBooked = localStorage.getItem("bookedPGs");
    if (localBooked) {
      const localBookedPGs = JSON.parse(localBooked);
      const bookedPGIds = localBookedPGs.map(pg => pg.pgId || pg.id);
      setBookmarkedPGs(bookedPGIds);
    } else {
      setBookmarkedPGs([]);
    }
  }
};

  /* ─────────────────────────────────────────
     3.  Save / unsave a PG
         POST /api/save-pg  (backend toggles)
         Then re-sync saved list from Firebase
  ───────────────────────────────────────── */
  const handleSavePG = async (pg, e) => {
    e.stopPropagation(); // Prevent card click when clicking save button
    const userPhone = localStorage.getItem("userPhone");

    if (!userPhone) {
      alert("Please log in to save PGs.");
      return;
    }

    // ── Already saved? Show alert and bail out ──
    if (isPGSaved(pg.pgId)) {
      alert(`"${pg.name}" is already saved in your list!`);
      return;
    }

    try {
      // Strip image blobs before sending
      const { images, imageData, hasImages, imageCount, ...pgWithoutImages } = pg;

      const response = await fetch("http://localhost:2006/api/save-pg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userPhone, pg: pgWithoutImages }),
      });

      const result = await response.json();

      if (result.success) {
        if (result.action === "saved") {
          // Optimistically add to local state
          setSavedPGs((prev) => [...prev, pg.pgId]);
          alert("PG saved successfully!");
        } else {
          // Removed (shouldn't reach here due to early-return above, but just in case)
          setSavedPGs((prev) => prev.filter((id) => id !== pg.pgId));
          alert("PG removed from saved list.");
        }
      } else {
        alert(result.message || "Something went wrong.");
      }
    } catch (error) {
      console.error("Error saving PG:", error);
      alert("Failed to save PG. Please try again.");
    }
  };

  const handleBookPG = (pg, e) => {
    if (e) e.stopPropagation(); // Prevent card click when clicking book button
    navigate("/pgdetails", { 
      state: { pg },
      // Pass a callback to refresh bookings when returning
      replace: false
    });
  };

  const handleCardClick = (pg) => {
    navigate("/pgdetails", { state: { pg } });
  };

  /* ─────────────────────────────────────────
     4.  Image modal helpers
  ───────────────────────────────────────── */
  const openImageModal = (pg, image, index, e) => {
    e.stopPropagation(); // Prevent card click when clicking image
    setSelectedPGForImages(pg);
    setSelectedImage(image);
    setCurrentImageIndex(index);
    setShowImageModal(true);
  };

  const nextImage = (e) => {
    e.stopPropagation();
    if (selectedPGForImages && pgImages[selectedPGForImages.pgId]) {
      const images = pgImages[selectedPGForImages.pgId];
      const newIndex = (currentImageIndex + 1) % images.length;
      setCurrentImageIndex(newIndex);
      setSelectedImage(images[newIndex]);
    }
  };

  const prevImage = (e) => {
    e.stopPropagation();
    if (selectedPGForImages && pgImages[selectedPGForImages.pgId]) {
      const images = pgImages[selectedPGForImages.pgId];
      const newIndex = (currentImageIndex - 1 + images.length) % images.length;
      setCurrentImageIndex(newIndex);
      setSelectedImage(images[newIndex]);
    }
  };

  /* ─────────────────────────────────────────
     5.  Helpers
  ───────────────────────────────────────── */
  const isPGSaved = (pgId) => savedPGs.includes(pgId);
  const isPGBooked = (pgId) => {
    const isBooked = bookmarkedPGs.includes(pgId);
    console.log(`Checking if PG ${pgId} is booked:`, isBooked, 'Booked list:', bookmarkedPGs);
    return isBooked;
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString) => {
    if (!dateString) return "Recently added";
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = Math.ceil(Math.abs(now - date) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const filterPGs = () => {
    let filtered = allPGs;
    if (searchTerm) {
      filtered = filtered.filter(
        (pg) =>
          pg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          pg.city?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    if (selectedCity) filtered = filtered.filter((pg) => pg.city === selectedCity);
    if (selectedPGType) filtered = filtered.filter((pg) => pg.pgType === selectedPGType);
    return filtered;
  };

  /* ─────────────────────────────────────────
     6.  PG Card component
  ───────────────────────────────────────── */
  const PGCard = ({ pg }) => {
    const saved = isPGSaved(pg.pgId);
    const booked = isPGBooked(pg.pgId);
    const images = pgImages[pg.pgId] || [];
    const hasImages = images.length > 0;
    const firstImage = hasImages ? images[0] : null;

    return (
      <div className="pg-card" onClick={() => handleCardClick(pg)}>
        {/* Image Section */}
        <div
          className="pg-image-container"
          onClick={(e) => hasImages && openImageModal(pg, firstImage, 0, e)}
          style={{ cursor: hasImages ? "pointer" : "default" }}
        >
          {hasImages && firstImage?.imageData ? (
            <>
              <img
                src={firstImage.imageData}
                alt={pg.name}
                className="pg-image"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.style.display = "none";
                }}
              />
              <div className="image-overlay">
                <Camera size={14} color="white" />
                <span>{images.length} photo(s)</span>
              </div>
            </>
          ) : (
            <>
              <Camera size={40} color="#ccc" />
              <div className="image-overlay">
                <span>No photos</span>
              </div>
            </>
          )}
        </div>

        <div className="pg-content">
          <div className="pg-header">
            <div className="pg-title">
              <h3>{pg.name}</h3>
              <div className="pg-location">
                <MapPin size={14} color="#ea8c47" />
                <span>
                  {pg.area || "Area not specified"}, {pg.city}
                </span>
              </div>
            </div>
            <div className="pg-status">
              <Star size={14} color="#FFD700" />
              <span>New</span>
            </div>
          </div>

          <div className="pg-details">
            <div className="pg-detail-item">
              <IndianRupee size={14} color="#ea8c47" />
              <span className="detail-value">
                {pg.rent}
                <span className="detail-unit">/month</span>
              </span>
            </div>
            <div className="pg-detail-item">
              <Building size={14} color="#ea8c47" />
              <span>{pg.pgType || "Mixed"}</span>
            </div>
            <div className="pg-detail-item">
              <Utensils size={14} color="#ea8c47" />
              <span>{pg.food || "Veg"}</span>
            </div>
            <div className="pg-detail-item">
              <Calendar size={14} color="#ea8c47" />
              <span>{formatDate(pg.addedAt || pg.createdAt)}</span>
            </div>
          </div>

          {hasImages && (
            <div className="image-info">
              <Camera size={12} /> {images.length} photo(s) available
            </div>
          )}

          {pg.facilities && pg.facilities.length > 0 && (
            <div className="amenities-preview">
              {pg.facilities.slice(0, 3).map((facility, index) => (
                <span key={index} className="amenity-tag">
                  {facility}
                </span>
              ))}
              {pg.facilities.length > 3 && (
                <span className="amenity-tag">
                  +{pg.facilities.length - 3} more
                </span>
              )}
            </div>
          )}

          <div className="owner-info">
            <User size={12} color="#ea8c47" />
            <span>Owner: {pg.ownerName}</span>
          </div>

          <div className="button-group">
            <button
              className={`action-btn ${saved ? "saved-btn" : "save-btn"}`}
              onClick={(e) => handleSavePG(pg, e)}
            >
              <Heart size={16} fill={saved ? "#ea8c47" : "none"} />
              {saved ? "Already Saved" : "Save PG"}
            </button>
            {booked ? (
              <button className="action-btn booked-btn" disabled={true}>
                <Bookmark size={16} fill="#ea8c47" />
                Already Booked
              </button>
            ) : (
              <button className="action-btn book-btn" onClick={(e) => handleBookPG(pg, e)}>
                <Bookmark size={16} />
                Book PG
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  /* ─────────────────────────────────────────
     7.  Render
  ───────────────────────────────────────── */
  if (loading) {
    return (
      <div className="home-loading">
        <div className="loader"></div>
        <p>Loading PGs...</p>
      </div>
    );
  }

  const filteredPGs = filterPGs();

  return (
    <>
      <div className="home-page">
        <Header />

        <div className="main-layout">
          <Sidebar />

          <div className="home-content">
            <div className="home-header">
              <h1>Find Your Perfect PG</h1>
              <p>Discover the best Paying Guest accommodations near you</p>
            </div>

            <div className="filters-section">
              <input
                type="text"
                className="search-input"
                placeholder="Search by PG name or city..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />

              <select
                className="filter-select"
                value={selectedPGType}
                onChange={(e) => setSelectedPGType(e.target.value)}
              >
                <option value="">All Types</option>
                <option value="Boys">Boys PG</option>
                <option value="Girls">Girls PG</option>
              </select>

              {(searchTerm || selectedCity || selectedPGType) && (
                <button
                  className="clear-filters-btn"
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedCity("");
                    setSelectedPGType("");
                  }}
                >
                  Clear Filters
                </button>
              )}
            </div>

            <div className="stats-section">
              <div className="stat-card">
                <Building size={24} color="#ea8c47" />
                <div>
                  <h3>{allPGs.length}</h3>
                  <p>Total PGs</p>
                </div>
              </div>
              <div className="stat-card">
                <Heart size={24} color="#ea8c47" />
                <div>
                  <h3>{savedPGs.length}</h3>
                  <p>Saved PGs</p>
                </div>
              </div>
              <div className="stat-card">
                <Bookmark size={24} color="#ea8c47" />
                <div>
                  <h3>{bookmarkedPGs.length}</h3>
                  <p>Booked PGs</p>
                </div>
              </div>
            </div>

            {filteredPGs.length === 0 ? (
              <div className="no-data">
                <AlertCircle size={48} color="#ccc" />
                <h3>No PGs Found</h3>
                <p>Try adjusting your filters or check back later for new listings.</p>
              </div>
            ) : (
              <div className="pg-grid">
                {filteredPGs.map((pg) => (
                  <PGCard key={pg.id} pg={pg} />
                ))}
              </div>
            )}
          </div>
        </div>

        <Footer />
      </div>

      {/* Image Modal */}
      {showImageModal && selectedImage && selectedPGForImages && (
        <div
          className="image-modal-overlay"
          onClick={() => setShowImageModal(false)}
        >
          <div
            className="image-modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedImage.imageData}
              alt={selectedPGForImages.name}
              onError={(e) => {
                e.target.onerror = null;
                e.target.src =
                  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBOb3QgRm91bmQ8L3RleHQ+PC9zdmc+";
              }}
            />

            {pgImages[selectedPGForImages.pgId]?.length > 1 && (
              <>
                <button
                  className="image-nav-btn image-nav-prev"
                  onClick={prevImage}
                >
                  <ChevronLeft size={30} />
                </button>
                <button
                  className="image-nav-btn image-nav-next"
                  onClick={nextImage}
                >
                  <ChevronRight size={30} />
                </button>
              </>
            )}

            <button
              className="image-close-btn"
              onClick={() => setShowImageModal(false)}
            >
              <X size={20} />
            </button>

            {pgImages[selectedPGForImages.pgId]?.length > 1 && (
              <div className="image-counter">
                {currentImageIndex + 1} /{" "}
                {pgImages[selectedPGForImages.pgId]?.length}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .home-page {
          min-height: 100vh;
          background: #f8f6ea;
          padding-top: 80px;
        }
        .main-layout {
          display: flex;
          flex: 1;
        }
        .home-content {
          flex: 1;
          padding: 30px;
          max-width: 1400px;
          margin: 0 auto;
        }
        .home-header {
          text-align: center;
          margin-bottom: 40px;
        }
        .home-header h1 {
          font-family: 'Playfair Display', serif;
          font-size: 36px;
          font-weight: 700;
          color: #1a0a00;
          margin-bottom: 10px;
        }
        .home-header p {
          font-size: 16px;
          color: #777;
        }
        .filters-section {
          display: flex;
          gap: 15px;
          margin-bottom: 30px;
          flex-wrap: wrap;
        }
        .search-input {
          flex: 1;
          min-width: 250px;
          padding: 12px 16px;
          border: 2px solid #edddd0;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          outline: none;
          transition: all 0.3s;
        }
        .search-input:focus {
          border-color: #ea8c47;
          box-shadow: 0 0 0 3px rgba(234,140,71,0.1);
        }
        .filter-select {
          padding: 12px 16px;
          border: 2px solid #edddd0;
          border-radius: 12px;
          font-size: 14px;
          font-family: 'DM Sans', sans-serif;
          background-color: white;
          cursor: pointer;
          outline: none;
          transition: all 0.3s;
        }
        .filter-select:focus {
          border-color: #ea8c47;
        }
        .clear-filters-btn {
          padding: 12px 24px;
          background-color: #f8f6ea;
          border: 2px solid #ea8c47;
          border-radius: 12px;
          color: #ea8c47;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        .clear-filters-btn:hover {
          background-color: #ea8c47;
          color: white;
          transform: translateY(-2px);
        }
        .stats-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 20px;
          margin-bottom: 40px;
        }
        .stat-card {
          background-color: white;
          padding: 20px;
          border-radius: 16px;
          border: 1px solid #edddd0;
          display: flex;
          align-items: center;
          gap: 15px;
          transition: all 0.3s;
        }
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
          border-color: #ea8c47;
        }
        .stat-card h3 {
          font-size: 28px;
          font-weight: 700;
          color: #1a0a00;
          margin: 0;
        }
        .stat-card p {
          font-size: 13px;
          color: #777;
          margin: 0;
        }
        .pg-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
          gap: 25px;
        }
        .pg-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #edddd0;
          transition: all 0.3s;
          cursor: pointer;
        }
        .pg-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          border-color: #ea8c47;
        }
        .pg-image-container {
          height: 200px;
          background-color: #f5f5f5;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
          overflow: hidden;
          cursor: pointer;
        }
        .pg-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.3s;
        }
        .pg-card:hover .pg-image {
          transform: scale(1.05);
        }
        .image-overlay {
          position: absolute;
          bottom: 10px;
          right: 10px;
          background-color: rgba(0,0,0,0.7);
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
          color: white;
          display: flex;
          align-items: center;
          gap: 5px;
          backdrop-filter: blur(4px);
        }
        .pg-content {
          padding: 20px;
        }
        .pg-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 15px;
        }
        .pg-title {
          flex: 1;
        }
        .pg-title h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1a0a00;
          margin-bottom: 5px;
        }
        .pg-location {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
          color: #777;
        }
        .pg-status {
          display: flex;
          align-items: center;
          gap: 5px;
          background-color: #FFF9E6;
          padding: 4px 8px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          color: #FFD700;
        }
        .pg-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 12px;
          margin-bottom: 15px;
        }
        .pg-detail-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #555;
        }
        .detail-value {
          font-weight: 600;
          color: #ea8c47;
        }
        .detail-unit {
          font-size: 11px;
          color: #777;
        }
        .image-info {
          font-size: 12px;
          color: #ea8c47;
          margin-bottom: 10px;
          display: flex;
          align-items: center;
          gap: 5px;
        }
        .amenities-preview {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 15px;
        }
        .amenity-tag {
          background-color: #f8f6ea;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          color: #777;
        }
        .owner-info {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 15px;
          padding: 8px 0;
          border-top: 1px solid #edddd0;
          border-bottom: 1px solid #edddd0;
          font-size: 12px;
          color: #777;
        }
        .button-group {
          display: flex;
          gap: 10px;
          margin-bottom: 10px;
        }
        .action-btn {
          flex: 1;
          padding: 10px;
          border: none;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.3s;
        }
        .save-btn {
          background-color: #f8f6ea;
          color: #777;
          border: 1px solid #edddd0;
        }
        .saved-btn {
          background-color: #ea8c47;
          color: white;
          border: 1px solid #ea8c47;
          cursor: default;
        }
        .book-btn {
          background-color: #4CAF50;
          color: white;
          border: 1px solid #4CAF50;
        }
        .booked-btn {
          background-color: #2e7d32;
          color: white;
          border: 1px solid #2e7d32;
          cursor: default;
        }
        .booked-btn:hover {
          transform: none;
        }
        .action-btn:hover {
          transform: translateY(-2px);
        }
        .saved-btn:hover {
          transform: none;
        }
        .home-loading {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8f6ea 0%, #e5dfd6 100%);
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 20px;
          font-family: 'DM Sans', sans-serif;
        }
        .loader {
          width: 50px;
          height: 50px;
          border: 4px solid rgba(234,140,71,0.2);
          border-top-color: #ea8c47;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .no-data {
          text-align: center;
          padding: 80px 20px;
          background-color: white;
          border-radius: 16px;
          border: 1px solid #edddd0;
        }
        .no-data h3 {
          margin: 20px 0 10px;
          color: #1a0a00;
        }
        .no-data p {
          color: #777;
        }
        .image-modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.9);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 2000;
          animation: fadeIn 0.3s ease;
        }
        .image-modal-content {
          position: relative;
          max-width: 90vw;
          max-height: 90vh;
        }
        .image-modal-content img {
          max-width: 100%;
          max-height: 90vh;
          object-fit: contain;
          border-radius: 8px;
        }
        .image-nav-btn {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(255,255,255,0.2);
          border: none;
          color: white;
          width: 50px;
          height: 50px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s;
        }
        .image-nav-btn:hover {
          background: rgba(234,140,71,0.8);
        }
        .image-nav-prev { left: 20px; }
        .image-nav-next { right: 20px; }
        .image-close-btn {
          position: absolute;
          top: 20px;
          right: 20px;
          background: rgba(255,255,255,0.2);
          border: none;
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s;
        }
        .image-close-btn:hover {
          background: #F44336;
        }
        .image-counter {
          position: absolute;
          bottom: 20px;
          left: 50%;
          transform: translateX(-50%);
          background: rgba(0,0,0,0.6);
          color: white;
          padding: 8px 16px;
          border-radius: 20px;
          font-size: 14px;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @media (max-width: 768px) {
          .home-content { padding: 20px; }
          .pg-grid { grid-template-columns: 1fr; }
          .filters-section { flex-direction: column; }
          .stats-section { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}