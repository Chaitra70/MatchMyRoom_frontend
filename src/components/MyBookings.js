import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from "./Header";
import Footer from "./Footer";
import Sidebar from "./Sidebar";
import {
  Phone, MapPin, IndianRupee , Calendar, 
  CheckCircle, XCircle, Loader, User,
  Building, Clock, ArrowLeft, RefreshCw,
  Home, Bookmark, Star, AlertCircle,Mail
} from "lucide-react";

export default function MyBookings() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [myBookings, setMyBookings] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [userPhone, setUserPhone] = useState(null);

  useEffect(() => {
    fetchUserBookings();
  }, []);

  const fetchUserBookings = async () => {
    try {
      setLoading(true);
      
      // Get user phone from localStorage
      const phone = localStorage.getItem("userPhone");
      
      if (!phone) {
        alert("Please login to view your bookings");
        navigate("/login");
        return;
      }
      
      setUserPhone(phone);
      console.log("Fetching bookings for user phone:", phone);
      
      // Fetch all PG owners data
      const response = await fetch("http://localhost:2006/api/all-pg-data");
      const result = await response.json();
      
      if (result.success) {
        const allBookings = [];
        
        // Loop through all owners to find bookings with matching user phone
        result.data.forEach(owner => {
          if (owner.bookingrequests) {
            Object.keys(owner.bookingrequests).forEach(key => {
              const booking = owner.bookingrequests[key];
              
              // Check if booking belongs to this user
              if (booking.userPhone === phone) {
                allBookings.push({
                  id: key,
                  ...booking,
                  ownerName: owner.fullName || owner.firstName,
                  ownerPhone: owner.phone,
                  ownerEmail: owner.email,
                  ownerArea: owner.area
                });
              }
            });
          }
        });
        
        // Sort by createdAt descending (newest first)
        allBookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        setMyBookings(allBookings);
        console.log("My bookings found:", allBookings.length);
      }
    } catch (error) {
      console.error("Error fetching bookings:", error);
      alert("Failed to fetch your bookings");
    } finally {
      setLoading(false);
    }
  };

  const refreshBookings = async () => {
    setRefreshing(true);
    await fetchUserBookings();
    setRefreshing(false);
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

  const getStatusColor = (status) => {
    switch(status) {
      case 'pending': return '#FFC107';
      case 'confirmed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      case 'completed': return '#2196F3';
      default: return '#777';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending': return <Clock size={14} />;
      case 'confirmed': return <CheckCircle size={14} />;
      case 'cancelled': return <XCircle size={14} />;
      case 'completed': return <Star size={14} />;
      default: return null;
    }
  };

  const getStatusMessage = (status) => {
    switch(status) {
      case 'pending': return "Your booking request is pending. The owner will review it shortly.";
      case 'confirmed': return "Booking confirmed! You can contact the owner for details.";
      case 'cancelled': return "This booking has been cancelled.";
      case 'completed': return "Booking completed. Thank you for choosing us!";
      default: return "Status unknown";
    }
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="my-bookings-page">
          <div className="main-layout">
            <Sidebar />
            <div className="loading-container">
              <Loader size={40} className="spinning" />
              <p>Loading your bookings...</p>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <div className="my-bookings-page">
        <Header />
        
        <div className="main-layout">
          <Sidebar />

          <div className="bookings-content">
            {/* Header Section */}
            <div className="page-header">
              <button className="back-button" onClick={() => navigate("/")}>
                <ArrowLeft size={20} />
                Back to Home
              </button>
              <div className="header-title">
                <h1>My Bookings</h1>
                <p>View and manage all your PG booking requests</p>
              </div>
              <button className="refresh-btn" onClick={refreshBookings} disabled={refreshing}>
                <RefreshCw size={18} className={refreshing ? 'spinning' : ''} />
                Refresh
              </button>
            </div>

            {/* User Info Card */}
            <div className="user-info-card">
              <User size={24} color="#ea8c47" />
              <div className="user-info">
                <h3>Your Bookings</h3>
                <p><Phone size={14} /> {userPhone}</p>
                <p><Bookmark size={14} /> Total Bookings: {myBookings.length}</p>
              </div>
              <div className="stats">
                <div className="stat">
                  <span className="stat-number">{myBookings.filter(b => b.bookingStatus === 'pending').length}</span>
                  <span className="stat-label">Pending</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{myBookings.filter(b => b.bookingStatus === 'confirmed').length}</span>
                  <span className="stat-label">Confirmed</span>
                </div>
                <div className="stat">
                  <span className="stat-number">{myBookings.filter(b => b.bookingStatus === 'cancelled').length}</span>
                  <span className="stat-label">Cancelled</span>
                </div>
              </div>
            </div>

            {/* Bookings List */}
            {myBookings.length === 0 ? (
              <div className="no-bookings">
                <div className="no-bookings-content">
                  <Home size={64} color="#ccc" />
                  <h3>No Bookings Found</h3>
                  <p>You haven't made any PG booking requests yet.</p>
                  <button className="browse-btn" onClick={() => navigate("/")}>
                    Browse PGs
                  </button>
                </div>
              </div>
            ) : (
              <div className="bookings-list">
                {myBookings.map((booking) => (
                  <div key={booking.id} className="booking-card">
                    <div className="booking-header">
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

                    <div className="booking-details">
                      <div className="details-grid">
                        <div className="detail-item">
                          <IndianRupee  size={16} />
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
                          <span>Booked on: {formatDate(booking.bookingDate)}</span>
                        </div>
                      </div>

                      {/* Owner Information */}
                      <div className="owner-section">
                        <h4>
                          <User size={14} />
                          Owner Information
                        </h4>
                        <div className="owner-info">
                          <div className="owner-row">
                            <User size={12} />
                            <span><strong>Name:</strong> {booking.ownerName}</span>
                          </div>
                          <div className="owner-row">
                            <Phone size={12} />
                            <span><strong>Phone:</strong> {booking.ownerPhone}</span>
                          </div>
                          {booking.ownerEmail && (
                            <div className="owner-row">
                              <Mail size={12} />
                              <span><strong>Email:</strong> {booking.ownerEmail}</span>
                            </div>
                          )}
                          <div className="owner-row">
                            <MapPin size={12} />
                            <span><strong>Location:</strong> {booking.ownerArea}</span>
                          </div>
                        </div>
                      </div>

                      {/* Status Message */}
                      <div className={`status-message ${booking.bookingStatus}`}>
                        {getStatusIcon(booking.bookingStatus)}
                        <span>{getStatusMessage(booking.bookingStatus)}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {booking.bookingStatus === 'pending' && (
                      <div className="action-buttons">
                        <button 
                          className="cancel-btn"
                          onClick={() => {
                            if (window.confirm("Are you sure you want to cancel this booking request?")) {
                              // Here you can add API call to cancel booking
                              alert("Cancellation feature coming soon!");
                            }
                          }}
                        >
                          <XCircle size={18} />
                          Cancel Request
                        </button>
                      </div>
                    )}

                    {booking.bookingStatus === 'confirmed' && (
                      <div className="contact-owner-btn">
                        <a href={`tel:${booking.ownerPhone}`} className="call-btn">
                          <Phone size={18} />
                          Contact Owner
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <Footer />
      </div>

      <style>{`
        .my-bookings-page {
          min-height: 100vh;
          background: #f8f6ea;
          padding-top: 80px;
        }

        .main-layout {
          display: flex;
          flex: 1;
        }

        .bookings-content {
          flex: 1;
          padding: 30px;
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

        /* User Info Card */
        .user-info-card {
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

        .user-info {
          flex: 1;
        }

        .user-info h3 {
          font-size: 18px;
          font-weight: 600;
          color: #1a0a00;
          margin-bottom: 8px;
        }

        .user-info p {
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

        /* Bookings List */
        .bookings-list {
          display: grid;
          gap: 20px;
        }

        .booking-card {
          background: white;
          border-radius: 16px;
          overflow: hidden;
          border: 1px solid #edddd0;
          transition: all 0.3s;
        }

        .booking-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }

        .booking-header {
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

        .booking-details {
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

        /* Owner Section */
        .owner-section {
          margin-bottom: 20px;
        }

        .owner-section h4 {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
          color: #1a0a00;
          margin-bottom: 12px;
        }

        .owner-info {
          background: #f8f6ea;
          border-radius: 12px;
          padding: 12px;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 10px;
        }

        .owner-row {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: #555;
        }

        .owner-row strong {
          color: #1a0a00;
        }

        /* Status Message */
        .status-message {
          padding: 12px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          margin-top: 15px;
        }

        .status-message.pending {
          background: #fff8e7;
          color: #ff9800;
        }

        .status-message.confirmed {
          background: #e8f5e9;
          color: #4caf50;
        }

        .status-message.cancelled {
          background: #ffebee;
          color: #f44336;
        }

        .status-message.completed {
          background: #e3f2fd;
          color: #2196f3;
        }

        /* Action Buttons */
        .action-buttons {
          padding: 0 20px 20px 20px;
        }

        .cancel-btn {
          width: 100%;
          padding: 12px;
          background: #F44336;
          color: white;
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

        .cancel-btn:hover {
          background: #d32f2f;
          transform: translateY(-2px);
        }

        .contact-owner-btn {
          padding: 0 20px 20px 20px;
        }

        .call-btn {
          width: 100%;
          padding: 12px;
          background: #4CAF50;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 600;
          text-decoration: none;
          transition: all 0.3s;
        }

        .call-btn:hover {
          background: #45a049;
          transform: translateY(-2px);
        }

        .browse-btn {
          margin-top: 20px;
          padding: 12px 30px;
          background: #ea8c47;
          color: white;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          font-weight: 600;
          transition: all 0.3s;
        }

        .browse-btn:hover {
          background: #d97c37;
          transform: translateY(-2px);
        }

        /* Loading & No Data States */
        .loading-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 20px;
          min-height: 400px;
        }

        .no-bookings {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 400px;
        }

        .no-bookings-content {
          text-align: center;
          padding: 60px;
          background: white;
          border-radius: 16px;
          max-width: 500px;
        }

        .no-bookings-content h3 {
          font-size: 20px;
          color: #1a0a00;
          margin: 20px 0 10px;
        }

        .no-bookings-content p {
          color: #777;
          margin: 5px 0;
        }

        .spinning {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .bookings-content {
            padding: 20px;
          }
          .page-header {
            flex-direction: column;
            align-items: stretch;
          }
          .user-info-card {
            flex-direction: column;
            text-align: center;
          }
          .stats {
            justify-content: center;
          }
          .details-grid {
            grid-template-columns: 1fr;
          }
          .owner-info {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </>
  );
}