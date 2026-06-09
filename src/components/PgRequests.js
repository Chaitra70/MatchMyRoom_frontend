import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Phone, MapPin, Calendar, 
  CheckCircle, XCircle, Loader, User,
  Building, Clock, ArrowLeft, RefreshCw,
  Mail, Calendar as CalendarIcon, MapPin as MapPinIcon, Users
} from "lucide-react";

export default function PgRequests() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [bookingRequests, setBookingRequests] = useState([]);
  const [ownerData, setOwnerData] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [updatingBookingId, setUpdatingBookingId] = useState(null);
  const [userDetailsMap, setUserDetailsMap] = useState({});
  const [loadingUsers, setLoadingUsers] = useState({});

  useEffect(() => {
    fetchOwnerBookings();
  }, []);

  const fetchOwnerBookings = async () => {
    try {
      setLoading(true);
      
      // Get owner phone from localStorage
      const ownerPhone = localStorage.getItem("pgOwnerPhone");
      
      if (!ownerPhone) {
        alert("Please login as PG Owner");
        navigate("/ownerlogin");
        return;
      }
      
      console.log("Fetching bookings for owner phone:", ownerPhone);
      
      // Fetch all PG owners data
      const response = await fetch("http://localhost:2006/api/all-pg-data");
      const result = await response.json();
      
      if (result.success) {
        // Find the owner with matching phone number
        const owner = result.data.find(owner => owner.phone === ownerPhone);
        
        if (owner) {
          setOwnerData(owner);
          
          // Extract booking requests
          const bookings = [];
          if (owner.bookingrequests) {
            Object.keys(owner.bookingrequests).forEach(key => {
              bookings.push({
                id: key,
                ...owner.bookingrequests[key]
              });
            });
            // Sort by createdAt descending (newest first)
            bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
          }
          
          setBookingRequests(bookings);
          console.log("Booking requests found:", bookings.length);
          
          // Fetch user details for each booking
          bookings.forEach(booking => {
            fetchUserDetails(booking.userPhone);
          });
        } else {
          alert("No owner found with this phone number");
          setBookingRequests([]);
        }
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      alert("Failed to fetch booking requests");
    } finally {
      setLoading(false);
    }
  };

  const fetchUserDetails = async (phone) => {
    // Skip if already fetched
    if (userDetailsMap[phone]) return;
    
    try {
      setLoadingUsers(prev => ({ ...prev, [phone]: true }));
      
      const response = await fetch(`http://localhost:2006/get-user?phone=${phone}`);
      const result = await response.json();
      
      if (result.success) {
        setUserDetailsMap(prev => ({
          ...prev,
          [phone]: result.user
        }));
        console.log(`User details fetched for ${phone}:`, result.user);
      } else {
        console.log(`User not found for phone: ${phone}`);
        setUserDetailsMap(prev => ({
          ...prev,
          [phone]: null
        }));
      }
    } catch (error) {
      console.error(`Error fetching user for phone ${phone}:`, error);
      setUserDetailsMap(prev => ({
        ...prev,
        [phone]: null
      }));
    } finally {
      setLoadingUsers(prev => ({ ...prev, [phone]: false }));
    }
  };

  const refreshBookings = async () => {
    setRefreshing(true);
    await fetchOwnerBookings();
    setRefreshing(false);
  };

  const updateBookingStatus = async (bookingId, status) => {
    try {
      setUpdating(true);
      setUpdatingBookingId(bookingId);
      
      console.log(`Updating booking ${bookingId} to status: ${status}`);
      
      const response = await fetch(`http://localhost:2006/api/booking-request/${bookingId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          status, 
          ownerId: ownerData?.id 
        })
      });
      
      const result = await response.json();
      
      if (result.success) {
        alert(`✅ Booking ${status === 'confirmed' ? 'confirmed' : 'cancelled'} successfully!`);
        // Refresh the bookings list
        await fetchOwnerBookings();
      } else {
        alert(result.error || "Failed to update status");
      }
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Network error. Please try again.");
    } finally {
      setUpdating(false);
      setUpdatingBookingId(null);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatUserDate = (dateString) => {
    if (!dateString) return "Not specified";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return '#FFC107';
      case 'confirmed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return '#777';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock size={14} />;
      case 'confirmed': return <CheckCircle size={14} />;
      case 'cancelled': return <XCircle size={14} />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="pg-requests-container">
        <div className="loading-container">
          <Loader size={40} className="spinning" />
          <p>Loading booking requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pg-requests-container">
      <div className="requests-content">
        {/* Header Section */}
        <div className="page-header">
          <button className="back-button" onClick={() => navigate("/pgownerdashboard")}>
            <ArrowLeft size={20} />
            Back to Dashboard
          </button>
          <div className="header-title">
            <h1>Booking Requests</h1>
            <p>Manage all booking requests for your PGs</p>
          </div>
          <button className="refresh-btn" onClick={refreshBookings} disabled={refreshing}>
            <RefreshCw size={18} className={refreshing ? 'spinning' : ''} />
            Refresh
          </button>
        </div>

        {/* Owner Info Card */}
        {ownerData && (
          <div className="owner-info-card">
            <User size={20} color="#ea8c47" />
            <div className="owner-info">
              <h3>{ownerData.fullName || ownerData.firstName}</h3>
              <p><Phone size={14} /> {ownerData.phone}</p>
              <p><Building size={14} /> {ownerData.area}, {ownerData.district}</p>
            </div>
            <div className="stats">
              <div className="stat">
                <span className="stat-number">{ownerData.totalPGs || 0}</span>
                <span className="stat-label">Total PGs</span>
              </div>
              <div className="stat">
                <span className="stat-number">{bookingRequests.length}</span>
                <span className="stat-label">Requests</span>
              </div>
              <div className="stat">
                <span className="stat-number">{bookingRequests.filter(b => b.bookingStatus === 'pending').length}</span>
                <span className="stat-label">Pending</span>
              </div>
            </div>
          </div>
        )}

        {/* Booking Requests List */}
        {bookingRequests.length === 0 ? (
          <div className="no-requests">
            <div className="no-requests-content">
              <Clock size={64} color="#ccc" />
              <h3>No Booking Requests</h3>
              <p>You haven't received any booking requests yet.</p>
              <p className="sub-text">When users book your PGs, you'll see them here.</p>
            </div>
          </div>
        ) : (
          <div className="requests-list">
            {bookingRequests.map((booking) => {
              const userDetails = userDetailsMap[booking.userPhone];
              const isLoadingUser = loadingUsers[booking.userPhone];
              const isThisUpdating = updating && updatingBookingId === booking.bookingId;
              
              return (
                <div key={booking.id} className="request-card">
                  <div className="request-header">
                    <div className="pg-info">
                      <h3>{booking.pgDetails.name}</h3>
                      <div className="pg-location">
                        <MapPin size={14} />
                        <span>{booking.pgDetails.area}, {booking.pgDetails.city}</span>
                      </div>
                    </div>
                    <div 
                      className="status-badge"
                      style={{ backgroundColor: getStatusColor(booking.bookingStatus) }}
                    >
                      {getStatusIcon(booking.bookingStatus)}
                      {booking.bookingStatus.toUpperCase()}
                    </div>
                  </div>

                  <div className="request-details">
                    <div className="details-grid">
                      <div className="detail-item">
                        <span style={{ fontSize: '16px' }}>₹</span>
                        <span>Rent: ₹{booking.pgDetails.rent}/month</span>
                      </div>
                      <div className="detail-item">
                        <Building size={16} />
                        <span>Type: {booking.pgDetails.pgType}</span>
                      </div>
                      <div className="detail-item">
                        <span className="food-icon">🍽️</span>
                        <span>Food: {booking.pgDetails.food}</span>
                      </div>
                      <div className="detail-item">
                        <Calendar size={16} />
                        <span>Requested: {formatDate(booking.bookingDate)}</span>
                      </div>
                    </div>

                    {/* User Details Section */}
                    <div className="user-details-section">
                      <h4>
                        <Users size={16} />
                        User Information
                      </h4>
                      
                      {isLoadingUser ? (
                        <div className="user-loading">
                          <Loader size={20} className="spinning" />
                          <span>Loading user details...</span>
                        </div>
                      ) : userDetails ? (
                        <div className="user-info-card">
                          <div className="user-info-row">
                            <User size={14} />
                            <span><strong>Name:</strong> {userDetails.name || 'Not provided'}</span>
                          </div>
                          <div className="user-info-row">
                            <Phone size={14} />
                            <span><strong>Phone:</strong> {userDetails.phone}</span>
                          </div>
                          {userDetails.email && (
                            <div className="user-info-row">
                              <Mail size={14} />
                              <span><strong>Email:</strong> {userDetails.email}</span>
                            </div>
                          )}
                          {userDetails.gender && (
                            <div className="user-info-row">
                              <Users size={14} />
                              <span><strong>Gender:</strong> {userDetails.gender}</span>
                            </div>
                          )}
                          {userDetails.dob && (
                            <div className="user-info-row">
                              <CalendarIcon size={14} />
                              <span><strong>Date of Birth:</strong> {formatUserDate(userDetails.dob)}</span>
                            </div>
                          )}
                          {userDetails.location && (
                            <div className="user-info-row">
                              <MapPinIcon size={14} />
                              <span><strong>Location:</strong> {userDetails.location}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="user-not-found">
                          <Phone size={14} />
                          <span>User details not available (Phone: {booking.userPhone})</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {booking.bookingStatus === 'pending' && (
                    <div className="action-buttons">
                      <button 
                        className="confirm-btn"
                        onClick={() => updateBookingStatus(booking.bookingId, 'confirmed')}
                        disabled={isThisUpdating}
                      >
                        {isThisUpdating ? (
                          <Loader size={18} className="spinning" />
                        ) : (
                          <CheckCircle size={18} />
                        )}
                        {isThisUpdating ? "Confirming..." : "Confirm Booking"}
                      </button>
                      <button 
                        className="cancel-btn"
                        onClick={() => updateBookingStatus(booking.bookingId, 'cancelled')}
                        disabled={isThisUpdating}
                      >
                        {isThisUpdating ? (
                          <Loader size={18} className="spinning" />
                        ) : (
                          <XCircle size={18} />
                        )}
                        {isThisUpdating ? "Cancelling..." : "Cancel Request"}
                      </button>
                    </div>
                  )}

                  {booking.bookingStatus === 'confirmed' && (
                    <div className="confirmed-message">
                      <CheckCircle size={16} />
                      <span>Booking confirmed! Contact the user at {booking.userPhone}</span>
                    </div>
                  )}

                  {booking.bookingStatus === 'cancelled' && (
                    <div className="cancelled-message">
                      <XCircle size={16} />
                      <span>This booking request has been cancelled</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <style>{`
        .pg-requests-container {
          min-height: 100vh;
          background: #f8f6ea;
          padding: 40px 20px;
        }

        .requests-content {
          max-width: 1200px;
          margin: 0 auto;
        }

        /* Header Styles */
        .page-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          flex-wrap: wrap;
          gap: 15px;
        }

        .back-button {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 8px 16px;
          background: white;
          border: 1px solid #edddd0;
          border-radius: 10px;
          color: #777;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s;
        }

        .back-button:hover {
          background: #ea8c47;
          color: white;
          border-color: #ea8c47;
          transform: translateX(-3px);
        }

        .header-title h1 {
          font-size: 28px;
          font-weight: 700;
          color: #1a0a00;
          margin-bottom: 5px;
        }

        .header-title p {
          color: #777;
          font-size: 14px;
        }

        .refresh-btn {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 20px;
          background: #ea8c47;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
        }

        .refresh-btn:hover:not(:disabled) {
          background: #d97c37;
          transform: translateY(-2px);
        }

        .refresh-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        /* Owner Info Card */
        .owner-info-card {
          background: white;
          border-radius: 16px;
          padding: 20px;
          margin-bottom: 30px;
          display: flex;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
          border: 1px solid #edddd0;
        }

        .owner-info {
          flex: 1;
        }

        .owner-info h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1a0a00;
          margin-bottom: 8px;
        }

        .owner-info p {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: #777;
          margin: 5px 0;
        }

        .stats {
          display: flex;
          gap: 30px;
        }

        .stat {
          text-align: center;
        }

        .stat-number {
          display: block;
          font-size: 24px;
          font-weight: 700;
          color: #ea8c47;
        }

        .stat-label {
          font-size: 12px;
          color: #777;
        }

        /* Requests List */
        .requests-list {
          display: grid;
          gap: 20px;
        }

        .request-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #edddd0;
          transition: all 0.3s;
        }

        .request-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }

        .request-header {
          padding: 20px;
          background: #fafaf5;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          border-bottom: 1px solid #edddd0;
        }

        .pg-info h3 {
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

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 5px 12px;
          border-radius: 20px;
          color: white;
          font-size: 12px;
          font-weight: 600;
        }

        .request-details {
          padding: 20px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
          margin-bottom: 20px;
          padding-bottom: 20px;
          border-bottom: 1px solid #edddd0;
        }

        .detail-item {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          color: #555;
        }

        .food-icon {
          font-size: 16px;
        }

        /* User Details Section */
        .user-details-section {
          margin-top: 10px;
        }

        .user-details-section h4 {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 16px;
          font-weight: 600;
          color: #1a0a00;
          margin-bottom: 15px;
        }

        .user-info-card {
          background: #f8f6ea;
          border-radius: 12px;
          padding: 15px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 12px;
        }

        .user-info-row {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          color: #555;
        }

        .user-info-row strong {
          color: #1a0a00;
          font-weight: 600;
        }

        .user-loading {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 15px;
          background: #f8f6ea;
          border-radius: 12px;
          color: #777;
        }

        .user-not-found {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 15px;
          background: #fff3e0;
          border-radius: 12px;
          color: #ea8c47;
          font-size: 14px;
        }

        .action-buttons {
          display: flex;
          gap: 15px;
          padding: 0 20px 20px 20px;
        }

        .confirm-btn, .cancel-btn {
          flex: 1;
          padding: 12px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 600;
          transition: all 0.3s;
        }

        .confirm-btn {
          background: #4CAF50;
          color: white;
        }

        .confirm-btn:hover:not(:disabled) {
          background: #45a049;
          transform: translateY(-2px);
        }

        .cancel-btn {
          background: #F44336;
          color: white;
        }

        .cancel-btn:hover:not(:disabled) {
          background: #d32f2f;
          transform: translateY(-2px);
        }

        .confirm-btn:disabled, .cancel-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .confirmed-message, .cancelled-message {
          padding: 15px 20px;
          margin: 0 20px 20px 20px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
        }

        .confirmed-message {
          background: #e8f5e9;
          color: #2e7d32;
        }

        .cancelled-message {
          background: #ffebee;
          color: #c62828;
        }

        /* Loading & No Data States */
        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          min-height: 400px;
        }

        .no-requests {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 400px;
        }

        .no-requests-content {
          text-align: center;
          padding: 60px;
          background: white;
          border-radius: 16px;
          max-width: 500px;
        }

        .no-requests-content h3 {
          font-size: 20px;
          color: #1a0a00;
          margin: 20px 0 10px;
        }

        .no-requests-content p {
          color: #777;
          margin: 5px 0;
        }

        .sub-text {
          font-size: 13px;
          color: #999;
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .requests-content {
            padding: 20px;
          }
          .page-header {
            flex-direction: column;
            align-items: stretch;
          }
          .owner-info-card {
            flex-direction: column;
            text-align: center;
          }
          .stats {
            justify-content: center;
          }
          .details-grid {
            grid-template-columns: 1fr;
          }
          .user-info-card {
            grid-template-columns: 1fr;
          }
          .action-buttons {
            flex-direction: column;
          }
        }
      `}</style>
    </div>
  );
}