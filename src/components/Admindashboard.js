import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building, Home, Users, Calendar, Clock,
  LogOut, CheckCircle, XCircle, Eye, Search,
  Bell, Menu, MapPin, Wifi, Coffee,
  AlertCircle, Camera, Phone, Mail, User, X, ChevronLeft, ChevronRight, RefreshCw, Utensils
} from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [allPGs, setAllPGs] = useState([]);
  const [pendingPGs, setPendingPGs] = useState([]);
  const [approvedPGs, setApprovedPGs] = useState([]);
  const [rejectedPGs, setRejectedPGs] = useState([]);
  const [selectedTab, setSelectedTab] = useState("pending");
  const [selectedPG, setSelectedPG] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [currentPG, setCurrentPG] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [pgImages, setPgImages] = useState({});
  const [imagesByPgId, setImagesByPgId] = useState({});
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showImageModal, setShowImageModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    total: 0
  });

  useEffect(() => {
    // Check if admin is logged in
    const isAdmin = localStorage.getItem("admin");
    if (!isAdmin) {
      navigate("/adminlogin");
      return;
    }

    // Fetch all data
    fetchAllData();
  }, [navigate]);

  // Fetch both APIs
  const fetchAllData = async () => {
    try {
      setLoading(true);
      
      // Fetch both APIs in parallel
      const [pgDataResponse, imagesResponse] = await Promise.all([
        fetch("http://localhost:2006/api/all-pg-data"),
        fetch("http://localhost:2006/api/all-images")
      ]);
      
      const pgData = await pgDataResponse.json();
      const imagesData = await imagesResponse.json();
      
      console.log('PG Data:', pgData);
      console.log('Images Data:', imagesData);
      
      // Store all Firestore images
      if (imagesData.success) {
        setImagesByPgId(imagesData.groupedByPgId || {});
      }
      
      // Process PG data and match with images
      if (pgData.success) {
        const allPGsList = [];
        const imagesObj = {};
        
        // Extract all PGs from all owners
        pgData.data.forEach(owner => {
          if (owner.pgs && owner.pgs.length > 0) {
            owner.pgs.forEach(pg => {
              // Get images for this PG from Firestore (only valid images with imageData)
              const firestoreImages = (imagesData.groupedByPgId?.[pg.pgId] || []).filter(img => img.imageData && img.imageData.startsWith('data:image'));
              
              // Store images in imagesObj by pgId
              if (firestoreImages.length > 0) {
                imagesObj[pg.pgId] = firestoreImages;
              }
              
              // Create PG object with all data including images
              const pgWithImages = {
                ...pg,
                id: pg.pgId,
                ownerId: owner.id,
                ownerName: owner.fullName || owner.firstName || 'Unknown',
                ownerEmail: owner.email || '',
                ownerPhone: owner.phone || '',
                images: firestoreImages,
                imageCount: firestoreImages.length,
                hasImages: firestoreImages.length > 0
              };
              
              allPGsList.push(pgWithImages);
            });
          }
        });
        
        setAllPGs(allPGsList);
        setPgImages(imagesObj);
        
        // Separate by status
        const pending = allPGsList.filter(pg => pg.status === 'pending');
        const approved = allPGsList.filter(pg => pg.status === 'approved' || pg.status === 'active');
        const rejected = allPGsList.filter(pg => pg.status === 'rejected');

        setPendingPGs(pending);
        setApprovedPGs(approved);
        setRejectedPGs(rejected);
        
        setStats({
          pending: pending.length,
          approved: approved.length,
          rejected: rejected.length,
          total: allPGsList.length
        });
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to get PG ID consistently
  const getPGId = (pg) => {
    return pg?.id || pg?.pgId;
  };

  // Unified status update function
  const updatePGStatus = async (pg, newStatus, reason = null) => {
    const pgId = getPGId(pg);
    
    if (!pgId) {
      console.error('PG ID is undefined:', pg);
      alert('Error: PG ID is missing');
      return { success: false, error: 'PG ID is missing' };
    }
    
    try {
      setActionLoading(true);
      
      const requestBody = {
        status: newStatus,
        updatedBy: localStorage.getItem("adminId") || "admin"
      };
      
      // Add reason for rejection or blocking
      if (reason) {
        requestBody.reason = reason;
      }
      
      console.log(`Updating PG ${pgId} to status: ${newStatus}`);
      
      const response = await fetch(`http://localhost:2006/api/pg/${pgId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();
      
      if (result.success) {
        // Refresh all data
        await fetchAllData();
        
        return { success: true, message: result.message };
      } else {
        return { success: false, error: result.error };
      }
    } catch (error) {
      console.error(`Error updating PG status to ${newStatus}:`, error);
      return { success: false, error: error.message };
    } finally {
      setActionLoading(false);
    }
  };

  const handleApprove = async (pg) => {
    const result = await updatePGStatus(pg, 'approved');
    
    if (result.success) {
      alert("✅ PG listing approved successfully!");
    } else {
      alert(`❌ Failed to approve: ${result.error}`);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      alert("Please provide a reason for rejection");
      return;
    }
    
    const result = await updatePGStatus(currentPG, 'rejected', rejectionReason);
    
    if (result.success) {
      setShowRejectModal(false);
      setRejectionReason("");
      setCurrentPG(null);
      alert("✅ PG listing rejected!");
    } else {
      alert(`❌ Failed to reject: ${result.error}`);
    }
  };

  const handleBlock = async (pg, reason) => {
    const result = await updatePGStatus(pg, 'blocked', reason);
    
    if (result.success) {
      alert("🚫 PG blocked successfully!");
    } else {
      alert(`❌ Failed to block: ${result.error}`);
    }
  };

  const handleUnblock = async (pg) => {
    const result = await updatePGStatus(pg, 'approved');
    
    if (result.success) {
      alert("✅ PG unblocked successfully!");
    } else {
      alert(`❌ Failed to unblock: ${result.error}`);
    }
  };

  const openRejectModal = (pg) => {
    setCurrentPG(pg);
    setShowRejectModal(true);
  };

  const viewPGDetails = async (pg) => {
    setSelectedPG(pg);
    setCurrentImageIndex(0);
    setShowDetails(true);
  };

  const openImageModal = (image, index) => {
    setSelectedImage(image);
    setCurrentImageIndex(index);
    setShowImageModal(true);
  };

  const nextImage = () => {
    if (selectedPG && pgImages[selectedPG.id]) {
      const images = pgImages[selectedPG.id];
      if (images.length > 0) {
        const newIndex = (currentImageIndex + 1) % images.length;
        setCurrentImageIndex(newIndex);
        setSelectedImage(images[newIndex]);
      }
    }
  };

  const prevImage = () => {
    if (selectedPG && pgImages[selectedPG.id]) {
      const images = pgImages[selectedPG.id];
      if (images.length > 0) {
        const newIndex = (currentImageIndex - 1 + images.length) % images.length;
        setCurrentImageIndex(newIndex);
        setSelectedImage(images[newIndex]);
      }
    }
  };

  const refreshAllData = async () => {
    setLoading(true);
    await fetchAllData();
    setLoading(false);
  };

  const getStatusColor = (status) => {
    switch(status) {
      case "pending": return "#FFC107";
      case "approved": return "#4CAF50";
      case "active": return "#4CAF50";
      case "rejected": return "#F44336";
      case "blocked": return "#9C27B0";
      default: return "#777";
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case "pending": return <AlertCircle size={14} />;
      case "approved": return <CheckCircle size={14} />;
      case "active": return <CheckCircle size={14} />;
      case "rejected": return <XCircle size={14} />;
      case "blocked": return <XCircle size={14} />;
      default: return null;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const filterPGs = (pgs) => {
    if (!searchTerm) return pgs;
    return pgs.filter(pg => 
      pg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pg.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pg.area?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pg.ownerName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const PGCard = ({ pg, type }) => {
    const images = pgImages[pg.id] || [];
    const hasImages = images.length > 0;
    
    return (
      <div className={`pg-card ${type}`}>
        <div className="pg-content" style={{ paddingTop: '25px' }}>
          <div className="pg-header">
            <div className="pg-title">
              <h3>{pg.name}</h3>
              <div className="pg-location">
                <MapPin size={12} /> {pg.area || 'Area not specified'}, {pg.city}
              </div>
            </div>
            <div className="pg-status" style={{ backgroundColor: `${getStatusColor(pg.status || type)}20`, color: getStatusColor(pg.status || type) }}>
              {getStatusIcon(pg.status || type)}
              {(pg.status || type).charAt(0).toUpperCase() + (pg.status || type).slice(1)}
            </div>
          </div>

          <div className="pg-details">
            <div className="pg-detail-item">
              <span style={{ fontSize: '14px', color: '#ea8c47' }}>₹</span>
              <span>{formatCurrency(pg.rent)}/month</span>
            </div>
            <div className="pg-detail-item">
              <Building size={14} color="#ea8c47" />
              {pg.pgType || 'Mixed'}
            </div>
            <div className="pg-detail-item">
              <Utensils size={14} color="#ea8c47" />
              {pg.food || 'Veg'}
            </div>
            <div className="pg-detail-item">
              <Calendar size={14} color="#ea8c47" />
              {formatDate(pg.createdAt)}
            </div>
          </div>

          <div className="pg-owner-info">
            <User size={14} />
            <div>
              <div><strong>Owner:</strong> {pg.ownerName}</div>
              <div style={{ fontSize: '12px', marginTop: '2px' }}>{pg.ownerPhone}</div>
            </div>
          </div>

          {/* Show image count if available */}
          {hasImages && (
            <div style={{ 
              fontSize: '12px', 
              color: '#ea8c47', 
              marginBottom: '10px',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}>
              <Camera size={12} /> {images.length} photo(s)
            </div>
          )}

          {type === 'rejected' && pg.rejectionReason && (
            <div className="rejection-reason">
              <strong>Reason:</strong> {pg.rejectionReason}
            </div>
          )}

          {type === 'blocked' && pg.blockReason && (
            <div className="rejection-reason" style={{ background: '#f3e5f5', color: '#9C27B0' }}>
              <strong>Block Reason:</strong> {pg.blockReason}
            </div>
          )}

          <div className="pg-actions">
            <button className="action-btn view-btn" onClick={() => viewPGDetails(pg)} disabled={actionLoading}>
              <Eye size={14} /> View Details
            </button>
            {type === 'pending' && (
              <>
                <button className="action-btn approve-btn" onClick={() => handleApprove(pg)} disabled={actionLoading}>
                  <CheckCircle size={14} /> Approve
                </button>
                <button className="action-btn reject-btn" onClick={() => openRejectModal(pg)} disabled={actionLoading}>
                  <XCircle size={14} /> Reject
                </button>
              </>
            )}
            {type === 'approved' && (
              <button className="action-btn reject-btn" onClick={() => handleBlock(pg, 'Violates terms')} disabled={actionLoading}>
                <XCircle size={14} /> Block
              </button>
            )}
            {type === 'blocked' && (
              <button className="action-btn approve-btn" onClick={() => handleUnblock(pg)} disabled={actionLoading}>
                <CheckCircle size={14} /> Unblock
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="admin-loading">
        <style>{`
          .admin-loading {
            min-height: 100vh;
            background: linear-gradient(135deg, #f8f6ea 0%, #e5dfd6 100%);
            display: flex;
            justify-content: center;
            align-items: center;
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
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
        <div className="loader"></div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .admin-dashboard {
          min-height: 100vh;
          background: #f8f6ea;
          font-family: 'DM Sans', sans-serif;
          display: flex;
        }

        /* Sidebar Styles */
        .sidebar {
          width: ${sidebarOpen ? "260px" : "80px"};
          background: linear-gradient(180deg, #2d1a0c 0%, #1a0a00 100%);
          color: white;
          transition: width 0.3s ease;
          position: fixed;
          height: 100vh;
          z-index: 100;
          box-shadow: 4px 0 20px rgba(0,0,0,0.2);
        }

        .sidebar-header {
          padding: 25px 20px;
          display: flex;
          align-items: center;
          justify-content: ${sidebarOpen ? "space-between" : "center"};
          border-bottom: 1px solid rgba(234,140,71,0.2);
        }

        .sidebar-logo {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .logo-icon {
          width: 40px;
          height: 40px;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          font-weight: bold;
          color: white;
        }

        .logo-text {
          font-family: 'Playfair Display', serif;
          font-size: 18px;
          font-weight: 700;
          color: white;
          white-space: nowrap;
          opacity: ${sidebarOpen ? 1 : 0};
          transition: opacity 0.2s;
        }

        .menu-toggle {
          background: rgba(255,255,255,0.1);
          border: none;
          color: #ea8c47;
          cursor: pointer;
          width: 30px;
          height: 30px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s;
        }

        .menu-toggle:hover {
          background: #ea8c47;
          color: white;
        }

        .sidebar-menu {
          padding: 20px 0;
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 12px 20px;
          cursor: pointer;
          color: rgba(255,255,255,0.7);
          transition: all 0.3s;
          white-space: nowrap;
        }

        .menu-item:hover {
          background: rgba(234,140,71,0.15);
          color: white;
        }

        .menu-item.active {
          background: linear-gradient(90deg, rgba(234,140,71,0.2), transparent);
          color: white;
          border-left: 4px solid #ea8c47;
        }

        .menu-icon {
          min-width: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .menu-text {
          opacity: ${sidebarOpen ? 1 : 0};
          transition: opacity 0.2s;
        }

        .sidebar-footer {
          padding: 20px;
          border-top: 1px solid rgba(234,140,71,0.2);
          position: absolute;
          bottom: 0;
          width: 100%;
        }

        .logout-btn {
          width: 100%;
          padding: 10px;
          background: rgba(234,140,71,0.1);
          border: 1px solid rgba(234,140,71,0.3);
          border-radius: 8px;
          color: #ea8c47;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s;
        }

        .logout-btn:hover {
          background: #ea8c47;
          color: white;
        }

        /* Main Content */
        .main-content {
          flex: 1;
          margin-left: ${sidebarOpen ? "260px" : "80px"};
          transition: margin-left 0.3s ease;
          padding: 30px;
        }

        /* Top Bar */
        .top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 30px;
          background: white;
          padding: 15px 25px;
          border-radius: 16px;
          box-shadow: 0 5px 20px rgba(0,0,0,0.05);
          border: 1px solid #edddd0;
        }

        .page-title {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .page-title h1 {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          font-weight: 700;
          color: #1a0a00;
        }

        .page-title p {
          font-size: 13px;
          color: #777;
          margin-top: 3px;
        }

        .refresh-all-btn {
          background: #ea8c47;
          color: white;
          border: none;
          padding: 8px 15px;
          border-radius: 8px;
          font-size: 13px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          transition: all 0.3s;
        }

        .refresh-all-btn:hover {
          background: #d97c37;
          transform: translateY(-2px);
        }

        .top-actions {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .search-box {
          display: flex;
          align-items: center;
          background: #f8f6ea;
          border: 1px solid #edddd0;
          border-radius: 12px;
          padding: 8px 15px;
          width: 300px;
        }

        .search-box input {
          border: none;
          background: transparent;
          margin-left: 10px;
          outline: none;
          width: 100%;
          font-size: 14px;
        }

        /* Stats Cards */
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }

        .stat-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          border: 1px solid #edddd0;
          display: flex;
          align-items: center;
          justify-content: space-between;
          transition: all 0.3s;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          border-color: #ea8c47;
        }

        .stat-info h3 {
          font-size: 32px;
          font-weight: 700;
          color: #1a0a00;
          margin-bottom: 5px;
        }

        .stat-info p {
          font-size: 13px;
          color: #777;
        }

        .stat-icon {
          width: 50px;
          height: 50px;
          background: rgba(234,140,71,0.1);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ea8c47;
        }

        /* Tabs */
        .tabs-container {
          background: white;
          border-radius: 16px;
          border: 1px solid #edddd0;
          overflow: hidden;
        }

        .tabs-header {
          display: flex;
          border-bottom: 1px solid #edddd0;
          background: #f8f6ea;
        }

        .tab-btn {
          flex: 1;
          padding: 15px;
          border: none;
          background: transparent;
          font-size: 14px;
          font-weight: 600;
          color: #777;
          cursor: pointer;
          transition: all 0.3s;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .tab-btn:hover {
          color: #ea8c47;
          background: rgba(234,140,71,0.05);
        }

        .tab-btn.active {
          background: white;
          color: #ea8c47;
          border-bottom: 2px solid #ea8c47;
        }

        .tab-badge {
          background: #ea8c47;
          color: white;
          font-size: 11px;
          padding: 2px 8px;
          border-radius: 20px;
        }

        /* PG Listings Grid */
        .pg-list {
          padding: 20px;
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
          gap: 20px;
          max-height: 70vh;
          overflow-y: auto;
        }

        .pg-list::-webkit-scrollbar {
          width: 8px;
        }

        .pg-list::-webkit-scrollbar-track {
          background: #f8f6ea;
        }

        .pg-list::-webkit-scrollbar-thumb {
          background: #ea8c47;
          border-radius: 4px;
        }

        .pg-card {
          background: white;
          border: 1px solid #edddd0;
          border-radius: 16px;
          overflow: hidden;
          transition: all 0.3s;
          display: flex;
          flex-direction: column;
        }

        .pg-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          border-color: #ea8c47;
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
          padding: 5px 10px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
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

        .pg-owner-info {
          background: #f8f6ea;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 13px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .rejection-reason {
          background: #fee;
          padding: 10px;
          border-radius: 8px;
          margin-bottom: 15px;
          font-size: 13px;
          color: #F44336;
        }

        .pg-actions {
          display: flex;
          gap: 10px;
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
          gap: 5px;
          transition: all 0.3s;
        }

        .action-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .view-btn {
          background: #f8f6ea;
          color: #555;
          border: 1px solid #edddd0;
        }

        .view-btn:hover:not(:disabled) {
          background: #ea8c47;
          color: white;
          border-color: #ea8c47;
        }

        .approve-btn {
          background: #4CAF50;
          color: white;
        }

        .approve-btn:hover:not(:disabled) {
          background: #45a049;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(76, 175, 80, 0.3);
        }

        .reject-btn {
          background: #F44336;
          color: white;
        }

        .reject-btn:hover:not(:disabled) {
          background: #d32f2f;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(244, 67, 54, 0.3);
        }

        /* Photo Gallery Styles */
        .photo-gallery {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-top: 15px;
        }

        .photo-thumbnail {
          aspect-ratio: 1;
          border-radius: 8px;
          overflow: hidden;
          cursor: pointer;
          border: 2px solid #edddd0;
          transition: all 0.3s;
          position: relative;
          background: #f5f5f5;
        }

        .photo-thumbnail:hover {
          transform: scale(1.05);
          border-color: #ea8c47;
          box-shadow: 0 5px 15px rgba(234,140,71,0.3);
        }

        .photo-thumbnail img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .photo-thumbnail.error {
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffeeee;
          color: #ff4444;
          font-size: 12px;
          text-align: center;
          padding: 10px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        /* Image Modal */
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
          font-size: 24px;
        }

        .image-nav-btn:hover {
          background: rgba(234,140,71,0.8);
        }

        .image-nav-prev {
          left: 20px;
        }

        .image-nav-next {
          right: 20px;
        }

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
          font-size: 20px;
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

        /* Details Modal */
        .modal-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease;
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .modal-content {
          background: white;
          border-radius: 20px;
          width: 90%;
          max-width: 900px;
          max-height: 90vh;
          overflow-y: auto;
          animation: slideUp 0.3s ease;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(50px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .modal-header {
          padding: 20px 25px;
          border-bottom: 1px solid #edddd0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: sticky;
          top: 0;
          background: white;
          z-index: 10;
        }

        .modal-header h2 {
          font-size: 24px;
          font-weight: 600;
          color: #1a0a00;
        }

        .close-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: #777;
          width: 35px;
          height: 35px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: all 0.2s;
        }

        .close-btn:hover {
          background: #f8f6ea;
          color: #ea8c47;
        }

        .modal-body {
          padding: 25px;
        }

        /* Detail Sections */
        .detail-section {
          margin-bottom: 30px;
          background: #f8f6ea;
          border-radius: 16px;
          padding: 20px;
        }

        .detail-section h4 {
          font-size: 18px;
          font-weight: 600;
          color: #1a0a00;
          margin-bottom: 20px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
        }

        .detail-row {
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .detail-label {
          font-size: 12px;
          color: #777;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .detail-value {
          font-size: 16px;
          font-weight: 600;
          color: #1a0a00;
        }

        /* Owner Info Card */
        .owner-info-card {
          background: white;
          border-radius: 12px;
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 15px;
          border: 1px solid #edddd0;
        }

        .owner-info-item {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 15px;
        }

        .owner-info-item svg {
          color: #ea8c47;
        }

        /* Amenities/Tags */
        .amenities-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .facility-tag {
          background: #e8f5e9;
          color: #2e7d32;
          padding: 6px 14px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 500;
        }

        /* Description/Rules */
        .description-text {
          background: white;
          padding: 20px;
          border-radius: 12px;
          font-size: 14px;
          color: #555;
          line-height: 1.6;
          border: 1px solid #edddd0;
        }

        .rules-text {
          background: white;
          padding: 20px;
          border-radius: 12px;
          font-size: 14px;
          color: #555;
          font-style: italic;
          border: 1px solid #edddd0;
        }

        .rejection-input {
          width: 100%;
          padding: 12px;
          border: 2px solid #edddd0;
          border-radius: 8px;
          margin: 15px 0;
          font-family: 'DM Sans', sans-serif;
          resize: vertical;
        }

        .rejection-input:focus {
          outline: none;
          border-color: #ea8c47;
        }

        .modal-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #edddd0;
        }

        .no-data {
          text-align: center;
          padding: 60px;
          color: #777;
          font-size: 14px;
          grid-column: 1 / -1;
        }

        @media (max-width: 768px) {
          .sidebar {
            width: 80px;
          }
          .main-content {
            margin-left: 80px;
            padding: 20px;
          }
          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }
          .pg-list {
            grid-template-columns: 1fr;
          }
          .detail-grid {
            grid-template-columns: 1fr;
          }
          .search-box {
            width: 200px;
          }
          .photo-gallery {
            grid-template-columns: repeat(2, 1fr);
          }
        }
      `}</style>

      {/* Sidebar */}
      <div className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <div className="logo-icon">A</div>
            <span className="logo-text">Admin Panel</span>
          </div>
          <button className="menu-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>
            <Menu size={18} />
          </button>
        </div>

        <div className="sidebar-menu">
          <div className="menu-item active">
            <span className="menu-icon"><Home size={18} /></span>
            <span className="menu-text">Dashboard</span>
          </div>
          <div className="menu-item" onClick={() => navigate("/pgowners")}>
            <span className="menu-icon"><Building size={18} /></span>
            <span className="menu-text">PG Owners</span>
          </div>
        </div>

        <div className="sidebar-footer">
          <button className="logout-btn" onClick={() => {
            localStorage.removeItem("admin");
            navigate("/adminlogin");
          }}>
            <LogOut size={16} />
            {sidebarOpen && "Logout"}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Top Bar */}
        <div className="top-bar">
          <div className="page-title">
            <div>
              <h1>PG Approval Dashboard</h1>
              <p>Review and manage PG listings submitted by owners</p>
            </div>
            <button className="refresh-all-btn" onClick={refreshAllData} disabled={loading}>
              <RefreshCw size={14} className={loading ? 'spin' : ''} /> Refresh All Data
            </button>
          </div>
          <div className="top-actions">
            <div className="search-box">
              <Search size={16} color="#ea8c47" />
              <input 
                type="text" 
                placeholder="Search by name, location, or owner..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-info">
              <h3>{stats.pending}</h3>
              <p>Pending Approvals</p>
            </div>
            <div className="stat-icon">
              <AlertCircle size={24} />
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-info">
              <h3>{stats.approved}</h3>
              <p>Approved PGs</p>
            </div>
            <div className="stat-icon">
              <CheckCircle size={24} />
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-info">
              <h3>{stats.rejected}</h3>
              <p>Rejected PGs</p>
            </div>
            <div className="stat-icon">
              <XCircle size={24} />
            </div>
          </div>
          
          <div className="stat-card">
            <div className="stat-info">
              <h3>{stats.total}</h3>
              <p>Total Listings</p>
            </div>
            <div className="stat-icon">
              <Building size={24} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="tabs-container">
          <div className="tabs-header">
            <button 
              className={`tab-btn ${selectedTab === 'pending' ? 'active' : ''}`}
              onClick={() => setSelectedTab('pending')}
            >
              Pending Approval
              <span className="tab-badge">{stats.pending}</span>
            </button>
            <button 
              className={`tab-btn ${selectedTab === 'approved' ? 'active' : ''}`}
              onClick={() => setSelectedTab('approved')}
            >
              Approved
              <span className="tab-badge">{stats.approved}</span>
            </button>
            <button 
              className={`tab-btn ${selectedTab === 'rejected' ? 'active' : ''}`}
              onClick={() => setSelectedTab('rejected')}
            >
              Rejected
              <span className="tab-badge">{stats.rejected}</span>
            </button>
          </div>

          {/* Pending PGs Tab */}
          {selectedTab === 'pending' && (
            <div className="pg-list">
              {filterPGs(pendingPGs).length === 0 ? (
                <div className="no-data">No pending PG listings</div>
              ) : (
                filterPGs(pendingPGs).map(pg => (
                  <PGCard key={pg.id || pg.pgId} pg={pg} type="pending" />
                ))
              )}
            </div>
          )}

          {/* Approved PGs Tab */}
          {selectedTab === 'approved' && (
            <div className="pg-list">
              {filterPGs(approvedPGs).length === 0 ? (
                <div className="no-data">No approved PG listings</div>
              ) : (
                filterPGs(approvedPGs).map(pg => (
                  <PGCard key={pg.id || pg.pgId} pg={pg} type="approved" />
                ))
              )}
            </div>
          )}

          {/* Rejected PGs Tab */}
          {selectedTab === 'rejected' && (
            <div className="pg-list">
              {filterPGs(rejectedPGs).length === 0 ? (
                <div className="no-data">No rejected PG listings</div>
              ) : (
                filterPGs(rejectedPGs).map(pg => (
                  <PGCard key={pg.id || pg.pgId} pg={pg} type="rejected" />
                ))
              )}
            </div>
          )}
        </div>

        {/* Details Modal with Images */}
        {showDetails && selectedPG && (
          <div className="modal-overlay" onClick={() => setShowDetails(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>PG Details</h2>
                <button className="close-btn" onClick={() => setShowDetails(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                {/* Photos Section */}
                {pgImages[selectedPG.id] && pgImages[selectedPG.id].length > 0 ? (
                  <div className="detail-section">
                    <h4>
                      <Camera size={18} color="#ea8c47" />
                      Photos ({pgImages[selectedPG.id].length})
                    </h4>
                    <div className="photo-gallery">
                      {pgImages[selectedPG.id].map((image, index) => (
                        <div 
                          key={index} 
                          className="photo-thumbnail"
                          onClick={() => openImageModal(image, index)}
                        >
                          {image.imageData && image.imageData.startsWith('data:image') ? (
                            <img 
                              src={image.imageData} 
                              alt={`PG ${index + 1}`}
                              onError={(e) => {
                                console.error(`Image ${index} failed to load:`, e);
                                e.target.onerror = null;
                                const parent = e.target.parentElement;
                                parent.classList.add('error');
                                parent.innerHTML = `
                                  <div style="padding: 10px; text-align: center;">
                                    <div>❌ Failed to load</div>
                                    <small style="font-size: 10px;">Index: ${index}</small>
                                  </div>
                                `;
                              }}
                              onLoad={() => console.log(`Image ${index + 1} loaded successfully`)}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                            />
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="detail-section">
                    <h4>
                      <Camera size={18} color="#ea8c47" />
                      Photos
                    </h4>
                    <div style={{ 
                      textAlign: 'center', 
                      padding: '40px 20px',
                      background: '#f8f6ea',
                      borderRadius: '8px',
                      color: '#777'
                    }}>
                      <Camera size={40} color="#ccc" style={{ marginBottom: '10px' }} />
                      <p>No photos available for this PG</p>
                    </div>
                  </div>
                )}

                {/* Basic Information */}
                <div className="detail-section">
                  <h4>
                    <Building size={18} color="#ea8c47" />
                    Basic Information
                  </h4>
                  <div className="detail-grid">
                    <div className="detail-row">
                      <span className="detail-label">PG Name</span>
                      <span className="detail-value">{selectedPG.name}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Price</span>
                      <span className="detail-value">{formatCurrency(selectedPG.rent)}/month</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">PG Type</span>
                      <span className="detail-value">{selectedPG.pgType || 'Mixed'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Food</span>
                      <span className="detail-value">{selectedPG.food || 'Veg'}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Location</span>
                      <span className="detail-value">{selectedPG.area}, {selectedPG.city}</span>
                    </div>
                    <div className="detail-row">
                      <span className="detail-label">Submitted On</span>
                      <span className="detail-value">{formatDate(selectedPG.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Owner Information */}
                <div className="detail-section">
                  <h4>
                    <User size={18} color="#ea8c47" />
                    Owner Information
                  </h4>
                  <div className="owner-info-card">
                    <div className="owner-info-item">
                      <User size={16} color="#ea8c47" />
                      <span><strong>Name:</strong> {selectedPG.ownerName}</span>
                    </div>
                    <div className="owner-info-item">
                      <Mail size={16} color="#ea8c47" />
                      <span><strong>Email:</strong> {selectedPG.ownerEmail || 'Not provided'}</span>
                    </div>
                    <div className="owner-info-item">
                      <Phone size={16} color="#ea8c47" />
                      <span><strong>Phone:</strong> {selectedPG.ownerPhone || 'Not provided'}</span>
                    </div>
                  </div>
                </div>

                {/* Amenities/Facilities */}
                {selectedPG.facilities && selectedPG.facilities.length > 0 && (
                  <div className="detail-section">
                    <h4>
                      <Wifi size={18} color="#ea8c47" />
                      Amenities
                    </h4>
                    <div className="amenities-list">
                      {selectedPG.facilities.map((facility, index) => (
                        <span key={index} className="facility-tag">
                          {facility}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                {selectedPG.description && (
                  <div className="detail-section">
                    <h4>Description</h4>
                    <div className="description-text">
                      {selectedPG.description}
                    </div>
                  </div>
                )}

                {/* Rules */}
                {selectedPG.rules && (
                  <div className="detail-section">
                    <h4>Rules</h4>
                    <div className="rules-text">
                      {selectedPG.rules}
                    </div>
                  </div>
                )}

                {/* Rejection Reason (if rejected) */}
                {selectedPG.status === 'rejected' && selectedPG.rejectionReason && (
                  <div className="detail-section">
                    <h4>Rejection Reason</h4>
                    <div style={{ background: '#fee', padding: '15px', borderRadius: '12px', color: '#F44336' }}>
                      {selectedPG.rejectionReason}
                    </div>
                  </div>
                )}

                {selectedTab === 'pending' && (
                  <div className="modal-actions">
                    <button 
                      className="action-btn approve-btn" 
                      onClick={() => {
                        handleApprove(selectedPG);
                        setShowDetails(false);
                      }}
                      disabled={actionLoading}
                    >
                      <CheckCircle size={14} /> Approve
                    </button>
                    <button 
                      className="action-btn reject-btn" 
                      onClick={() => {
                        setShowDetails(false);
                        openRejectModal(selectedPG);
                      }}
                      disabled={actionLoading}
                    >
                      <XCircle size={14} /> Reject
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Image Modal for Full Screen View */}
        {showImageModal && selectedImage && (
          <div className="image-modal-overlay" onClick={() => setShowImageModal(false)}>
            <div className="image-modal-content" onClick={e => e.stopPropagation()}>
              <img 
                src={selectedImage.imageData} 
                alt="PG Full View"
                onError={(e) => {
                  console.error('Full image failed to load');
                  e.target.onerror = null;
                  e.target.src = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LWZhbWlseT0iQXJpYWwiIGZvbnQtc2l6ZT0iMjAiIGZpbGw9IiM5OTkiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGR5PSIuM2VtIj5JbWFnZSBOb3QgRm91bmQ8L3RleHQ+PC9zdmc+';
                }}
              />
              
              {/* Navigation Buttons */}
              {selectedPG && pgImages[selectedPG.id]?.length > 1 && (
                <>
                  <button className="image-nav-btn image-nav-prev" onClick={prevImage}>
                    <ChevronLeft size={30} />
                  </button>
                  <button className="image-nav-btn image-nav-next" onClick={nextImage}>
                    <ChevronRight size={30} />
                  </button>
                </>
              )}
              
              {/* Close Button */}
              <button className="image-close-btn" onClick={() => setShowImageModal(false)}>
                <X size={20} />
              </button>
              
              {/* Image Counter */}
              {selectedPG && pgImages[selectedPG.id]?.length > 1 && (
                <div className="image-counter">
                  {currentImageIndex + 1} / {pgImages[selectedPG.id]?.length}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Rejection Modal */}
        {showRejectModal && currentPG && (
          <div className="modal-overlay" onClick={() => setShowRejectModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '400px' }}>
              <div className="modal-header">
                <h2>Reject PG Listing</h2>
                <button className="close-btn" onClick={() => setShowRejectModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <p style={{ marginBottom: '10px', color: '#555' }}>Please provide a reason for rejection:</p>
                <textarea
                  className="rejection-input"
                  rows="4"
                  placeholder="e.g., Incomplete information, inappropriate content, etc."
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                ></textarea>
                <div className="modal-actions">
                  <button 
                    className="action-btn view-btn" 
                    onClick={() => {
                      setShowRejectModal(false);
                      setRejectionReason("");
                      setCurrentPG(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    className="action-btn reject-btn" 
                    onClick={handleReject}
                    disabled={actionLoading}
                  >
                    {actionLoading ? 'Processing...' : 'Confirm Rejection'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}