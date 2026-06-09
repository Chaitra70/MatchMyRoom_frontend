import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Home, MapPin, Users, Calendar, Clock, 
  Coffee, Filter, Heart, Loader, Send, CheckCircle, XCircle, Clock as ClockIcon
} from "lucide-react";

export default function FindRoommate() {
  const navigate = useNavigate();
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [savedItems, setSavedItems] = useState([]);
  const [roommateListings, setRoommateListings] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userPhone, setUserPhone] = useState("");
  const [requestStatus, setRequestStatus] = useState({});
  const [sendingRequest, setSendingRequest] = useState({});
  const [currentUserData, setCurrentUserData] = useState(null);

  useEffect(() => {
    // Get logged-in user's phone
    const phone = localStorage.getItem("userPhone");
    
    if (!phone) {
      navigate("/login");
      return;
    }
    
    setUserPhone(phone);
    fetchAllUsersAndData(phone);
  }, [navigate]);

  const fetchAllUsersAndData = async (phone) => {
    try {
      setLoading(true);
      
      // Fetch all users first
      const usersResponse = await fetch("http://localhost:2006/get-all-users");
      const usersData = await usersResponse.json();
      
      if (!usersData.success) {
        throw new Error("Failed to fetch users data");
      }
      
      setAllUsers(usersData.users);
      
      // Find current user
      const currentUser = usersData.users.find(user => user.phone === phone);
      
      if (!currentUser) {
        setError("User not found");
        setLoading(false);
        return;
      }
      
      setCurrentUserData(currentUser);
      
      // Fetch roommate details
      await fetchRoommateDetails(phone, currentUser, usersData.users);
      
    } catch (err) {
      console.error("Error fetching data:", err);
      setError("Server error. Please try again.");
      setLoading(false);
    }
  };

  const fetchRoommateDetails = async (excludePhone, currentUser, allUsersList) => {
    try {
      const response = await fetch(`http://localhost:2006/get-all-roommate-details?excludePhone=${encodeURIComponent(excludePhone)}`);
      
      if (!response.ok) {
        throw new Error("Failed to fetch data");
      }
      
      const data = await response.json();
      
      if (data.success) {
        // Enhance roommate listings with user data from allUsers
        const enhancedListings = data.roommateDetails.map(listing => {
          const userInfo = allUsersList.find(user => user.userId === listing.userId || user.phone === listing.phone);
          return {
            ...listing,
            userInfo: userInfo || listing.userInfo
          };
        });
        
        setRoommateListings(enhancedListings);
        // Check request statuses for all listings
        checkRequestStatuses(enhancedListings, currentUser, allUsersList);
      } else {
        setError(data.message || "Failed to load roommate details");
      }
    } catch (err) {
      console.error("Error fetching roommate details:", err);
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const checkRequestStatuses = (listings, currentUser, allUsersList) => {
    if (!currentUser?.userId) return;
    
    const statusMap = {};
    
    // 1. Check requests sent by current user (sentRequests)
    if (currentUser.sentRequests) {
      Object.values(currentUser.sentRequests).forEach(request => {
        const recipientId = request.recipientId;
        
        if (recipientId) {
          const matchedListing = listings.find(listing => listing.userId === recipientId);
          
          if (matchedListing) {
            const recipientUser = allUsersList.find(user => user.userId === recipientId);
            
            statusMap[matchedListing.userId] = {
              status: request.status || 'pending',
              requestId: request.requestId,
              createdAt: request.createdAt,
              updatedAt: request.updatedAt,
              recipientPhone: recipientUser?.phone || matchedListing.userInfo?.phone || matchedListing.phone,
              recipientName: recipientUser?.name || matchedListing.userInfo?.name || matchedListing.name,
              type: 'sent'
            };
          }
        }
      });
    }
    
    // 2. Check requests where current user is the recipient (roommateRequests in other users)
    // This is crucial - we need to check if any other user has sent a request to current user
    // But for showing status on roommate listings, we need to check if current user has sent requests to others
    // Actually, for the "Find Roommate" page, we need to show status for requests sent BY current user
    // So we should also check in the recipient's data for requests sent by current user
    allUsersList.forEach(user => {
      if (user.userId !== currentUser.userId && user.roommateRequests) {
        Object.values(user.roommateRequests).forEach(request => {
          // Check if this request was sent by the current user
          if (request.requesterId === currentUser.userId) {
            // This is a request sent by current user to this user
            const matchedListing = listings.find(listing => listing.userId === user.userId);
            
            if (matchedListing && !statusMap[matchedListing.userId]) {
              statusMap[matchedListing.userId] = {
                status: request.status || 'pending',
                requestId: request.requestId,
                createdAt: request.createdAt,
                updatedAt: request.updatedAt,
                recipientPhone: user.phone,
                recipientName: user.name,
                type: 'sent'
              };
            }
          }
        });
      }
    });
    
    setRequestStatus(statusMap);
  };

  const handleSendRequest = async (recipientId, recipientName, recipientPhone) => {
    // Check if request already exists in the current state
    if (requestStatus[recipientId]) {
      const existingRequest = requestStatus[recipientId];
      const statusText = existingRequest.status === 'pending' ? 'pending' : 
                         existingRequest.status === 'accepted' ? 'accepted' : 'rejected';
      alert(`You have already sent a request to ${recipientName}. Status: ${statusText}`);
      return;
    }
    
    // Check if we're already sending a request to this user
    if (sendingRequest[recipientId]) {
      return;
    }
    
    try {
      const requesterPhone = localStorage.getItem("userPhone");
      
      if (!requesterPhone) {
        alert("Please login to send requests");
        navigate("/login");
        return;
      }
      
      if (!recipientId) {
        alert("Unable to send request: Missing recipient information");
        return;
      }
      
      const requestData = {
        requesterPhone: requesterPhone,
        recipientId: recipientId,
        recipientPhone: recipientPhone,
        recipientName: recipientName
      };
      
      // Set sending state for this specific recipient
      setSendingRequest(prev => ({ ...prev, [recipientId]: true }));
      
      const response = await fetch("http://localhost:2006/send-roommate-request", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData)
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update local status immediately
        setRequestStatus(prev => ({
          ...prev,
          [recipientId]: {
            status: 'pending',
            requestId: data.requestId,
            createdAt: new Date().toISOString(),
            recipientPhone: recipientPhone,
            recipientName: recipientName,
            type: 'sent'
          }
        }));
        
        alert(`✨ Request sent to ${recipientName || "user"}!`);
        
        // Refresh all users data to get updated requests
        const refreshResponse = await fetch("http://localhost:2006/get-all-users");
        const refreshData = await refreshResponse.json();
        
        if (refreshData.success) {
          setAllUsers(refreshData.users);
          const updatedCurrentUser = refreshData.users.find(user => user.phone === requesterPhone);
          if (updatedCurrentUser) {
            setCurrentUserData(updatedCurrentUser);
            // Re-check statuses with updated data
            checkRequestStatuses(roommateListings, updatedCurrentUser, refreshData.users);
          }
        }
      } else {
        throw new Error(data.message || "Failed to send request");
      }
    } catch (error) {
      console.error("Error sending request:", error);
      alert("Failed to send request. Please try again.");
    } finally {
      // Clear sending state for this recipient
      setSendingRequest(prev => ({ ...prev, [recipientId]: false }));
    }
  };

  const getStatusBadge = (status, type = 'sent') => {
    if (type === 'incoming') {
      switch (status) {
        case 'pending':
          return {
            icon: <ClockIcon size={14} />,
            text: 'Request Received',
            color: '#F59E0B',
            bg: '#FFF3E0',
            buttonText: 'Request Received',
            buttonStyle: { background: '#F59E0B', cursor: 'default' }
          };
        case 'accepted':
          return {
            icon: <CheckCircle size={14} />,
            text: 'Request Accepted',
            color: '#4CAF50',
            bg: '#E8F5E9',
            buttonText: 'Request Accepted ✓',
            buttonStyle: { background: '#4CAF50', cursor: 'default' }
          };
        case 'rejected':
          return {
            icon: <XCircle size={14} />,
            text: 'Request Rejected',
            color: '#F44336',
            bg: '#FFEBEE',
            buttonText: 'Request Rejected',
            buttonStyle: { background: '#F44336', cursor: 'default' }
          };
        default:
          return {
            icon: null,
            text: 'Unknown',
            color: '#9E9E9E',
            bg: '#F5F5F5',
            buttonText: 'Unknown',
            buttonStyle: { background: '#9E9E9E', cursor: 'default' }
          };
      }
    }
    
    switch (status) {
      case 'pending':
        return {
          icon: <ClockIcon size={14} />,
          text: 'Pending',
          color: '#F59E0B',
          bg: '#FFF3E0',
          buttonText: 'Request Pending',
          buttonStyle: { background: '#F59E0B', cursor: 'default' }
        };
      case 'accepted':
        return {
          icon: <CheckCircle size={14} />,
          text: 'Accepted ✓',
          color: '#4CAF50',
          bg: '#E8F5E9',
          buttonText: 'Request Accepted ✓',
          buttonStyle: { background: '#4CAF50', cursor: 'default' }
        };
      case 'rejected':
        return {
          icon: <XCircle size={14} />,
          text: 'Rejected ✗',
          color: '#F44336',
          bg: '#FFEBEE',
          buttonText: 'Request Rejected',
          buttonStyle: { background: '#F44336', cursor: 'default' }
        };
      default:
        return {
          icon: null,
          text: 'Unknown',
          color: '#9E9E9E',
          bg: '#F5F5F5',
          buttonText: 'Unknown',
          buttonStyle: { background: '#9E9E9E', cursor: 'default' }
        };
    }
  };

  // Filter listings based on selected filter
  const filteredListings = roommateListings.filter(listing => {
    if (selectedFilter === "all") return true;
    if (selectedFilter === "male") return listing.gender?.toLowerCase() === "male";
    if (selectedFilter === "female") return listing.gender?.toLowerCase() === "female";
    if (selectedFilter === "veg") return listing.foodPreference?.toLowerCase() === "vegetarian";
    return true;
  });

  if (loading) {
    return (
      <div className="find-roommate-page">
        <div style={{ 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center", 
          height: "80vh",
          flexDirection: "column",
          gap: "20px"
        }}>
          <Loader size={40} className="loader" color="#ea8c47" />
          <p style={{ color: "#777" }}>Loading roommate listings...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="find-roommate-page">
        <div style={{ 
          display: "flex", 
          justifyContent: "center", 
          alignItems: "center", 
          height: "80vh",
          flexDirection: "column",
          gap: "20px",
          textAlign: "center"
        }}>
          <div style={{ 
            background: "white", 
            padding: "40px", 
            borderRadius: "20px",
            boxShadow: "0 22px 40px rgba(0,0,0,0.35)"
          }}>
            <h3 style={{ color: "#ef4444", marginBottom: "10px" }}>Error</h3>
            <p style={{ color: "#777", marginBottom: "20px" }}>{error}</p>
            <button 
              onClick={() => fetchAllUsersAndData(userPhone)}
              style={{
                padding: "10px 20px",
                background: "#ea8c47",
                color: "white",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer"
              }}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="find-roommate-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .find-roommate-page {
          min-height: 100vh;
          background: #f8f6ea;
          font-family: 'DM Sans', sans-serif;
          padding: 30px;
        }

        .container {
          max-width: 1400px;
          margin: 0 auto;
        }

        .page-header {
          margin-bottom: 30px;
        }

        .page-header h1 {
          font-size: 32px;
          font-weight: 700;
          color: #1a0a00;
          margin-bottom: 10px;
        }

        .page-header p {
          color: #777;
          font-size: 16px;
        }

        .filter-section {
          background: white;
          border-radius: 20px;
          padding: 20px;
          margin-bottom: 30px;
          box-shadow: 0 10px 30px rgba(0,0,0,0.05);
          border: 1px solid #edddd0;
        }

        .filter-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .filter-header h3 {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1a0a00;
        }

        .filter-buttons {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .filter-btn {
          padding: 8px 16px;
          background: #f8f6ea;
          border: 1px solid #edddd0;
          border-radius: 30px;
          color: #777;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .filter-btn:hover {
          background: #ea8c47;
          color: white;
          border-color: #ea8c47;
        }

        .filter-btn.active {
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          color: white;
          border-color: #ea8c47;
        }

        .roommate-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
          gap: 25px;
        }

        .roommate-card {
          background: white;
          border-radius: 24px;
          overflow: hidden;
          box-shadow: 0 15px 35px rgba(0,0,0,0.1);
          transition: all 0.3s ease;
          border: 1px solid #edddd0;
          animation: fadeIn 0.5s ease;
        }

        .roommate-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(234,140,71,0.15);
          border-color: #ea8c47;
        }

        .card-header {
          height: 180px;
          background: linear-gradient(135deg, #2d1a0c, #1a0a00);
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          overflow: hidden;
        }

        .card-header::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-image: 
            linear-gradient(45deg, rgba(234,140,71,0.1) 25%, transparent 25%),
            linear-gradient(-45deg, rgba(234,140,71,0.1) 25%, transparent 25%);
          background-size: 30px 30px;
        }

        .header-content {
          position: relative;
          z-index: 2;
          text-align: center;
        }

        .header-content h2 {
          font-size: 28px;
          font-weight: 700;
          margin-bottom: 5px;
        }

        .header-content p {
          color: rgba(255,255,255,0.8);
          font-size: 14px;
        }

        .card-content {
          padding: 20px;
        }

        .view-section {
          margin-bottom: 20px;
        }

        .view-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1a0a00;
          font-weight: 600;
          margin-bottom: 10px;
        }

        .view-title svg {
          color: #ea8c47;
        }

        .view-desc {
          color: #555;
          font-size: 14px;
          line-height: 1.6;
          padding-left: 25px;
        }

        .materials-section {
          margin-bottom: 20px;
        }

        .materials-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1a0a00;
          font-weight: 600;
          margin-bottom: 10px;
        }

        .materials-badge {
          display: inline-block;
          padding: 5px 12px;
          background: #f8f6ea;
          border-radius: 20px;
          font-size: 13px;
          color: #555;
          margin-right: 8px;
          margin-bottom: 8px;
          border: 1px solid #edddd0;
        }

        .method-section {
          background: #f8f6ea;
          border-radius: 16px;
          padding: 15px;
          margin-bottom: 20px;
        }

        .method-header {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1a0a00;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .method-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .method-item {
          background: white;
          border-radius: 10px;
          padding: 10px;
          border: 1px solid #edddd0;
        }

        .method-label {
          font-size: 12px;
          color: #777;
          margin-bottom: 4px;
        }

        .method-value {
          font-weight: 600;
          color: #1a0a00;
        }

        .floorplan-section {
          margin-bottom: 20px;
        }

        .floorplan-header {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #1a0a00;
          font-weight: 600;
          margin-bottom: 12px;
        }

        .floorplan-items {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .floorplan-item {
          background: #f8f6ea;
          border: 1px solid #edddd0;
          border-radius: 30px;
          padding: 8px 15px;
          font-size: 13px;
          color: #555;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .floorplan-item::before {
          content: "•";
          color: #ea8c47;
          font-weight: bold;
        }

        .info-icons {
          display: flex;
          gap: 15px;
          margin-top: 15px;
          padding-top: 15px;
          border-top: 1px solid #edddd0;
        }

        .info-icon-item {
          display: flex;
          align-items: center;
          gap: 5px;
          font-size: 12px;
          color: #777;
        }

        .info-icon-item svg {
          color: #ea8c47;
          width: 16px;
        }

        .request-status {
          margin-top: 12px;
          padding: 12px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
        }

        .phone-number {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          color: #4CAF50;
          font-weight: 500;
        }

        .action-buttons {
          display: flex;
          gap: 10px;
          margin-top: 15px;
        }

        .request-btn {
          flex: 1;
          padding: 14px;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 15px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: all 0.3s ease;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          color: white;
        }

        .request-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 20px rgba(231,109,19,0.3);
        }

        .request-btn:disabled {
          opacity: 0.8;
          cursor: not-allowed;
          transform: none;
        }

        .loader {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (max-width: 768px) {
          .find-roommate-page {
            padding: 15px;
          }
          
          .roommate-grid {
            grid-template-columns: 1fr;
          }
          
          .filter-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 15px;
          }
        }
      `}</style>

      <div className="container">
        <div className="page-header">
          <h1>Find Your Perfect Roommate</h1>
          <p>Browse through potential roommates that match your preferences</p>
        </div>

        <div className="filter-section">
          <div className="filter-header">
            <h3>
              <Filter size={20} color="#ea8c47" />
              Filter Options
            </h3>
            <div className="filter-buttons">
              <button 
                className={`filter-btn ${selectedFilter === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedFilter('all')}
              >
                All
              </button>
              <button 
                className={`filter-btn ${selectedFilter === 'male' ? 'active' : ''}`}
                onClick={() => setSelectedFilter('male')}
              >
                Male
              </button>
              <button 
                className={`filter-btn ${selectedFilter === 'female' ? 'active' : ''}`}
                onClick={() => setSelectedFilter('female')}
              >
                Female
              </button>
              <button 
                className={`filter-btn ${selectedFilter === 'veg' ? 'active' : ''}`}
                onClick={() => setSelectedFilter('veg')}
              >
                Vegetarian
              </button>
            </div>
          </div>
        </div>

        {filteredListings.length === 0 ? (
          <div style={{ textAlign: "center", padding: "50px", background: "white", borderRadius: "20px" }}>
            <Users size={50} color="#ea8c47" />
            <h3 style={{ marginTop: "20px", color: "#1a0a00" }}>No Roommate Listings Found</h3>
            <p style={{ color: "#777", marginTop: "10px" }}>
              Be the first to add your roommate details!
            </p>
          </div>
        ) : (
          <div className="roommate-grid">
            {filteredListings.map((roommate) => {
              const requestInfo = requestStatus[roommate.userId];
              const statusBadge = requestInfo ? getStatusBadge(requestInfo.status, requestInfo.type) : null;
              const isSending = sendingRequest[roommate.userId];
              
              return (
                <div key={roommate.roommateDetailId} className="roommate-card">
                  <div className="card-header">
                    <div className="header-content">
                      <h2>{roommate.userInfo?.name?.charAt(0) || roommate.name?.charAt(0) || "U"}</h2>
                      <p>{roommate.occupation || "Not specified"}</p>
                    </div>
                  </div>

                  <div className="card-content">
                    <div className="view-section">
                      <div className="view-title">
                        <Home size={16} />
                        View
                      </div>
                      <div className="view-desc">
                        {roommate.roomType || "Not specified"} • {roommate.location || roommate.userInfo?.location || "Location not specified"}
                      </div>
                    </div>

                    <div className="materials-section">
                      <div className="materials-title">
                        <Users size={16} />
                        About
                      </div>
                      <div>
                        <span className="materials-badge">{roommate.userInfo?.name || roommate.name}</span>
                        <span className="materials-badge">{roommate.age} years</span>
                        <span className="materials-badge">{roommate.gender || roommate.userInfo?.gender}</span>
                      </div>
                    </div>

                    <div className="method-section">
                      <div className="method-header">
                        <Coffee size={16} />
                        Lifestyle & Habits
                      </div>
                      <div className="method-grid">
                        <div className="method-item">
                          <div className="method-label">Food</div>
                          <div className="method-value">{roommate.foodPreference || "Any"}</div>
                        </div>
                        <div className="method-item">
                          <div className="method-label">Sleep</div>
                          <div className="method-value">{roommate.sleepHabit?.split(' ')[0] || "Flexible"}</div>
                        </div>
                        <div className="method-item">
                          <div className="method-label">Study</div>
                          <div className="method-value">{roommate.studyHabit?.split(' ')[0] || "Any"}</div>
                        </div>
                        <div className="method-item">
                          <div className="method-label">Lifestyle</div>
                          <div className="method-value">{roommate.lifestyle?.split(' ')[0] || "Moderate"}</div>
                        </div>
                      </div>
                    </div>

                    <div className="floorplan-section">
                      <div className="floorplan-header">
                        <MapPin size={16} />
                        Budget & Preferences
                      </div>
                      <div className="floorplan-items">
                        <span className="floorplan-item">💰 {roommate.budget ? `₹${roommate.budget}` : "Negotiable"}</span>
                        <span className="floorplan-item">🏠 {roommate.roomType || "Any"}</span>
                        <span className="floorplan-item">📅 {roommate.createdAt ? new Date(roommate.createdAt).toLocaleDateString() : "New"}</span>
                      </div>
                    </div>

                    <div className="info-icons">
                      <div className="info-icon-item">
                        <Calendar size={14} />
                        {roommate.createdAt ? new Date(roommate.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : "New"}
                      </div>
                      <div className="info-icon-item">
                        <Users size={14} />
                        {roommate.gender || roommate.userInfo?.gender || "Any"}
                      </div>
                      <div className="info-icon-item">
                        <Clock size={14} />
                        {roommate.age || "?"} yrs
                      </div>
                    </div>

                    {/* Show Request Status if exists */}
                    {requestInfo && (
                      <div className="request-status" style={{ backgroundColor: statusBadge?.bg || '#F5F5F5' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                          {/* Show phone number only if status is accepted */}
                          {requestInfo.status === 'accepted' && (
                            <div className="phone-number">
                              📞 {requestInfo.recipientPhone}
                            </div>
                          )}
                          {requestInfo.status === 'accepted' && (
                            <span style={{ fontSize: '12px', color: '#4CAF50', fontWeight: '500' }}>
                              ✓ Connected
                            </span>
                          )}
                        </div>
                        <div className="status-badge" style={{ backgroundColor: statusBadge?.bg, color: statusBadge?.color }}>
                          {statusBadge?.icon}
                          <span>{statusBadge?.text}</span>
                        </div>
                      </div>
                    )}

                    {/* Send Request Button - Disabled if request exists (pending, accepted, or rejected) */}
                    <div className="action-buttons">
                      {!requestInfo ? (
                        <button 
                          className="request-btn"
                          onClick={() => handleSendRequest(
                            roommate.userId, 
                            roommate.userInfo?.name || roommate.name || "User",
                            roommate.userInfo?.phone || roommate.phone
                          )}
                          disabled={isSending}
                        >
                          <Send size={16} />
                          {isSending ? 'Sending...' : 'Send Request'}
                        </button>
                      ) : (
                        <button 
                          className="request-btn" 
                          disabled={true}
                          style={statusBadge?.buttonStyle || { background: '#9E9E9E', cursor: 'not-allowed' }}
                        >
                          {statusBadge?.icon}
                          {statusBadge?.buttonText || `${requestInfo.status.charAt(0).toUpperCase() + requestInfo.status.slice(1)}`}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}