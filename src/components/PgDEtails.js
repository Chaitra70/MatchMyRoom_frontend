import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import {
  Building, MapPin, DollarSign, Users, Calendar, Clock,
  Wifi, Coffee, Phone, Mail, User, Star, Camera,
  ArrowLeft, CheckCircle, XCircle, Home, Heart,
  Bookmark, ChevronLeft, ChevronRight, X, Loader, Utensils
} from "lucide-react";

export default function PGDetails() {
  const location = useLocation();
  const navigate = useNavigate();

  const [pg, setPg] = useState(null);
  const [loading, setLoading] = useState(true);
  const [images, setImages] = useState([]);

  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const [isSaved, setIsSaved] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  /* ─────────────────────────────────────────────────────────
     1.  On mount: set PG from nav state, then resolve images
  ───────────────────────────────────────────────────────── */
 useEffect(() => {
  const init = async () => {
    if (location.state && location.state.pg) {
      const pgData = location.state.pg;
      setPg(pgData);

      // Check save/book status (async)
      await checkIfSaved(pgData.pgId || pgData.id);
      await checkIfBooked(pgData.pgId || pgData.id);

      // Handle images based on what's available
      if (pgData.images && pgData.images.length > 0) {
        setImages(pgData.images);
        setLoading(false);
      } else if (pgData.imageCount && pgData.imageCount > 0) {
        await fetchImagesForPG(pgData.pgId || pgData.id);
        setLoading(false);
      } else {
        setImages([]);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  };
  
  init();
}, [location]);

  /* ─────────────────────────────────────────────────────────
     2.  Fetch ONLY images for this specific pgId
  ───────────────────────────────────────────────────────── */
  const fetchImagesForPG = async (pgId) => {
    if (!pgId) return;
    
    // Don't fetch if already have images
    if (images.length > 0) return;
    
    try {
      // Try the specific endpoint first
      let response = await fetch(`http://localhost:2006/api/pg-images/${pgId}`);
      let data = await response.json();
      
      // If specific endpoint fails, try filtering from all images
      if (!data.success || !data.data || data.data.length === 0) {
        const allImagesRes = await fetch("http://localhost:2006/api/all-images");
        const allImagesData = await allImagesRes.json();
        
        if (allImagesData.success && allImagesData.data) {
          const pgImages = allImagesData.data.filter(
            (img) => img.pgId === pgId && img.imageData
          );
          data = { success: true, data: pgImages };
        }
      }
      
      if (data.success && data.data && data.data.length > 0) {
        setImages(data.data);
      } else {
        setImages([]);
      }

      // Also fetch ownerId if missing
      const pgDataRes = await fetch("http://localhost:2006/api/all-pg-data");
      const pgData = await pgDataRes.json();

      if (pgData.success && pgData.data) {
        pgData.data.forEach((owner) => {
          if (owner.pgs) {
            owner.pgs.forEach((p) => {
              if (p.pgId === pgId) {
                setPg((prev) => ({
                  ...prev,
                  ownerId: prev.ownerId || owner.id,
                }));
              }
            });
          }
        });
      }
    } catch (error) {
      console.error("Error fetching images:", error);
      setImages([]);
    }
  };

  /* ─────────────────────────────────────────────────────────
     3.  Check saved / booked status
  ───────────────────────────────────────────────────────── */
  const checkIfSaved = async (pgId) => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone || !pgId) return;

    try {
      const res = await fetch(
        `http://localhost:2006/get-user?phone=${userPhone}`
      );
      const result = await res.json();
      if (result.success && result.user) {
        const savedPGsObj = result.user.savedPGs || {};
        setIsSaved(Object.keys(savedPGsObj).includes(pgId));
      }
    } catch (err) {
      const saved = localStorage.getItem("savedPGs");
      if (saved) {
        const savedPGs = JSON.parse(saved);
        setIsSaved(savedPGs.some((p) => p.id === pgId || p.pgId === pgId));
      }
    }
  };

  const checkIfBooked = async (pgId) => {
  const userPhone = localStorage.getItem("userPhone");
  if (!userPhone || !pgId) {
    setIsBooked(false);
    return;
  }

  try {
    console.log("🔍 Checking if PG is booked for user:", userPhone, "PG ID:", pgId);
    
    // Fetch all PG owners data to find bookings for this user (same as MyBookings page)
    const response = await fetch("http://localhost:2006/api/all-pg-data");
    const result = await response.json();
    
    let isPGBooked = false;
    
    if (result.success && result.data) {
      // Loop through all owners to find bookings with matching user phone and pgId
      result.data.forEach(owner => {
        if (owner.bookingrequests) {
          Object.keys(owner.bookingrequests).forEach(key => {
            const booking = owner.bookingrequests[key];
            
            // Check if booking belongs to this user AND matches the current PG
            if (booking.userPhone === userPhone && booking.pgId === pgId) {
              isPGBooked = true;
              console.log("✅ Found booking for this PG:", booking);
            }
          });
        }
      });
    }
    
    setIsBooked(isPGBooked);
    console.log(`PG ${pgId} booked status:`, isPGBooked);
    
    // Also update localStorage for consistency
    if (isPGBooked) {
      const booked = localStorage.getItem("bookedPGs");
      let bookedPGs = booked ? JSON.parse(booked) : [];
      
      // Check if already in localStorage
      const alreadyExists = bookedPGs.some(p => p.pgId === pgId || p.id === pgId);
      if (!alreadyExists) {
        bookedPGs.push({ id: pgId, pgId: pgId });
        localStorage.setItem("bookedPGs", JSON.stringify(bookedPGs));
      }
    }
    
  } catch (error) {
    console.error("Error checking if PG is booked:", error);
    // Fallback to localStorage if API fails
    const booked = localStorage.getItem("bookedPGs");
    if (booked) {
      const bookedPGs = JSON.parse(booked);
      setIsBooked(bookedPGs.some((p) => p.id === pgId || p.pgId === pgId));
    } else {
      setIsBooked(false);
    }
  }
};

  /* ─────────────────────────────────────────────────────────
     4.  Save PG
  ───────────────────────────────────────────────────────── */
  const handleSavePG = async () => {
    const userPhone = localStorage.getItem("userPhone");
    if (!userPhone) {
      alert("Please login to save PGs");
      navigate("/login");
      return;
    }

    if (isSaved) {
      alert(`"${pg.name}" is already in your saved list!`);
      return;
    }

    try {
      setIsSaving(true);

      const { images: _imgs, imageData, hasImages, imageCount, ...pgWithoutImages } = pg;

      const response = await fetch("http://localhost:2006/api/save-pg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userPhone, pg: pgWithoutImages }),
      });

      const result = await response.json();

      if (result.success) {
        if (result.action === "saved") {
          setIsSaved(true);
          alert("PG saved successfully!");
        } else {
          setIsSaved(false);
          alert("PG removed from saved list.");
        }
      } else {
        alert(result.message || "Failed to save PG. Please try again.");
      }
    } catch (error) {
      console.error("Error saving PG:", error);
      alert("Failed to save PG. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  /* ─────────────────────────────────────────────────────────
     5.  Book PG
  ───────────────────────────────────────────────────────── */
  const handleBookPG = async () => {
    const userPhone = localStorage.getItem("userPhone");

    if (!userPhone) {
      alert("Please login to book a PG");
      navigate("/login");
      return;
    }

    if (isBooked) {
      const confirmed = window.confirm(
        "Are you sure you want to cancel this booking request?"
      );
      if (confirmed) {
        const booked = localStorage.getItem("bookedPGs");
        let bookedPGs = booked ? JSON.parse(booked) : [];
        bookedPGs = bookedPGs.filter(
          (p) => p.id !== pg.id && p.pgId !== pg.pgId
        );
        localStorage.setItem("bookedPGs", JSON.stringify(bookedPGs));
        setIsBooked(false);
        alert("Booking request cancelled!");
      }
      return;
    }

    const confirmed = window.confirm(
      `Send booking request for "${pg.name}"?\n\n📝 PG Details:\n• Rent: ₹${pg.rent}/month\n• Location: ${pg.area}, ${pg.city}\n• Type: ${pg.pgType || "Mixed"}\n• Food: ${pg.food || "Veg"}\n\n📞 Your Phone: ${userPhone}\n\nThe owner will review and confirm your request.`
    );
    if (!confirmed) return;

    try {
      setIsBooking(true);

      const bookingData = {
        pgOwnerId: pg.ownerId,
        pgId: pg.pgId || pg.id,
        userPhone,
        pgDetails: {
          name: pg.name,
          rent: pg.rent,
          area: pg.area,
          city: pg.city,
          pgType: pg.pgType,
          food: pg.food,
          imageCount: images.length,
          hasImages: images.length > 0,
        },
      };

      const response = await fetch(
        "http://localhost:2006/api/create-booking-request",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bookingData),
        }
      );

      const result = await response.json();

      if (result.success) {
        const booked = localStorage.getItem("bookedPGs");
        let bookedPGs = booked ? JSON.parse(booked) : [];
        bookedPGs.push({
          ...pg,
          bookingId: result.data.bookingId,
          bookingStatus: "pending",
          bookingDate: result.data.bookingDate,
          images: undefined,
        });
        localStorage.setItem("bookedPGs", JSON.stringify(bookedPGs));

        setIsBooked(true);
        alert(
          `✅ Booking request sent successfully!\n\n📋 Request ID: ${result.data.bookingId}\n📅 Request Date: ${new Date(result.data.bookingDate).toLocaleString()}\n\nThe owner will review your request and contact you soon.`
        );
      } else {
        alert(result.error || "Failed to send booking request. Please try again.");
      }
    } catch (error) {
      console.error("Error booking PG:", error);
      alert("Network error. Please check your connection and try again.");
    } finally {
      setIsBooking(false);
    }
  };

  /* ─────────────────────────────────────────────────────────
     6.  Image modal helpers
  ───────────────────────────────────────────────────────── */
  const openImageModal = (image, index) => {
    setSelectedImage(image);
    setCurrentImageIndex(index);
    setShowImageModal(true);
  };

  const nextImage = () => {
    const newIndex = (currentImageIndex + 1) % images.length;
    setCurrentImageIndex(newIndex);
    setSelectedImage(images[newIndex]);
  };

  const prevImage = () => {
    const newIndex = (currentImageIndex - 1 + images.length) % images.length;
    setCurrentImageIndex(newIndex);
    setSelectedImage(images[newIndex]);
  };

  /* ─────────────────────────────────────────────────────────
     7.  Formatters
  ───────────────────────────────────────────────────────── */
  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 0,
    }).format(amount);

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    return new Date(dateString).toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  /* ─────────────────────────────────────────────────────────
     8.  Render
  ───────────────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="pg-details-loading">
        <div className="loader" />
        <p>Loading PG details...</p>
      </div>
    );
  }

  if (!pg) {
    return (
      <div className="pg-details-error">
        <XCircle size={48} color="#F44336" />
        <h2>PG Not Found</h2>
        <p>Sorry, the PG you're looking for doesn't exist.</p>
        <button className="back-btn" onClick={() => navigate("/")}>
          <ArrowLeft size={16} /> Back to Home
        </button>
      </div>
    );
  }

  const hasImages = images.length > 0;

  return (
    <>
      <div className="pg-details-page">
        <Header />

        <div className="details-main-layout">
          <Sidebar />

          <div className="details-content">
            <button className="back-button" onClick={() => navigate(-1)}>
              <ArrowLeft size={20} />
              Back
            </button>

            <div className="details-container">
              {/* ── Image Gallery ── */}
              <div className="image-gallery-section">
                <div className="main-image-container">
                  {hasImages ? (
                    <>
                      <img
                        src={images[currentImageIndex]?.imageData}
                        alt={pg.name}
                        className="main-image"
                        onClick={() =>
                          openImageModal(images[currentImageIndex], currentImageIndex)
                        }
                      />
                      {images.length > 1 && (
                        <>
                          <button className="gallery-nav prev" onClick={prevImage}>
                            <ChevronLeft size={24} />
                          </button>
                          <button className="gallery-nav next" onClick={nextImage}>
                            <ChevronRight size={24} />
                          </button>
                          <div className="image-counter-badge">
                            {currentImageIndex + 1} / {images.length}
                          </div>
                        </>
                      )}
                    </>
                  ) : (
                    <div className="no-image-placeholder">
                      <Camera size={80} color="#ccc" />
                      <p>No images available</p>
                    </div>
                  )}
                </div>

                {hasImages && images.length > 1 && (
                  <div className="thumbnail-gallery">
                    {images.map((image, index) => (
                      <div
                        key={index}
                        className={`thumbnail ${currentImageIndex === index ? "active" : ""}`}
                        onClick={() => {
                          setCurrentImageIndex(index);
                          setSelectedImage(image);
                        }}
                      >
                        <img src={image.imageData} alt={`Thumbnail ${index + 1}`} />
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Show photo count if images are loaded */}
                {hasImages && (
                  <div className="photo-count">
                    <Camera size={14} /> {images.length} Photo{images.length !== 1 ? 's' : ''}
                  </div>
                )}
              </div>

              <div className="info-section">
                <div className="pg-header-info">
                  <div>
                    <h1 className="pg-title">{pg.name}</h1>
                    <div className="pg-location-detail">
                      <MapPin size={18} color="#ea8c47" />
                      <span>
                        {pg.area}, {pg.city}
                      </span>
                    </div>
                  </div>
                  <div className="pg-status-badge">
                    <Star size={16} fill="#FFD700" color="#FFD700" />
                    <span>New Listing</span>
                  </div>
                </div>

                <div className="price-section">
                  <div className="price">
                    <span className="price-amount">{formatCurrency(pg.rent)}</span>
                    <span className="price-period">/month</span>
                  </div>
                  <div className="quick-info">
                    <div className="info-chip">
                      <Building size={14} />
                      <span>{pg.pgType || "Mixed"}</span>
                    </div>
                    <div className="info-chip">
                      <Utensils size={14} />
                      <span>{pg.food || "Veg"}</span>
                    </div>
                    <div className="info-chip">
                      <Calendar size={14} />
                      <span>Available Now</span>
                    </div>
                  </div>
                </div>

                <div className="details-grid">
                  <div className="detail-card">
                    <h3>Basic Information</h3>
                    <div className="detail-row">
                      <span className="detail-label">PG Name:</span>
                      <span className="detail-value">{pg.name}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">PG Type:</span>
                      <span className="detail-value">{pg.pgType || "Mixed"}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Food:</span>
                      <span className="detail-value">{pg.food || "Veg"}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Rent:</span>
                      <span className="detail-value">
                        {formatCurrency(pg.rent)}/month
                      </span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Location:</span>
                      <span className="detail-value">{pg.area}, {pg.city}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Listed On:</span>
                      <span className="detail-value">
                        {formatDate(pg.addedAt || pg.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="detail-card">
                    <h3>Contact Information</h3>
                    <div className="detail-row">
                      <span className="detail-label">Owner:</span>
                      <span className="detail-value">{pg.ownerName || "Not specified"}</span>
                    </div>
                    {pg.ownerPhone && (
                      <div className="detail-row">
                        <span className="detail-label">Phone:</span>
                        <a
                          href={`tel:${pg.ownerPhone}`}
                          className="detail-value contact-link"
                        >
                          <Phone size={14} /> {pg.ownerPhone}
                        </a>
                      </div>
                    )}
                    {pg.contact && (
                      <div className="detail-row">
                        <span className="detail-label">PG Contact:</span>
                        <span className="detail-value">{pg.contact}</span>
                      </div>
                    )}
                  </div>

                  {pg.facilities && pg.facilities.length > 0 && (
                    <div className="detail-card">
                      <h3>Amenities & Facilities</h3>
                      <div className="facilities-list">
                        {pg.facilities.map((facility, index) => (
                          <span key={index} className="facility-tag">
                            <CheckCircle size={12} />
                            {facility}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {pg.description && (
                  <div className="detail-card" style={{ marginBottom: 20 }}>
                    <h3>Description</h3>
                    <p className="description-text">{pg.description}</p>
                  </div>
                )}

                {pg.rules && (
                  <div className="detail-card" style={{ marginBottom: 20 }}>
                    <h3>House Rules</h3>
                    <p className="rules-text">{pg.rules}</p>
                  </div>
                )}

                {pg.mapLink && (
                  <div className="detail-card" style={{ marginBottom: 20 }}>
                    <h3>Location</h3>
                    <a
                      href={pg.mapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="map-link"
                    >
                      <MapPin size={16} /> View on Google Maps
                    </a>
                  </div>
                )}

                <div className="action-buttons-bottom">
                  <button
                    className={`action-btn save-btn ${isSaved ? "saved" : ""}`}
                    onClick={handleSavePG}
                    disabled={isSaving || isSaved}
                  >
                    {isSaving ? (
                      <Loader size={20} className="spinning" />
                    ) : (
                      <Heart size={20} fill={isSaved ? "#ea8c47" : "none"} />
                    )}
                    {isSaving ? "Saving..." : isSaved ? "Already Saved" : "Save PG"}
                  </button>

                  <button
                    className={`action-btn book-btn ${isBooked ? "booked" : ""}`}
                    onClick={handleBookPG}
                    disabled={isBooking}
                  >
                    {isBooking ? (
                      <Loader size={20} className="spinning" />
                    ) : (
                      <Bookmark size={20} fill={isBooked ? "#ea8c47" : "none"} />
                    )}
                    {isBooking ? "Booking..." : isBooked ? "Booked" : "Book Now"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Footer />
      </div>

      {/* Image Modal */}
      {showImageModal && selectedImage && (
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
              alt={pg.name}
              className="modal-image"
            />

            {images.length > 1 && (
              <>
                <button className="modal-nav-btn prev-btn" onClick={prevImage}>
                  <ChevronLeft size={30} />
                </button>
                <button className="modal-nav-btn next-btn" onClick={nextImage}>
                  <ChevronRight size={30} />
                </button>
              </>
            )}

            <button
              className="modal-close-btn"
              onClick={() => setShowImageModal(false)}
            >
              <X size={24} />
            </button>

            {images.length > 1 && (
              <div className="modal-counter">
                {currentImageIndex + 1} / {images.length}
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .pg-details-page {
          min-height: 100vh;
          background: #f8f6ea;
          padding-top: 80px;
        }
        .details-main-layout {
          display: flex;
          flex: 1;
        }
        .details-content {
          flex: 1;
          padding: 30px;
          max-width: 1400px;
          margin: 0 auto;
        }
        .back-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: white;
          border: 1px solid #edddd0;
          border-radius: 12px;
          color: #777;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          margin-bottom: 30px;
          transition: all 0.3s;
        }
        .back-button:hover {
          background: #ea8c47;
          color: white;
          border-color: #ea8c47;
          transform: translateX(-5px);
        }
        .details-container {
          background: white;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 5px 20px rgba(0,0,0,0.05);
        }
        .image-gallery-section {
          padding: 30px;
          background: #fafaf5;
        }
        .main-image-container {
          position: relative;
          border-radius: 16px;
          overflow: hidden;
          background: #f5f5f5;
          min-height: 400px;
          height: auto;
          aspect-ratio: 16/9;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .main-image {
          width: 100%;
          height: 100%;
          object-fit: contain;
          cursor: pointer;
        }
        .no-image-placeholder {
          text-align: center;
          color: #ccc;
        }
        .gallery-nav {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: rgba(0,0,0,0.5);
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
        .gallery-nav:hover { background: #ea8c47; }
        .gallery-nav.prev { left: 20px; }
        .gallery-nav.next { right: 20px; }
        .image-counter-badge {
          position: absolute;
          bottom: 20px;
          right: 20px;
          background: rgba(0,0,0,0.7);
          color: white;
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 12px;
        }
        .photo-count {
          margin-top: 15px;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-size: 14px;
          color: #777;
          padding: 8px;
          background: white;
          border-radius: 30px;
          width: fit-content;
          margin-left: auto;
          margin-right: auto;
        }
        .thumbnail-gallery {
          display: flex;
          gap: 12px;
          margin-top: 20px;
          overflow-x: auto;
          padding-bottom: 10px;
          justify-content: center;
        }
        .thumbnail {
          width: 80px;
          height: 80px;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid transparent;
          flex-shrink: 0;
          transition: all 0.3s;
        }
        .thumbnail.active { border-color: #ea8c47; }
        .thumbnail img { width: 100%; height: 100%; object-fit: cover; }
        .info-section { padding: 30px; }
        .pg-header-info {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 20px;
        }
        .pg-title {
          font-size: 32px;
          font-weight: 700;
          color: #1a0a00;
          margin-bottom: 10px;
        }
        .pg-location-detail {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          color: #777;
        }
        .pg-status-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #FFF9E6;
          padding: 8px 16px;
          border-radius: 30px;
          font-weight: 600;
          color: #FFD700;
        }
        .price-section {
          background: #f8f6ea;
          padding: 20px;
          border-radius: 16px;
          margin-bottom: 25px;
        }
        .price {
          display: flex;
          align-items: baseline;
          gap: 5px;
          margin-bottom: 15px;
        }
        .price-amount {
          font-size: 36px;
          font-weight: 700;
          color: #ea8c47;
        }
        .price-period { font-size: 14px; color: #777; }
        .quick-info { display: flex; gap: 15px; flex-wrap: wrap; }
        .info-chip {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: white;
          border-radius: 20px;
          font-size: 13px;
          color: #555;
        }
        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 20px;
          margin-bottom: 20px;
        }
        .detail-card {
          background: #f8f6ea;
          border-radius: 16px;
          padding: 20px;
        }
        .detail-card h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1a0a00;
          margin-bottom: 15px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #edddd0;
          gap: 10px;
        }
        .detail-label { color: #777; font-size: 14px; font-weight: 500; }
        .detail-value { color: #1a0a00; font-weight: 600; }
        .contact-link {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          text-decoration: none;
          color: #ea8c47;
        }
        .facilities-list { display: flex; flex-wrap: wrap; gap: 10px; }
        .facility-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          background: white;
          border-radius: 20px;
          font-size: 13px;
          color: #2e7d32;
        }
        .description-text, .rules-text { line-height: 1.6; color: #555; }
        .map-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: white;
          border-radius: 12px;
          text-decoration: none;
          color: #ea8c47;
          font-weight: 500;
        }
        .action-buttons-bottom {
          display: flex;
          gap: 15px;
          margin-top: 30px;
          padding-top: 20px;
          border-top: 2px solid #edddd0;
        }
        .action-btn {
          flex: 1;
          padding: 14px;
          border: none;
          border-radius: 12px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s;
        }
        .action-btn:disabled { opacity: 0.6; cursor: not-allowed; }
        .save-btn { background: #f8f6ea; color: #777; border: 1px solid #edddd0; }
        .save-btn.saved { background: #ea8c47; color: white; border-color: #ea8c47; cursor: default; }
        .book-btn { background: #4CAF50; color: white; }
        .book-btn.booked { background: #2e7d32; }
        .action-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }
        .spinning { animation: spin 1s linear infinite; }
        .pg-details-loading, .pg-details-error {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 20px;
          text-align: center;
          padding: 40px;
        }
        .loader {
          width: 50px;
          height: 50px;
          border: 4px solid rgba(234,140,71,0.2);
          border-top-color: #ea8c47;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .image-modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0,0,0,0.9);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 2000;
        }
        .image-modal-content {
          position: relative;
          max-width: 90vw;
          max-height: 90vh;
        }
        .modal-image {
          max-width: 100%;
          max-height: 90vh;
          object-fit: contain;
        }
        .modal-nav-btn {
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
        .modal-nav-btn:hover { background: #ea8c47; }
        .prev-btn { left: 20px; }
        .next-btn { right: 20px; }
        .modal-close-btn {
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
        .modal-close-btn:hover { background: #F44336; }
        .modal-counter {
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
        @media (max-width: 768px) {
          .details-content { padding: 20px; }
          .pg-title { font-size: 24px; }
          .main-image-container { min-height: 250px; }
          .details-grid { grid-template-columns: 1fr; }
          .action-buttons-bottom { flex-direction: column; }
          .thumbnail { width: 60px; height: 60px; }
        }
      `}</style>
    </>
  );
}