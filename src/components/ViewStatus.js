import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building, Home, Users, Calendar, Clock,
  LogOut, CheckCircle, XCircle, Eye, Search,
  Bell, Menu, MapPin, Wifi, Coffee,
  Star, AlertCircle, Camera, Phone, Mail, User, X, ChevronLeft, ChevronRight, RefreshCw,
  ThumbsUp, ThumbsDown, Filter, Utensils
} from "lucide-react";

export default function ViewStatus() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [approvedPGs, setApprovedPGs] = useState([]);
  const [rejectedPGs, setRejectedPGs] = useState([]);
  const [selectedTab, setSelectedTab] = useState("approved");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPG, setSelectedPG] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [stats, setStats] = useState({
    approved: 0,
    rejected: 0,
    total: 0
  });

  useEffect(() => {
    // Check if PG owner is logged in
    const pgOwnerPhone = localStorage.getItem("pgOwnerPhone");
    if (!pgOwnerPhone) {
      navigate("/pgownerlogin");
      return;
    }

    fetchPGStatus();
  }, [navigate]);

  const fetchPGStatus = async () => {
    try {
      setLoading(true);
      const pgOwnerPhone = localStorage.getItem("pgOwnerPhone");
      
      // First get the PG owner details by phone
      const ownerResponse = await fetch(`http://localhost:2006/get-pgowner?phone=${pgOwnerPhone}`);
      const ownerData = await ownerResponse.json();
      
      if (ownerData.success && ownerData.data) {
        const owner = ownerData.data;
        
        // Now fetch all PGs for this owner
        const response = await fetch(`http://localhost:2006/pgowners/${owner.pgOwnerId}/pgs`);
        const data = await response.json();
        
        if (data.success && data.data) {
          const allPGs = Object.values(data.data);
          
          // Separate approved and rejected PGs
          const approved = allPGs.filter(pg => 
            pg.status === 'approved' || pg.status === 'active'
          );
          const rejected = allPGs.filter(pg => 
            pg.status === 'rejected'
          );
          
          setApprovedPGs(approved);
          setRejectedPGs(rejected);
          
          setStats({
            approved: approved.length,
            rejected: rejected.length,
            total: allPGs.length
          });
        }
      }
    } catch (error) {
      console.error("Error fetching PG status:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterPGs = (pgs) => {
    if (!searchTerm) return pgs;
    return pgs.filter(pg => 
      pg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pg.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pg.area?.toLowerCase().includes(searchTerm.toLowerCase())
    );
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

  const viewPGDetails = (pg) => {
    setSelectedPG(pg);
    setShowDetails(true);
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <style>{`
          .loader {
            width: 50px;
            height: 50px;
            border: 4px solid rgba(232,119,34,0.2);
            border-top-color: #e87722;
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
    <div style={styles.container}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        
        * {
          font-family: 'DM Sans', sans-serif;
        }
        
        .status-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }
        
        .status-badge.approved {
          background: #e8f5e9;
          color: #2e7d32;
        }
        
        .status-badge.rejected {
          background: #ffebee;
          color: #c62828;
        }
        
        .rejection-reason {
          background: #ffebee;
          border-left: 4px solid #c62828;
          padding: 12px;
          border-radius: 8px;
          margin-top: 10px;
          font-size: 13px;
          color: #c62828;
        }
      `}</style>

      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.logoWrap} onClick={() => navigate("/pgownerdashboard")}>
          <div style={styles.logoCircle}>🏠</div>
          <span style={styles.logoText}>
            Match<span style={styles.logoOrange}>MyRoom</span>
          </span>
        </div>
        <div style={styles.navLinks}>
          <button style={styles.backBtn} onClick={() => navigate("/pgownerdashboard")}>
            <ChevronLeft size={16} /> Back to Dashboard
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <div style={styles.mainContent}>
        {/* Header */}
        <div style={styles.header}>
          <div>
            <h1 style={styles.pageTitle}>View Status</h1>
            <p style={styles.pageSub}>Track the approval status of your PG listings</p>
          </div>
          
          {/* Stats Cards */}
          <div style={styles.statsGrid}>
            <div style={styles.statCard}>
              <div style={styles.statInfo}>
                <h3 style={styles.statNumber}>{stats.total}</h3>
                <p style={styles.statLabel}>Total Listings</p>
              </div>
              <div style={styles.statIcon}>
                <Building size={24} color="#e87722" />
              </div>
            </div>
            
            <div style={styles.statCard}>
              <div style={styles.statInfo}>
                <h3 style={styles.statNumber}>{stats.approved}</h3>
                <p style={styles.statLabel}>Approved</p>
              </div>
              <div style={{...styles.statIcon, background: '#e8f5e9'}}>
                <ThumbsUp size={24} color="#2e7d32" />
              </div>
            </div>
            
            <div style={styles.statCard}>
              <div style={styles.statInfo}>
                <h3 style={styles.statNumber}>{stats.rejected}</h3>
                <p style={styles.statLabel}>Rejected</p>
              </div>
              <div style={{...styles.statIcon, background: '#ffebee'}}>
                <ThumbsDown size={24} color="#c62828" />
              </div>
            </div>
          </div>

          {/* Search Bar */}
          <div style={styles.searchContainer}>
            <div style={styles.searchBox}>
              <Search size={18} color="#e87722" />
              <input 
                style={styles.searchInput}
                type="text" 
                placeholder="Search by PG name or location..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={styles.tabsContainer}>
          <div style={styles.tabsHeader}>
            <button 
              style={{
                ...styles.tabBtn,
                ...(selectedTab === 'approved' ? styles.activeTab : {}),
                borderColor: selectedTab === 'approved' ? '#2e7d32' : 'transparent'
              }}
              onClick={() => setSelectedTab('approved')}
            >
              <ThumbsUp size={16} color={selectedTab === 'approved' ? '#2e7d32' : '#777'} />
              Approved ({stats.approved})
            </button>
            <button 
              style={{
                ...styles.tabBtn,
                ...(selectedTab === 'rejected' ? styles.activeTab : {}),
                borderColor: selectedTab === 'rejected' ? '#c62828' : 'transparent'
              }}
              onClick={() => setSelectedTab('rejected')}
            >
              <ThumbsDown size={16} color={selectedTab === 'rejected' ? '#c62828' : '#777'} />
              Rejected ({stats.rejected})
            </button>
          </div>

          {/* Approved PGs List */}
          {selectedTab === 'approved' && (
            <div style={styles.listContainer}>
              {filterPGs(approvedPGs).length === 0 ? (
                <div style={styles.emptyState}>
                  <Building size={48} color="#ccc" />
                  <p>No approved PG listings found</p>
                </div>
              ) : (
                filterPGs(approvedPGs).map(pg => (
                  <div key={pg.pgId} style={styles.pgCard}>
                    <div style={styles.pgCardHeader}>
                      <div>
                        <h3 style={styles.pgName}>{pg.name}</h3>
                        <div style={styles.pgLocation}>
                          <MapPin size={12} color="#e87722" />
                          {pg.area || 'Area not specified'}, {pg.city}
                        </div>
                      </div>
                      <span className="status-badge approved">
                        <CheckCircle size={12} /> Approved
                      </span>
                    </div>

                    <div style={styles.pgDetails}>
                      <div style={styles.pgDetailItem}>
                        <span style={{ fontSize: '14px', color: '#e87722' }}>₹</span>
                        <span>{formatCurrency(pg.rent)}/month</span>
                      </div>
                      <div style={styles.pgDetailItem}>
                        <Building size={14} color="#e87722" />
                        <span>{pg.pgType || 'Mixed'}</span>
                      </div>
                      <div style={styles.pgDetailItem}>
                        <Utensils size={14} color="#e87722" />
                        <span>{pg.food || 'Veg'}</span>
                      </div>
                      <div style={styles.pgDetailItem}>
                        <Calendar size={14} color="#e87722" />
                        <span>{formatDate(pg.approvedAt || pg.createdAt)}</span>
                      </div>
                    </div>

                    {pg.approvedBy && (
                      <div style={styles.approvedBy}>
                        <User size={12} color="#2e7d32" />
                        <span>Approved by: {pg.approvedBy}</span>
                      </div>
                    )}

                    <button 
                      style={styles.viewDetailsBtn}
                      onClick={() => viewPGDetails(pg)}
                    >
                      <Eye size={14} /> View Details
                    </button>
                  </div>
                ))
              )}
            </div>
          )}

          {/* Rejected PGs List */}
          {selectedTab === 'rejected' && (
            <div style={styles.listContainer}>
              {filterPGs(rejectedPGs).length === 0 ? (
                <div style={styles.emptyState}>
                  <Building size={48} color="#ccc" />
                  <p>No rejected PG listings found</p>
                </div>
              ) : (
                filterPGs(rejectedPGs).map(pg => (
                  <div key={pg.pgId} style={{...styles.pgCard, borderLeftColor: '#c62828'}}>
                    <div style={styles.pgCardHeader}>
                      <div>
                        <h3 style={styles.pgName}>{pg.name}</h3>
                        <div style={styles.pgLocation}>
                          <MapPin size={12} color="#e87722" />
                          {pg.area || 'Area not specified'}, {pg.city}
                        </div>
                      </div>
                      <span className="status-badge rejected">
                        <XCircle size={12} /> Rejected
                      </span>
                    </div>

                    <div style={styles.pgDetails}>
                      <div style={styles.pgDetailItem}>
                        <span style={{ fontSize: '14px', color: '#e87722' }}>₹</span>
                        <span>{formatCurrency(pg.rent)}/month</span>
                      </div>
                      <div style={styles.pgDetailItem}>
                        <Building size={14} color="#e87722" />
                        <span>{pg.pgType || 'Mixed'}</span>
                      </div>
                      <div style={styles.pgDetailItem}>
                        <Utensils size={14} color="#e87722" />
                        <span>{pg.food || 'Veg'}</span>
                      </div>
                      <div style={styles.pgDetailItem}>
                        <Calendar size={14} color="#e87722" />
                        <span>{formatDate(pg.rejectedAt || pg.createdAt)}</span>
                      </div>
                    </div>

                    {/* Rejection Reason */}
                    {pg.rejectionReason && (
                      <div className="rejection-reason">
                        <AlertCircle size={14} style={{ marginRight: '8px' }} />
                        <strong>Rejection Reason:</strong> {pg.rejectionReason}
                      </div>
                    )}

                    {pg.rejectedBy && (
                      <div style={styles.rejectedBy}>
                        <User size={12} color="#c62828" />
                        <span>Rejected by: {pg.rejectedBy}</span>
                      </div>
                    )}

                    <button 
                      style={styles.viewDetailsBtn}
                      onClick={() => viewPGDetails(pg)}
                    >
                      <Eye size={14} /> View Details
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Details Modal */}
        {showDetails && selectedPG && (
          <div style={styles.modalOverlay} onClick={() => setShowDetails(false)}>
            <div style={styles.modalContent} onClick={e => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>PG Details</h2>
                <button style={styles.closeBtn} onClick={() => setShowDetails(false)}>
                  <X size={20} />
                </button>
              </div>
              
              <div style={styles.modalBody}>
                <div style={styles.modalSection}>
                  <h4 style={styles.modalSectionTitle}>Basic Information</h4>
                  <div style={styles.modalGrid}>
                    <div>
                      <div style={styles.modalLabel}>PG Name</div>
                      <div style={styles.modalValue}>{selectedPG.name}</div>
                    </div>
                    <div>
                      <div style={styles.modalLabel}>Price</div>
                      <div style={styles.modalValue}>{formatCurrency(selectedPG.rent)}/month</div>
                    </div>
                    <div>
                      <div style={styles.modalLabel}>PG Type</div>
                      <div style={styles.modalValue}>{selectedPG.pgType || 'Mixed'}</div>
                    </div>
                    <div>
                      <div style={styles.modalLabel}>Food</div>
                      <div style={styles.modalValue}>{selectedPG.food || 'Veg'}</div>
                    </div>
                    <div>
                      <div style={styles.modalLabel}>Location</div>
                      <div style={styles.modalValue}>{selectedPG.area}, {selectedPG.city}</div>
                    </div>
                    <div>
                      <div style={styles.modalLabel}>Contact</div>
                      <div style={styles.modalValue}>{selectedPG.contact}</div>
                    </div>
                  </div>
                </div>

                {selectedPG.facilities && selectedPG.facilities.length > 0 && (
                  <div style={styles.modalSection}>
                    <h4 style={styles.modalSectionTitle}>Facilities</h4>
                    <div style={styles.facilitiesList}>
                      {selectedPG.facilities.map((facility, index) => (
                        <span key={index} style={styles.facilityTag}>
                          {facility}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {selectedPG.description && (
                  <div style={styles.modalSection}>
                    <h4 style={styles.modalSectionTitle}>Description</h4>
                    <p style={styles.description}>{selectedPG.description}</p>
                  </div>
                )}

                {selectedPG.rules && (
                  <div style={styles.modalSection}>
                    <h4 style={styles.modalSectionTitle}>Rules</h4>
                    <p style={styles.rules}>{selectedPG.rules}</p>
                  </div>
                )}

                {selectedPG.status === 'rejected' && selectedPG.rejectionReason && (
                  <div style={{...styles.modalSection, background: '#ffebee'}}>
                    <h4 style={{...styles.modalSectionTitle, color: '#c62828'}}>Rejection Reason</h4>
                    <p style={{color: '#c62828'}}>{selectedPG.rejectionReason}</p>
                  </div>
                )}

                <div style={styles.modalSection}>
                  <h4 style={styles.modalSectionTitle}>Timeline</h4>
                  <div style={styles.timeline}>
                    <div style={styles.timelineItem}>
                      <Calendar size={14} color="#e87722" />
                      <span><strong>Submitted:</strong> {formatDate(selectedPG.createdAt)}</span>
                    </div>
                    {selectedPG.approvedAt && (
                      <div style={styles.timelineItem}>
                        <CheckCircle size={14} color="#2e7d32" />
                        <span><strong>Approved:</strong> {formatDate(selectedPG.approvedAt)}</span>
                      </div>
                    )}
                    {selectedPG.rejectedAt && (
                      <div style={styles.timelineItem}>
                        <XCircle size={14} color="#c62828" />
                        <span><strong>Rejected:</strong> {formatDate(selectedPG.rejectedAt)}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: '#f8f6f2',
    fontFamily: "'DM Sans', sans-serif",
  },
  loadingContainer: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: '#f8f6f2',
  },
  navbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0 2rem',
    height: '70px',
    background: '#ffffff',
    borderBottom: '2px solid #e87722',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  },
  logoWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    cursor: 'pointer',
  },
  logoCircle: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    border: '2.5px solid #e87722',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.2rem',
    background: '#fff8f0',
  },
  logoText: {
    fontSize: '1.3rem',
    fontWeight: '900',
    color: '#1a1a1a',
    letterSpacing: '-0.5px',
  },
  logoOrange: {
    color: '#e87722',
  },
  navLinks: {
    display: 'flex',
    gap: '15px',
  },
  backBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '8px 16px',
    background: '#f8f6f2',
    border: '1px solid #e0d5c8',
    borderRadius: '8px',
    color: '#555',
    fontSize: '13px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  mainContent: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  header: {
    marginBottom: '2rem',
  },
  pageTitle: {
    fontSize: '2rem',
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: '0.3rem',
  },
  pageSub: {
    color: '#666',
    fontSize: '0.9rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    marginTop: '1.5rem',
  },
  statCard: {
    background: '#ffffff',
    border: '1px solid #e8e0d5',
    borderRadius: '12px',
    padding: '1.2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statInfo: {
    flex: 1,
  },
  statNumber: {
    fontSize: '1.8rem',
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: '0.2rem',
  },
  statLabel: {
    fontSize: '0.8rem',
    color: '#777',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  statIcon: {
    width: '50px',
    height: '50px',
    background: '#fff3e8',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    marginTop: '1.5rem',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    background: '#ffffff',
    border: '1px solid #e8e0d5',
    borderRadius: '12px',
    padding: '0.8rem 1rem',
    width: '100%',
    maxWidth: '400px',
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    marginLeft: '10px',
    width: '100%',
    fontSize: '14px',
    background: 'transparent',
  },
  tabsContainer: {
    background: '#ffffff',
    border: '1px solid #e8e0d5',
    borderRadius: '16px',
    overflow: 'hidden',
  },
  tabsHeader: {
    display: 'flex',
    borderBottom: '1px solid #e8e0d5',
    background: '#f8f6f2',
  },
  tabBtn: {
    flex: 1,
    padding: '15px',
    border: 'none',
    background: 'transparent',
    fontSize: '14px',
    fontWeight: '600',
    color: '#777',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    borderBottom: '3px solid transparent',
  },
  activeTab: {
    background: '#ffffff',
    color: '#1a1a1a',
    borderBottom: '3px solid #e87722',
  },
  listContainer: {
    padding: '1.5rem',
    maxHeight: '60vh',
    overflowY: 'auto',
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    color: '#999',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '15px',
  },
  pgCard: {
    background: '#ffffff',
    border: '1px solid #e8e0d5',
    borderRadius: '12px',
    padding: '1.2rem',
    marginBottom: '1rem',
    borderLeft: '4px solid #2e7d32',
    transition: 'all 0.2s',
  },
  pgCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '1rem',
  },
  pgName: {
    fontSize: '1.1rem',
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: '0.3rem',
  },
  pgLocation: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '0.8rem',
    color: '#777',
  },
  pgDetails: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1rem',
    marginBottom: '1rem',
  },
  pgDetailItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '0.9rem',
    color: '#555',
  },
  approvedBy: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '0.8rem',
    color: '#2e7d32',
    marginBottom: '1rem',
  },
  rejectedBy: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '0.8rem',
    color: '#c62828',
    marginBottom: '1rem',
  },
  viewDetailsBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    padding: '8px 16px',
    background: '#f8f6f2',
    border: '1px solid #e0d5c8',
    borderRadius: '8px',
    color: '#555',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
    width: 'fit-content',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    background: '#ffffff',
    borderRadius: '20px',
    width: '90%',
    maxWidth: '600px',
    maxHeight: '80vh',
    overflowY: 'auto',
  },
  modalHeader: {
    padding: '1.5rem',
    borderBottom: '1px solid #e8e0d5',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: 0,
    background: '#ffffff',
  },
  modalTitle: {
    fontSize: '1.3rem',
    fontWeight: '600',
    color: '#1a1a1a',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#777',
    width: '35px',
    height: '35px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
  },
  modalBody: {
    padding: '1.5rem',
  },
  modalSection: {
    marginBottom: '1.5rem',
    padding: '1rem',
    background: '#f8f6f2',
    borderRadius: '12px',
  },
  modalSectionTitle: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: '1rem',
  },
  modalGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1rem',
  },
  modalLabel: {
    fontSize: '0.7rem',
    color: '#777',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '0.2rem',
  },
  modalValue: {
    fontSize: '0.9rem',
    fontWeight: '500',
    color: '#1a1a1a',
  },
  facilitiesList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '8px',
  },
  facilityTag: {
    background: '#e8f5e9',
    color: '#2e7d32',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '0.8rem',
    fontWeight: '500',
  },
  description: {
    fontSize: '0.9rem',
    color: '#555',
    lineHeight: '1.6',
  },
  rules: {
    fontSize: '0.9rem',
    color: '#555',
    fontStyle: 'italic',
    lineHeight: '1.6',
  },
  timeline: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  timelineItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    fontSize: '0.9rem',
    color: '#555',
  },
};