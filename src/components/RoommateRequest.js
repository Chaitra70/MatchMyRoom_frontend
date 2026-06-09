import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Check, X, Clock, Phone, MapPin, Calendar, Loader } from 'lucide-react';

export default function RoommateRequest() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [requests, setRequests] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Get logged-in user's phone number
    const userPhone = localStorage.getItem("userPhone");
    
    if (!userPhone) {
      navigate("/login");
      return;
    }
    
    fetchUserData(userPhone);
  }, [navigate]);

  const fetchUserData = async (phone) => {
    try {
      setLoading(true);
      
      // First, fetch current user data
      const userResponse = await fetch(`http://localhost:2006/get-user?phone=${encodeURIComponent(phone)}`);
      const userData = await userResponse.json();
      
      if (!userData.success) {
        setError(userData.message || "Failed to fetch user data");
        setLoading(false);
        return;
      }
      
      setCurrentUser(userData.user);
      
      // Now fetch roommate requests for this user
      await fetchRoommateRequests(userData.user.userId);
      
    } catch (error) {
      console.error("Error fetching user data:", error);
      setError("Failed to load user data. Please try again.");
      setLoading(false);
    }
  };

  const fetchRoommateRequests = async (userId) => {
    try {
      // Fetch requests from user's roommateRequests subcollection
      const response = await fetch(`http://localhost:2006/get-roommate-requests/${userId}`);
      const data = await response.json();
      
      if (data.success) {
        setRequests(data.requests || []);
      } else {
        setError(data.message || "Failed to fetch requests");
      }
    } catch (error) {
      console.error("Error fetching roommate requests:", error);
      setError("Failed to load requests. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRequest = async (requestId, status, requesterId) => {
    try {
      setProcessingId(requestId);
      
      const response = await fetch(`http://localhost:2006/update-request-status/${requestId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status: status,
          userId: currentUser?.userId,
          requesterId: requesterId
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update local state
        setRequests(prevRequests => 
          prevRequests.map(req => 
            req.requestId === requestId 
              ? { ...req, status: status }
              : req
          )
        );
        
        // Show success message
        alert(`Request ${status === 'accepted' ? 'accepted' : 'rejected'} successfully!`);
        
        // If accepted, you can optionally navigate to chat or show success message
        if (status === 'accepted') {
          // You can add additional logic here, like navigating to chat or showing a success message
        }
      } else {
        throw new Error(data.message || "Failed to update request");
      }
    } catch (error) {
      console.error("Error updating request:", error);
      alert("Failed to update request. Please try again.");
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'pending':
        return { bg: '#FFF3E0', color: '#F59E0B', text: 'Pending' };
      case 'accepted':
        return { bg: '#E8F5E9', color: '#4CAF50', text: 'Accepted' };
      case 'rejected':
        return { bg: '#FFEBEE', color: '#F44336', text: 'Rejected' };
      default:
        return { bg: '#F5F5F5', color: '#9E9E9E', text: status || 'Unknown' };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <Loader size={40} className="loader" color="#ea8c47" />
        <p style={{ color: "#777", marginTop: "20px" }}>Loading requests...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <div style={styles.errorCard}>
          <h3 style={{ color: "#ef4444", marginBottom: "10px" }}>Error</h3>
          <p style={{ color: "#777", marginBottom: "20px" }}>{error}</p>
          <button 
            onClick={() => fetchUserData(localStorage.getItem("userPhone"))}
            style={styles.retryButton}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const pendingRequests = requests.filter(req => req.status === 'pending');
  const otherRequests = requests.filter(req => req.status !== 'pending');

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .loader {
          animation: spin 1s linear infinite;
        }
      `}</style>

      <div style={styles.header}>
        <h1 style={styles.title}>Roommate Requests</h1>
        <p style={styles.subtitle}>
          {pendingRequests.length} pending request{pendingRequests.length !== 1 ? 's' : ''}
        </p>
      </div>

      {requests.length === 0 ? (
        <div style={styles.emptyState}>
          <User size={64} color="#ea8c47" />
          <h3 style={styles.emptyStateTitle}>No Requests Yet</h3>
          <p style={styles.emptyStateText}>
            You haven't received any roommate requests yet.
            When someone sends you a request, it will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* Pending Requests Section */}
          {pendingRequests.length > 0 && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Pending Requests</h2>
              <div style={styles.requestsGrid}>
                {pendingRequests.map((request) => {
                  const statusBadge = getStatusBadgeColor(request.status);
                  
                  return (
                    <div key={request.requestId} style={styles.requestCard}>
                      <div style={styles.cardHeader}>
                        <div style={styles.userAvatar}>
                          <User size={32} color="#ea8c47" />
                        </div>
                        <div style={styles.userInfo}>
                          <h3 style={styles.userName}>{request.requesterName || 'Unknown User'}</h3>
                          <div style={styles.userPhone}>
                            <Phone size={14} />
                            <span>{request.requesterPhone}</span>
                          </div>
                        </div>
                        <div style={{...styles.statusBadge, backgroundColor: statusBadge.bg, color: statusBadge.color}}>
                          {statusBadge.text}
                        </div>
                      </div>

                      <div style={styles.cardDetails}>
                        <div style={styles.detailItem}>
                          <Clock size={16} />
                          <span>Requested: {formatDate(request.createdAt)}</span>
                        </div>
                        {request.requesterId && (
                          <div style={styles.detailItem}>
                            <User size={16} />
                            <span>User ID: {request.requesterId}</span>
                          </div>
                        )}
                      </div>

                      <div style={styles.actionButtons}>
                        <button
                          style={{...styles.acceptButton}}
                          onClick={() => handleUpdateRequest(request.requestId, 'accepted', request.requesterId)}
                          disabled={processingId === request.requestId}
                        >
                          {processingId === request.requestId ? (
                            <Loader size={18} className="loader" />
                          ) : (
                            <Check size={18} />
                          )}
                          Accept
                        </button>
                        <button
                          style={{...styles.rejectButton}}
                          onClick={() => handleUpdateRequest(request.requestId, 'rejected', request.requesterId)}
                          disabled={processingId === request.requestId}
                        >
                          {processingId === request.requestId ? (
                            <Loader size={18} className="loader" />
                          ) : (
                            <X size={18} />
                          )}
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Processed Requests Section */}
          {otherRequests.length > 0 && (
            <div style={styles.section}>
              <h2 style={styles.sectionTitle}>Processed Requests</h2>
              <div style={styles.requestsGrid}>
                {otherRequests.map((request) => {
                  const statusBadge = getStatusBadgeColor(request.status);
                  
                  return (
                    <div key={request.requestId} style={{...styles.requestCard, opacity: 0.8}}>
                      <div style={styles.cardHeader}>
                        <div style={styles.userAvatar}>
                          <User size={32} color="#ea8c47" />
                        </div>
                        <div style={styles.userInfo}>
                          <h3 style={styles.userName}>{request.requesterName || 'Unknown User'}</h3>
                          <div style={styles.userPhone}>
                            <Phone size={14} />
                            <span>{request.requesterPhone}</span>
                          </div>
                        </div>
                        <div style={{...styles.statusBadge, backgroundColor: statusBadge.bg, color: statusBadge.color}}>
                          {statusBadge.text}
                        </div>
                      </div>

                      <div style={styles.cardDetails}>
                        <div style={styles.detailItem}>
                          <Clock size={16} />
                          <span>Requested: {formatDate(request.createdAt)}</span>
                        </div>
                        {request.updatedAt && (
                          <div style={styles.detailItem}>
                            <Clock size={16} />
                            <span>Processed: {formatDate(request.updatedAt)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f8f6ea',
    fontFamily: 'DM Sans, sans-serif',
    padding: '30px'
  },
  header: {
    maxWidth: '1200px',
    margin: '0 auto 30px auto'
  },
  title: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a0a00',
    marginBottom: '10px'
  },
  subtitle: {
    color: '#777',
    fontSize: '16px'
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '80vh',
    flexDirection: 'column',
    gap: '20px'
  },
  errorContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '80vh'
  },
  errorCard: {
    background: 'white',
    padding: '40px',
    borderRadius: '20px',
    boxShadow: '0 22px 40px rgba(0,0,0,0.35)',
    textAlign: 'center'
  },
  retryButton: {
    padding: '10px 20px',
    background: '#ea8c47',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  emptyState: {
    textAlign: 'center',
    padding: '60px',
    background: 'white',
    borderRadius: '20px',
    maxWidth: '500px',
    margin: '50px auto'
  },
  emptyStateTitle: {
    marginTop: '20px',
    color: '#1a0a00',
    fontSize: '20px',
    fontWeight: '600'
  },
  emptyStateText: {
    color: '#777',
    marginTop: '10px',
    fontSize: '14px'
  },
  section: {
    maxWidth: '1200px',
    margin: '0 auto 40px auto'
  },
  sectionTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#1a0a00',
    marginBottom: '20px'
  },
  requestsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
    gap: '20px'
  },
  requestCard: {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 5px 15px rgba(0,0,0,0.08)',
    transition: 'all 0.3s ease',
    border: '1px solid #edddd0'
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    marginBottom: '15px'
  },
  userAvatar: {
    width: '50px',
    height: '50px',
    borderRadius: '50%',
    background: '#f8f6ea',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #ea8c47'
  },
  userInfo: {
    flex: 1
  },
  userName: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#1a0a00',
    marginBottom: '5px'
  },
  userPhone: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '13px',
    color: '#777'
  },
  statusBadge: {
    padding: '6px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: '600'
  },
  cardDetails: {
    borderTop: '1px solid #edddd0',
    borderBottom: '1px solid #edddd0',
    padding: '15px 0',
    marginBottom: '15px'
  },
  detailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: '#555',
    marginBottom: '8px'
  },
  actionButtons: {
    display: 'flex',
    gap: '12px'
  },
  acceptButton: {
    flex: 1,
    padding: '10px',
    background: 'linear-gradient(135deg, #4CAF50, #45a049)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.3s ease'
  },
  rejectButton: {
    flex: 1,
    padding: '10px',
    background: 'linear-gradient(135deg, #f44336, #d32f2f)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    transition: 'all 0.3s ease'
  }
};