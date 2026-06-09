import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building, Home, Users, Calendar, Clock,
  LogOut, CheckCircle, XCircle, Eye, Search,
  Bell, Menu, MapPin, Wifi, Coffee,
  Star, AlertCircle, Camera, Phone, Mail, User, X, ChevronLeft, ChevronRight, RefreshCw,
  Ban, Shield, List, Filter, Utensils
} from "lucide-react";

export default function Pgowner() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [pgOwners, setPGOwners] = useState([]);
  const [allPGs, setAllPGs] = useState([]);
  const [approvedPGs, setApprovedPGs] = useState([]);
  const [rejectedPGs, setRejectedPGs] = useState([]);
  const [blockedPGs, setBlockedPGs] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showAllOwners, setShowAllOwners] = useState(false);
  const [showAllPGs, setShowAllPGs] = useState(false);
  const [showBlockedPGs, setShowBlockedPGs] = useState(false);
  const [blockReason, setBlockReason] = useState("");
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [currentPG, setCurrentPG] = useState(null);
  const [ownerSearchTerm, setOwnerSearchTerm] = useState("");
  const [pgSearchTerm, setPgSearchTerm] = useState("");
  const [stats, setStats] = useState({
    totalOwners: 0,
    totalPGs: 0,
    approvedPGs: 0,
    rejectedPGs: 0,
    blockedPGs: 0
  });

  // Helper function to get PG ID consistently
  const getPGId = (pg) => {
    return pg?.id || pg?.pgId;
  };

  useEffect(() => {
    // Check if admin is logged in
    const isAdmin = localStorage.getItem("admin");
    if (!isAdmin) {
      navigate("/adminlogin");
      return;
    }

    fetchAllPGData();
  }, [navigate]);

  const fetchAllPGData = async () => {
    try {
      setLoading(true);
      const response = await fetch("http://localhost:2006/pgowners");
      const data = await response.json();
      
      if (data.success && data.data) {
        setPGOwners(data.data);
        
        // Extract all PGs from all owners
        const allPGsList = [];
        const approvedList = [];
        const rejectedList = [];
        const blockedList = [];
        let totalPGCount = 0;
        let approvedCount = 0;
        let rejectedCount = 0;
        let blockedCount = 0;
        
        data.data.forEach(owner => {
          if (owner.pgs) {
            // Handle both array and object formats
            if (Array.isArray(owner.pgs)) {
              owner.pgs.forEach(pg => {
                const pgData = {
                  id: pg.pgId || `pg_${Math.random()}`,
                  ownerId: owner.id,
                  ownerName: owner.fullName || owner.firstName || 'Unknown',
                  ownerEmail: owner.email || '',
                  ownerPhone: owner.phone || '',
                  ...pg,
                  isBlocked: pg.isBlocked || false
                };
                
                allPGsList.push(pgData);
                totalPGCount++;
                
                if (pg.isBlocked) {
                  blockedList.push(pgData);
                  blockedCount++;
                } else if (pg.status === 'approved' || pg.status === 'active') {
                  approvedList.push(pgData);
                  approvedCount++;
                } else if (pg.status === 'rejected') {
                  rejectedList.push(pgData);
                  rejectedCount++;
                }
              });
            } else if (typeof owner.pgs === 'object') {
              Object.entries(owner.pgs).forEach(([pgId, pgData]) => {
                const pg = {
                  id: pgId,
                  ownerId: owner.id,
                  ownerName: owner.fullName || owner.firstName || 'Unknown',
                  ownerEmail: owner.email || '',
                  ownerPhone: owner.phone || '',
                  ...pgData,
                  isBlocked: pgData.isBlocked || false
                };
                
                allPGsList.push(pg);
                totalPGCount++;
                
                if (pgData.isBlocked) {
                  blockedList.push(pg);
                  blockedCount++;
                } else if (pgData.status === 'approved' || pgData.status === 'active') {
                  approvedList.push(pg);
                  approvedCount++;
                } else if (pgData.status === 'rejected') {
                  rejectedList.push(pg);
                  rejectedCount++;
                }
              });
            }
          }
        });
        
        setAllPGs(allPGsList);
        setApprovedPGs(approvedList);
        setRejectedPGs(rejectedList);
        setBlockedPGs(blockedList);
        setStats({
          totalOwners: data.data.length,
          totalPGs: totalPGCount,
          approvedPGs: approvedCount,
          rejectedPGs: rejectedCount,
          blockedPGs: blockedCount
        });
      }
    } catch (error) {
      console.error("Error fetching PG owners:", error);
    } finally {
      setLoading(false);
    }
  };

  // Unified status update function using the API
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
      
      // Add reason for blocking
      if (reason) {
        requestBody.reason = reason;
      }
      
      console.log(`Updating PG ${pgId} to status: ${newStatus}`, requestBody);
      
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
        await fetchAllPGData();
        
        return { success: true, message: result.message };
      } else {
        console.error('API Error:', result);
        return { success: false, error: result.error || 'Unknown error' };
      }
    } catch (error) {
      console.error(`Error updating PG status to ${newStatus}:`, error);
      return { success: false, error: error.message };
    } finally {
      setActionLoading(false);
    }
  };

  const handleBlockPG = async () => {
    if (!blockReason.trim()) {
      alert("Please provide a reason for blocking");
      return;
    }

    const result = await updatePGStatus(currentPG, 'blocked', blockReason);
    
    if (result.success) {
      setShowBlockModal(false);
      setBlockReason("");
      setCurrentPG(null);
      alert("✅ PG listing blocked successfully!");
    } else {
      alert(`❌ Failed to block: ${result.error}`);
    }
  };

  const handleUnblockPG = async (pg) => {
    // When unblocking, we set status to 'approved'
    const result = await updatePGStatus(pg, 'approved');
    
    if (result.success) {
      alert("✅ PG listing unblocked successfully!");
    } else {
      alert(`❌ Failed to unblock: ${result.error}`);
    }
  };

  const openBlockModal = (pg) => {
    setCurrentPG(pg);
    setShowBlockModal(true);
  };

  const viewOwnerDetails = (ownerId) => {
    const owner = pgOwners.find(o => o.id === ownerId);
    if (owner) {
      setSelectedOwner(owner);
      setShowDetails(true);
    }
  };

  const viewAllOwners = () => {
    setShowAllOwners(true);
  };

  const viewAllPGs = () => {
    setShowAllPGs(true);
  };

  const viewBlockedPGs = () => {
    setShowBlockedPGs(true);
  };

  const filterOwners = () => {
    if (!ownerSearchTerm) return pgOwners;
    return pgOwners.filter(owner => 
      owner.fullName?.toLowerCase().includes(ownerSearchTerm.toLowerCase()) ||
      owner.firstName?.toLowerCase().includes(ownerSearchTerm.toLowerCase()) ||
      owner.lastName?.toLowerCase().includes(ownerSearchTerm.toLowerCase()) ||
      owner.phone?.includes(ownerSearchTerm) ||
      owner.email?.toLowerCase().includes(ownerSearchTerm.toLowerCase())
    );
  };

  const filterPGs = (pgs, searchTerm) => {
    if (!searchTerm) return pgs;
    return pgs.filter(pg => 
      pg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pg.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pg.area?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pg.ownerName?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric'
    });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getStatusColor = (status, isBlocked) => {
    if (isBlocked) return "#F44336";
    switch(status) {
      case "approved": return "#4CAF50";
      case "active": return "#4CAF50";
      case "pending": return "#FFC107";
      case "rejected": return "#F44336";
      default: return "#777";
    }
  };

  const getStatusIcon = (status, isBlocked) => {
    if (isBlocked) return <Ban size={14} />;
    switch(status) {
      case "approved":
      case "active": return <CheckCircle size={14} />;
      case "pending": return <AlertCircle size={14} />;
      case "rejected": return <XCircle size={14} />;
      default: return null;
    }
  };

  const getStatusText = (status, isBlocked) => {
    if (isBlocked) return "Blocked";
    return status ? status.charAt(0).toUpperCase() + status.slice(1) : "Unknown";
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

        .page-title h1 {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          font-weight: 700;
          color: #1a0a00;
          margin-bottom: 5px;
        }

        .page-title p {
          font-size: 13px;
          color: #777;
        }

        .back-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: #f8f6ea;
          border: 1px solid #edddd0;
          border-radius: 8px;
          color: #555;
          cursor: pointer;
          transition: all 0.3s;
          font-size: 13px;
          font-weight: 600;
        }

        .back-btn:hover {
          background: #ea8c47;
          color: white;
          border-color: #ea8c47;
        }

        .back-btn svg {
          transition: transform 0.3s;
        }

        .back-btn:hover svg {
          transform: translateX(-3px);
        }

        .back-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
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

        .search-box input:focus {
          color: #1a0a00;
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
          cursor: pointer;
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

        .pg-card.blocked {
          background: #fff5f5;
          border-color: #F44336;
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
          cursor: pointer;
          transition: all 0.3s;
        }

        .pg-owner-info:hover {
          background: #ea8c47;
          color: white;
        }

        .pg-owner-info:hover svg {
          color: white;
        }

        .block-reason {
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

        .block-btn {
          background: #F44336;
          color: white;
        }

        .block-btn:hover:not(:disabled) {
          background: #d32f2f;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(244, 67, 54, 0.3);
        }

        .unblock-btn {
          background: #4CAF50;
          color: white;
        }

        .unblock-btn:hover:not(:disabled) {
          background: #45a049;
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(76, 175, 80, 0.3);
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
          max-height: 80vh;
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
          font-size: 20px;
          font-weight: 600;
          color: #1a0a00;
          display: flex;
          align-items: center;
          gap: 10px;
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

        .info-group {
          margin-bottom: 20px;
        }

        .info-label {
          font-size: 12px;
          color: #777;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 5px;
        }

        .info-value {
          font-size: 16px;
          font-weight: 600;
          color: #1a0a00;
        }

        .info-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 20px;
        }

        .block-reason-input {
          width: 100%;
          padding: 12px;
          border: 2px solid #edddd0;
          border-radius: 8px;
          margin: 15px 0;
          font-family: 'DM Sans', sans-serif;
          resize: vertical;
        }

        .block-reason-input:focus {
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

        /* Owners List */
        .owners-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-height: 500px;
          overflow-y: auto;
          padding-right: 10px;
        }

        .owner-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 15px;
          background: #f8f6ea;
          border: 1px solid #edddd0;
          border-radius: 12px;
          transition: all 0.2s;
        }

        .owner-item:hover {
          background: #fff3e8;
          border-color: #ea8c47;
        }

        .owner-info {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .owner-avatar {
          width: 50px;
          height: 50px;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 20px;
          font-weight: bold;
        }

        .owner-details h4 {
          font-size: 16px;
          font-weight: 600;
          color: #1a0a00;
          margin-bottom: 5px;
        }

        .owner-details p {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 14px;
          color: #555;
        }

        .owner-stats {
          display: flex;
          gap: 15px;
          align-items: center;
        }

        .owner-stat {
          text-align: center;
          padding: 0 10px;
          border-left: 1px solid #edddd0;
        }

        .owner-stat:first-child {
          border-left: none;
        }

        .owner-stat span {
          font-size: 18px;
          font-weight: 700;
          color: #ea8c47;
        }

        .owner-stat small {
          display: block;
          font-size: 11px;
          color: #777;
          text-transform: uppercase;
        }

        .modal-search {
          margin-bottom: 20px;
          position: sticky;
          top: 0;
          background: white;
          padding-bottom: 15px;
          border-bottom: 1px solid #edddd0;
          z-index: 5;
        }

        .modal-search .search-box {
          width: 100%;
        }

        .filter-badge {
          background: #ea8c47;
          color: white;
          padding: 2px 8px;
          border-radius: 12px;
          font-size: 12px;
          margin-left: 10px;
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
          .search-box {
            width: 200px;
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
          <div className="menu-item" onClick={() => navigate("/admindashboard")}>
            <span className="menu-icon"><Home size={18} /></span>
            <span className="menu-text">Dashboard</span>
          </div>
          <div className="menu-item active">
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
          <div>
            <h1 className="page-title">PG Owners Management</h1>
            <p>View and manage all PG listings</p>
          </div>
          <div className="top-actions">
            <button className="back-btn" onClick={() => navigate("/admindashboard")} disabled={actionLoading}>
              <ChevronLeft size={16} /> Back to Dashboard
            </button>
            <div className="search-box">
              <Search size={16} color="#ea8c47" />
              <input 
                type="text" 
                placeholder="Search approved PGs..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card" onClick={viewAllOwners}>
            <div className="stat-info">
              <h3>{stats.totalOwners}</h3>
              <p>Total Owners</p>
            </div>
            <div className="stat-icon">
              <Users size={24} />
            </div>
          </div>
          
          <div className="stat-card" onClick={viewAllPGs}>
            <div className="stat-info">
              <h3>{stats.totalPGs}</h3>
              <p>Total PGs</p>
            </div>
            <div className="stat-icon">
              <Building size={24} />
            </div>
          </div>

        
          <div className="stat-card" onClick={viewBlockedPGs}>
            <div className="stat-info">
              <h3>{stats.blockedPGs}</h3>
              <p>Blocked PGs</p>
            </div>
            <div className="stat-icon">
              <Ban size={24} />
            </div>
          </div>
        </div>

        {/* Approved PGs List */}
        <div className="pg-list">
          {filterPGs(approvedPGs, searchTerm).length === 0 ? (
            <div className="no-data">
              <Building size={48} color="#ccc" style={{ marginBottom: '15px' }} />
              <p>No approved PG listings found</p>
            </div>
          ) : (
            filterPGs(approvedPGs, searchTerm).map(pg => (
              <div key={pg.id} className={`pg-card ${pg.isBlocked ? 'blocked' : ''}`}>
                <div className="pg-content">
                  <div className="pg-header">
                    <div className="pg-title">
                      <h3>{pg.name}</h3>
                      <div className="pg-location">
                        <MapPin size={12} /> {pg.area || 'Area not specified'}, {pg.city}
                      </div>
                    </div>
                    <div className="pg-status" style={{ 
                      backgroundColor: `${getStatusColor(pg.status, pg.isBlocked)}20`, 
                      color: getStatusColor(pg.status, pg.isBlocked) 
                    }}>
                      {getStatusIcon(pg.status, pg.isBlocked)}
                      {getStatusText(pg.status, pg.isBlocked)}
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

                  <div className="pg-owner-info" onClick={() => viewOwnerDetails(pg.ownerId)}>
                    <User size={14} />
                    <div>
                      <div><strong>Owner:</strong> {pg.ownerName}</div>
                      <div style={{ fontSize: '12px', marginTop: '2px' }}>{pg.ownerPhone}</div>
                    </div>
                  </div>

                  {pg.isBlocked && pg.blockReason && (
                    <div className="block-reason">
                      <strong>Block Reason:</strong> {pg.blockReason}
                    </div>
                  )}

                  <div className="pg-actions">
                    <button className="action-btn view-btn" onClick={() => viewOwnerDetails(pg.ownerId)} disabled={actionLoading}>
                      <Eye size={14} /> View Owner
                    </button>
                    {pg.isBlocked ? (
                      <button className="action-btn unblock-btn" onClick={() => handleUnblockPG(pg)} disabled={actionLoading}>
                        <Shield size={14} /> Unblock
                      </button>
                    ) : (
                      <button className="action-btn block-btn" onClick={() => openBlockModal(pg)} disabled={actionLoading}>
                        <Ban size={14} /> Block
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* All Owners Modal */}
        {showAllOwners && (
          <div className="modal-overlay" onClick={() => setShowAllOwners(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  <Users size={20} color="#ea8c47" />
                  All PG Owners ({pgOwners.length})
                </h2>
                <button className="close-btn" onClick={() => setShowAllOwners(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="modal-search">
                  <div className="search-box">
                    <Search size={16} color="#ea8c47" />
                    <input 
                      type="text" 
                      placeholder="Search by name, phone, or email..." 
                      value={ownerSearchTerm}
                      onChange={(e) => setOwnerSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="owners-list">
                  {filterOwners().length === 0 ? (
                    <div className="no-data">
                      <Users size={48} color="#ccc" />
                      <p>No owners found</p>
                    </div>
                  ) : (
                    filterOwners().map(owner => {
                      const pgCount = owner.pgs ? Object.keys(owner.pgs).length : 0;
                      const approvedCount = owner.pgs ? 
                        Object.values(owner.pgs).filter(pg => pg.status === 'approved' || pg.status === 'active').length : 0;
                      
                      return (
                        <div key={owner.id} className="owner-item">
                          <div className="owner-info">
                            <div className="owner-avatar">
                              {owner.fullName ? owner.fullName.charAt(0).toUpperCase() : 
                               owner.firstName ? owner.firstName.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div className="owner-details">
                              <h4>{owner.fullName || `${owner.firstName} ${owner.lastName}`}</h4>
                              <p>
                                <Phone size={12} color="#ea8c47" /> {owner.phone}
                              </p>
                              {owner.email && (
                                <p>
                                  <Mail size={12} color="#ea8c47" /> {owner.email}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="owner-stats">
                            <div className="owner-stat">
                              <span>{pgCount}</span>
                              <small>Total PGs</small>
                            </div>
                            <div className="owner-stat">
                              <span>{approvedCount}</span>
                              <small>Approved</small>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* All PGs Modal */}
        {showAllPGs && (
          <div className="modal-overlay" onClick={() => setShowAllPGs(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  <Building size={20} color="#ea8c47" />
                  All PGs ({allPGs.length})
                </h2>
                <button className="close-btn" onClick={() => setShowAllPGs(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="modal-search">
                  <div className="search-box">
                    <Search size={16} color="#ea8c47" />
                    <input 
                      type="text" 
                      placeholder="Search by PG name, location, or owner..." 
                      value={pgSearchTerm}
                      onChange={(e) => setPgSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="owners-list">
                  {filterPGs(allPGs, pgSearchTerm).length === 0 ? (
                    <div className="no-data">
                      <Building size={48} color="#ccc" />
                      <p>No PGs found</p>
                    </div>
                  ) : (
                    filterPGs(allPGs, pgSearchTerm).map(pg => (
                      <div key={pg.id} className="owner-item">
                        <div className="owner-info">
                          <div className="owner-avatar">
                            <Building size={20} />
                          </div>
                          <div className="owner-details">
                            <h4>{pg.name}</h4>
                            <p>
                              <MapPin size={12} color="#ea8c47" /> {pg.area || 'Area not specified'}, {pg.city}
                            </p>
                            <p>
                              <User size={12} color="#ea8c47" /> {pg.ownerName}
                            </p>
                          </div>
                        </div>
                        <div className="owner-stats">
                          <div className="owner-stat">
                            <span>{formatCurrency(pg.rent)}</span>
                            <small>Rent</small>
                          </div>
                          <div className="owner-stat">
                            <div style={{
                              padding: '4px 8px',
                              borderRadius: '12px',
                              fontSize: '12px',
                              fontWeight: '600',
                              background: pg.isBlocked ? '#ffebee' : 
                                         pg.status === 'approved' ? '#e8f5e9' : 
                                         pg.status === 'pending' ? '#fff3e0' : 
                                         pg.status === 'rejected' ? '#ffebee' : '#fff3e0',
                              color: pg.isBlocked ? '#c62828' :
                                     pg.status === 'approved' ? '#2e7d32' :
                                     pg.status === 'pending' ? '#ef6c00' :
                                     pg.status === 'rejected' ? '#c62828' : '#ef6c00'
                            }}>
                              {pg.isBlocked ? 'Blocked' : pg.status}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Blocked PGs Modal */}
        {showBlockedPGs && (
          <div className="modal-overlay" onClick={() => setShowBlockedPGs(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  <Ban size={20} color="#ea8c47" />
                  Blocked PGs ({blockedPGs.length})
                </h2>
                <button className="close-btn" onClick={() => setShowBlockedPGs(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="modal-search">
                  <div className="search-box">
                    <Search size={16} color="#ea8c47" />
                    <input 
                      type="text" 
                      placeholder="Search blocked PGs..." 
                      value={pgSearchTerm}
                      onChange={(e) => setPgSearchTerm(e.target.value)}
                    />
                  </div>
                </div>

                <div className="owners-list">
                  {filterPGs(blockedPGs, pgSearchTerm).length === 0 ? (
                    <div className="no-data">
                      <Ban size={48} color="#ccc" />
                      <p>No blocked PGs found</p>
                    </div>
                  ) : (
                    filterPGs(blockedPGs, pgSearchTerm).map(pg => (
                      <div key={pg.id} className="owner-item">
                        <div className="owner-info">
                          <div className="owner-avatar" style={{ background: '#c62828' }}>
                            <Ban size={20} />
                          </div>
                          <div className="owner-details">
                            <h4>{pg.name}</h4>
                            <p>
                              <MapPin size={12} color="#ea8c47" /> {pg.area || 'Area not specified'}, {pg.city}
                            </p>
                            <p>
                              <User size={12} color="#ea8c47" /> {pg.ownerName}
                            </p>
                            {pg.blockReason && (
                              <p style={{ color: '#c62828', fontSize: '12px', marginTop: '5px' }}>
                                <strong>Reason:</strong> {pg.blockReason}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="owner-stats">
                          <div className="owner-stat">
                            <span>{formatCurrency(pg.rent)}</span>
                            <small>Rent</small>
                          </div>
                          <button 
                            className="action-btn unblock-btn" 
                            onClick={() => {
                              setShowBlockedPGs(false);
                              handleUnblockPG(pg);
                            }}
                            style={{ padding: '6px 12px', fontSize: '11px' }}
                            disabled={actionLoading}
                          >
                            <Shield size={12} /> Unblock
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Owner Details Modal */}
        {showDetails && selectedOwner && (
          <div className="modal-overlay" onClick={() => setShowDetails(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2>
                  <User size={20} color="#ea8c47" />
                  Owner Details
                </h2>
                <button className="close-btn" onClick={() => setShowDetails(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <div className="info-group">
                  <div className="info-label">Full Name</div>
                  <div className="info-value">{selectedOwner.fullName || `${selectedOwner.firstName} ${selectedOwner.lastName}`}</div>
                </div>

                <div className="info-grid">
                  <div className="info-group">
                    <div className="info-label">Email</div>
                    <div className="info-value">{selectedOwner.email || 'Not provided'}</div>
                  </div>
                  <div className="info-group">
                    <div className="info-label">Phone</div>
                    <div className="info-value">{selectedOwner.phone}</div>
                  </div>
                </div>

                <div className="info-group">
                  <div className="info-label">Address</div>
                  <div className="info-value">
                    {selectedOwner.address}, {selectedOwner.area}, {selectedOwner.district}, {selectedOwner.state}
                  </div>
                </div>

                <div className="info-grid">
                  <div className="info-group">
                    <div className="info-label">Registered On</div>
                    <div className="info-value">{formatDate(selectedOwner.createdAt)}</div>
                  </div>
                  <div className="info-group">
                    <div className="info-label">Total PGs</div>
                    <div className="info-value">
                      {selectedOwner.pgs ? Object.keys(selectedOwner.pgs).length : 0}
                    </div>
                  </div>
                </div>

                <div className="modal-actions">
                  <button className="action-btn view-btn" onClick={() => setShowDetails(false)}>
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Block Modal */}
        {showBlockModal && currentPG && (
          <div className="modal-overlay" onClick={() => setShowBlockModal(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
              <div className="modal-header">
                <h2>
                  <Ban size={20} color="#ea8c47" />
                  Block PG Listing
                </h2>
                <button className="close-btn" onClick={() => setShowBlockModal(false)}>
                  <X size={20} />
                </button>
              </div>
              <div className="modal-body">
                <p style={{ marginBottom: '10px', color: '#555' }}>
                  Are you sure you want to block <strong>{currentPG.name}</strong>?
                </p>
                <p style={{ marginBottom: '15px', color: '#555' }}>Please provide a reason for blocking:</p>
                <textarea
                  className="block-reason-input"
                  rows="4"
                  placeholder="e.g., Violation of terms, Inappropriate content, etc."
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  disabled={actionLoading}
                ></textarea>
                <div className="modal-actions">
                  <button 
                    className="action-btn view-btn" 
                    onClick={() => {
                      setShowBlockModal(false);
                      setBlockReason("");
                      setCurrentPG(null);
                    }}
                    disabled={actionLoading}
                  >
                    Cancel
                  </button>
                  <button 
                    className="action-btn block-btn" 
                    onClick={handleBlockPG}
                    disabled={actionLoading}
                  >
                    {actionLoading ? 'Processing...' : 'Confirm Block'}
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