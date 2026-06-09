import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import {
  Building,
  MapPin,
  IndianRupee,
  Star,
  Camera,
  User,
  Heart,
  Bookmark,
  AlertCircle,
  X,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Users,
  Calendar,
  Utensils,  // ← ADDED Utensils for food icon
} from "lucide-react";

export default function SavedPg() {
  const navigate = useNavigate();

  const [savedPGDetails, setSavedPGDetails] = useState([]); // full PG objects from Firebase
  const [pgImages, setPgImages] = useState({});              // pgId -> images[]
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);        // pgId currently being deleted

  // Image modal state
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedPGForImages, setSelectedPGForImages] = useState(null);

  useEffect(() => {
    fetchSavedPGs();
  }, []);

  /* ─────────────────────────────────────────────────────────
     1. GET /get-user?phone=<userPhone>
        → extract savedPGs object
        → fetch images for each saved pgId
  ───────────────────────────────────────────────────────── */
  const fetchSavedPGs = async () => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);

      // Fetch user data (contains savedPGs sub-object)
      const userRes = await fetch(
        `http://localhost:2006/get-user?phone=${userPhone}`
      );
      const userResult = await userRes.json();

      if (!userResult.success || !userResult.user) {
        setLoading(false);
        return;
      }

      const savedPGsObj = userResult.user.savedPGs || {};
      const savedList = Object.values(savedPGsObj); // array of { pgId, name, city, ... }

      if (savedList.length === 0) {
        setSavedPGDetails([]);
        setLoading(false);
        return;
      }

      // Fetch all images in parallel — one call per saved pgId
      const imagesRes = await fetch("http://localhost:2006/api/all-images");
      const imagesData = await imagesRes.json();

      // Build pgId -> images map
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
      setSavedPGDetails(savedList);
    } catch (error) {
      console.error("Error fetching saved PGs:", error);
    } finally {
      setLoading(false);
    }
  };

  /* ─────────────────────────────────────────────────────────
     2. Delete a saved PG
        POST /api/save-pg  (backend toggles; since it's saved,
        a second POST will remove it)
  ───────────────────────────────────────────────────────── */
  const handleDelete = async (pg) => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) return;

    const confirm = window.confirm(
      `Remove "${pg.name}" from your saved list?`
    );
    if (!confirm) return;

    try {
      setDeletingId(pg.pgId);

      const { images, imageData, hasImages, imageCount, ...pgWithoutImages } = pg;

      const response = await fetch("http://localhost:2006/api/save-pg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userPhone, pg: pgWithoutImages }),
      });

      const result = await response.json();

      if (result.success && result.action === "removed") {
        // Remove from local state instantly
        setSavedPGDetails((prev) =>
          prev.filter((item) => item.pgId !== pg.pgId)
        );
      } else {
        alert(result.message || "Could not remove PG. Please try again.");
      }
    } catch (error) {
      console.error("Error deleting saved PG:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  /* ─────────────────────────────────────────────────────────
     3. Navigate to PG details page on card click
  ───────────────────────────────────────────────────────── */
  const handleCardClick = (pg) => {
    navigate("/pgdetails", { state: { pg } });
  };

  /* ─────────────────────────────────────────────────────────
     4. Image modal helpers
  ───────────────────────────────────────────────────────── */
  const openImageModal = (pg, image, index, e) => {
    e.stopPropagation(); // don't trigger card click
    setSelectedPGForImages(pg);
    setSelectedImage(image);
    setCurrentImageIndex(index);
    setShowImageModal(true);
  };

  const nextImage = () => {
    if (!selectedPGForImages) return;
    const images = pgImages[selectedPGForImages.pgId] || [];
    const newIndex = (currentImageIndex + 1) % images.length;
    setCurrentImageIndex(newIndex);
    setSelectedImage(images[newIndex]);
  };

  const prevImage = () => {
    if (!selectedPGForImages) return;
    const images = pgImages[selectedPGForImages.pgId] || [];
    const newIndex = (currentImageIndex - 1 + images.length) % images.length;
    setCurrentImageIndex(newIndex);
    setSelectedImage(images[newIndex]);
  };

  /* ─────────────────────────────────────────────────────────
     5. Helpers
  ───────────────────────────────────────────────────────── */
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString) => {
    if (!dateString) return "Recently saved";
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

  /* ─────────────────────────────────────────────────────────
     6. PG Card
  ───────────────────────────────────────────────────────── */
  const SavedPGCard = ({ pg }) => {
    const images = pgImages[pg.pgId] || [];
    const hasImages = images.length > 0;
    const firstImage = hasImages ? images[0] : null;
    const isDeleting = deletingId === pg.pgId;

    return (
      <div
        className="pg-card"
        onClick={() => handleCardClick(pg)}
        style={{ cursor: "pointer" }}
      >
        {/* Image */}
        <div
          className="pg-image-container"
          onClick={(e) =>
            hasImages ? openImageModal(pg, firstImage, 0, e) : e.stopPropagation()
          }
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

          {/* Saved badge */}
          <div className="saved-badge">
            <Heart size={12} fill="white" color="white" />
            Saved
          </div>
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

            {/* Delete button */}
            <button
              className={`delete-btn ${isDeleting ? "deleting" : ""}`}
              onClick={(e) => {
                e.stopPropagation(); // don't navigate
                handleDelete(pg);
              }}
              title="Remove from saved"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <span className="del-spinner" />
              ) : (
                <Trash2 size={16} />
              )}
            </button>
          </div>

          <div className="pg-details">
            <div className="pg-detail-item">
              <IndianRupee size={14} color="#ea8c47" />
              <span className="detail-value">
                {formatCurrency(pg.rent)}
                <span className="detail-unit">/month</span>
              </span>
            </div>
            <div className="pg-detail-item">
              <Building size={14} color="#ea8c47" />
              <span>{pg.pgType || "Mixed"}</span>
            </div>
            <div className="pg-detail-item">
              <Utensils size={14} color="#ea8c47" />  {/* ← CHANGED from Users to Utensils */}
              <span>{pg.food || "Veg"}</span>
            </div>
            <div className="pg-detail-item">
              <Calendar size={14} color="#ea8c47" />
              <span>Saved {formatDate(pg.savedAt)}</span>
            </div>
          </div>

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
            {pg.ownerPhone && (
              <>
                <span style={{ color: "#ddd" }}>|</span>
                <span>{pg.ownerPhone}</span>
              </>
            )}
          </div>

          <button
            className="view-details-btn"
            onClick={(e) => {
              e.stopPropagation();
              handleCardClick(pg);
            }}
          >
            <Bookmark size={14} />
            View & Book
          </button>
        </div>
      </div>
    );
  };

  /* ─────────────────────────────────────────────────────────
     7. Render
  ───────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="home-loading">
        <div className="loader" />
        <p>Loading your saved PGs...</p>
      </div>
    );
  }

  return (
    <>
      <div className="home-page">
        <Header />

        <div className="main-layout">
          <Sidebar />

          <div className="home-content">
            {/* Page header */}
            <div className="home-header">
              <div className="header-icon">
                <Heart size={32} color="#ea8c47" fill="#ea8c47" />
              </div>
              <h1>Saved PGs</h1>
              <p>
                {savedPGDetails.length > 0
                  ? `You have ${savedPGDetails.length} saved PG${savedPGDetails.length > 1 ? "s" : ""}`
                  : "Your saved PGs will appear here"}
              </p>
            </div>

            {/* Stats bar */}
            {savedPGDetails.length > 0 && (
              <div className="stats-section">
                <div className="stat-card">
                  <Heart size={24} color="#ea8c47" fill="#ea8c47" />
                  <div>
                    <h3>{savedPGDetails.length}</h3>
                    <p>Saved PGs</p>
                  </div>
                </div>
                <div className="stat-card">
                  <Building size={24} color="#ea8c47" />
                  <div>
                    <h3>
                      {[...new Set(savedPGDetails.map((pg) => pg.city).filter(Boolean))].length}
                    </h3>
                    <p>Cities</p>
                  </div>
                </div>
                <div className="stat-card">
                  <IndianRupee size={24} color="#ea8c47" />
                  <div>
                    <h3>
                      {savedPGDetails.length > 0
                        ? formatCurrency(
                            Math.min(...savedPGDetails.map((pg) => pg.rent || 0))
                          )
                        : "—"}
                    </h3>
                    <p>Lowest rent</p>
                  </div>
                </div>
              </div>
            )}

            {/* PG Grid */}
            {savedPGDetails.length === 0 ? (
              <div className="no-data">
                <Heart size={56} color="#edddd0" />
                <h3>No Saved PGs Yet</h3>
                <p>
                  Browse PGs and tap <strong>Save PG</strong> to add them here.
                </p>
                <button
                  className="browse-btn"
                  onClick={() => navigate("/home")}
                >
                  Browse PGs
                </button>
              </div>
            ) : (
              <div className="pg-grid">
                {savedPGDetails.map((pg) => (
                  <SavedPGCard key={pg.pgId} pg={pg} />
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

            {(pgImages[selectedPGForImages.pgId] || []).length > 1 && (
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

            {(pgImages[selectedPGForImages.pgId] || []).length > 1 && (
              <div className="image-counter">
                {currentImageIndex + 1} /{" "}
                {pgImages[selectedPGForImages.pgId].length}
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
          margin-bottom: 36px;
        }
        .header-icon {
          margin-bottom: 10px;
        }
        .home-header h1 {
          font-family: 'Playfair Display', serif;
          font-size: 36px;
          font-weight: 700;
          color: #1a0a00;
          margin-bottom: 8px;
        }
        .home-header p {
          font-size: 16px;
          color: #777;
        }

        /* ── Stats ── */
        .stats-section {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
          gap: 20px;
          margin-bottom: 36px;
        }
        .stat-card {
          background: white;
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
          box-shadow: 0 5px 15px rgba(0,0,0,0.08);
          border-color: #ea8c47;
        }
        .stat-card h3 {
          font-size: 24px;
          font-weight: 700;
          color: #1a0a00;
          margin: 0;
        }
        .stat-card p {
          font-size: 13px;
          color: #777;
          margin: 0;
        }

        /* ── Grid ── */
        .pg-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
          gap: 25px;
        }

        /* ── Card ── */
        .pg-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #edddd0;
          transition: all 0.3s;
          position: relative;
        }
        .pg-card:hover {
          transform: translateY(-4px);
          box-shadow: 0 10px 28px rgba(0,0,0,0.1);
          border-color: #ea8c47;
        }

        /* ── Image ── */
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
          background: rgba(0,0,0,0.65);
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 12px;
          color: white;
          display: flex;
          align-items: center;
          gap: 5px;
          backdrop-filter: blur(4px);
        }
        .saved-badge {
          position: absolute;
          top: 12px;
          left: 12px;
          background: #ea8c47;
          color: white;
          font-size: 11px;
          font-weight: 600;
          padding: 4px 10px;
          border-radius: 20px;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        /* ── Content ── */
        .pg-content {
          padding: 20px;
        }
        .pg-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 14px;
          gap: 10px;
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

        /* ── Delete button ── */
        .delete-btn {
          flex-shrink: 0;
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: 1.5px solid #fddbd0;
          background: #fff5f2;
          color: #e05a3a;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.25s;
        }
        .delete-btn:hover {
          background: #e05a3a;
          color: white;
          border-color: #e05a3a;
          transform: scale(1.1);
        }
        .delete-btn.deleting {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .del-spinner {
          width: 14px;
          height: 14px;
          border: 2px solid rgba(224,90,58,0.3);
          border-top-color: #e05a3a;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
          display: inline-block;
        }

        /* ── Details grid ── */
        .pg-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
          margin-bottom: 14px;
        }
        .pg-detail-item {
          display: flex;
          align-items: center;
          gap: 7px;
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

        /* ── Amenities ── */
        .amenities-preview {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-bottom: 14px;
        }
        .amenity-tag {
          background: #f8f6ea;
          padding: 4px 10px;
          border-radius: 20px;
          font-size: 11px;
          color: #777;
        }

        /* ── Owner ── */
        .owner-info {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 14px;
          padding: 8px 0;
          border-top: 1px solid #edddd0;
          border-bottom: 1px solid #edddd0;
          font-size: 12px;
          color: #777;
          flex-wrap: wrap;
        }

        /* ── View button ── */
        .view-details-btn {
          width: 100%;
          padding: 10px;
          background: #4CAF50;
          color: white;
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
        .view-details-btn:hover {
          background: #43a047;
          transform: translateY(-2px);
        }

        /* ── Empty state ── */
        .no-data {
          text-align: center;
          padding: 80px 20px;
          background: white;
          border-radius: 16px;
          border: 1px solid #edddd0;
        }
        .no-data h3 {
          margin: 20px 0 8px;
          font-size: 22px;
          color: #1a0a00;
        }
        .no-data p {
          color: #777;
          margin-bottom: 24px;
        }
        .browse-btn {
          padding: 12px 32px;
          background: #ea8c47;
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s;
        }
        .browse-btn:hover {
          background: #d4773a;
          transform: translateY(-2px);
        }

        /* ── Loading ── */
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

        /* ── Modal ── */
        .image-modal-overlay {
          position: fixed;
          inset: 0;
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
        .image-nav-btn:hover { background: rgba(234,140,71,0.8); }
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
        .image-close-btn:hover { background: #F44336; }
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

        @keyframes spin    { to { transform: rotate(360deg); } }
        @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }

        @media (max-width: 768px) {
          .home-content { padding: 20px; }
          .pg-grid { grid-template-columns: 1fr; }
          .stats-section { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}