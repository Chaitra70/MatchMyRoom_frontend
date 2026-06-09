import { useState, useEffect, createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";

/* ─────────────────────────────────────────
   CSS (matching the image exactly)
───────────────────────────────────────── */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,700;9..144,900&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --or1:     #f97316;
  --or2:     #ea6010;
  --or3:     #c2410c;
  --or-lt:   #fff7ed;
  --or-md:   #fed7aa;
  --or-glow: rgba(249,115,22,0.18);
  --bg:      #faf8f5;
  --surface: #ffffff;
  --ink:     #18110a;
  --ink2:    #4b3828;
  --muted:   #a8917a;
  --border:  #edddd0;
  --green:   #16a34a;
  --green-lt:#dcfce7;
  --red:     #dc2626;
  --blue:    #3b82f6;
  --blue-dk: #2563eb;
  --sh-xs: 0 1px 4px rgba(249,115,22,0.08);
  --sh-sm: 0 2px 12px rgba(249,115,22,0.10);
  --sh-md: 0 6px 28px rgba(249,115,22,0.14);
  --sh-lg: 0 16px 56px rgba(249,115,22,0.18);
  --r:    16px;
  --r-sm: 12px;
  --r-xs:  8px;
}

body {
  font-family: 'Plus Jakarta Sans', sans-serif;
  background: var(--bg);
  color: var(--ink);
  min-height: 100vh;
}

/* ── TOPBAR ── */
.mpg-tb {
  background: var(--surface);
  border-bottom: 1.5px solid var(--border);
  padding: 0 36px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 30;
  box-shadow: var(--sh-sm);
}
.mpg-tb-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}
.mpg-logo {
  width: 42px; height: 42px;
  background: linear-gradient(135deg, var(--or1), var(--or3));
  border-radius: var(--r-xs);
  display: grid; place-items: center;
  font-size: 22px;
  box-shadow: 0 4px 14px var(--or-glow);
  flex-shrink: 0;
}
.mpg-tb-name {
  font-family: 'Fraunces', serif;
  font-size: 22px; font-weight: 900;
  color: var(--ink); letter-spacing: -0.5px; line-height: 1;
}
.mpg-tb-name em { font-style: normal; color: var(--or1); }
.mpg-tb-sub {
  font-size: 11px; color: var(--muted); font-weight: 600;
  letter-spacing: 1px; text-transform: uppercase; margin-top: 2px;
}
.mpg-back-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 18px;
  background: var(--or-lt); border: 1.5px solid var(--or-md);
  border-radius: var(--r-xs); color: var(--or2);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13px; font-weight: 700; cursor: pointer;
  transition: all 0.18s;
}
.mpg-back-btn:hover {
  background: var(--or-md); border-color: var(--or1);
  transform: translateX(-2px);
}

/* Owner Profile Card */
.mpg-owner-card {
  background: linear-gradient(135deg, var(--or-lt), var(--surface));
  border: 1.5px solid var(--border);
  border-radius: var(--r);
  padding: 20px 24px;
  margin-bottom: 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 16px;
}
.mpg-owner-info {
  display: flex;
  align-items: center;
  gap: 16px;
}
.mpg-owner-avatar {
  width: 60px;
  height: 60px;
  background: linear-gradient(135deg, var(--or1), var(--or3));
  border-radius: 50%;
  display: grid;
  place-items: center;
  color: white;
  font-size: 24px;
  font-weight: bold;
  flex-shrink: 0;
}
.mpg-owner-details h3 {
  font-size: 18px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 4px;
}
.mpg-owner-details p {
  font-size: 13px;
  color: var(--muted);
  margin: 2px 0;
}
.mpg-owner-stats {
  display: flex;
  gap: 24px;
}
.mpg-stat {
  text-align: center;
}
.mpg-stat-number {
  font-size: 24px;
  font-weight: 800;
  color: var(--or1);
  line-height: 1;
}
.mpg-stat-label {
  font-size: 12px;
  color: var(--muted);
  margin-top: 4px;
}

/* ── LAYOUT ── */
.mpg-layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  min-height: calc(100vh - 68px);
}

/* ── SIDEBAR ── */
.mpg-sidebar {
  background: var(--surface);
  border-right: 1.5px solid var(--border);
  padding: 28px 14px 40px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: sticky;
  top: 68px;
  height: calc(100vh - 68px);
  overflow-y: auto;
}
.mpg-sidebar h4 {
  font-size: 10px; font-weight: 800;
  letter-spacing: 2px; text-transform: uppercase;
  color: var(--muted);
  padding: 0 14px 10px;
  border-bottom: 1.5px solid var(--border);
  margin-bottom: 8px;
}
.mpg-nav-btn {
  display: flex; align-items: center; gap: 10px;
  padding: 11px 14px; border-radius: var(--r-sm);
  border: none; background: transparent;
  color: var(--muted);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px; font-weight: 600;
  cursor: pointer; transition: all 0.18s;
  width: 100%; text-align: left;
}
.mpg-nav-btn:hover { background: var(--or-lt); color: var(--or2); }
.mpg-nav-btn.active {
  background: linear-gradient(135deg, var(--or1), var(--or2));
  color: #fff; font-weight: 700;
  box-shadow: 0 4px 14px var(--or-glow);
}
.mpg-nav-ic {
  width: 34px; height: 34px; border-radius: var(--r-xs);
  background: var(--bg); border: 1.5px solid var(--border);
  display: grid; place-items: center;
  font-size: 16px; flex-shrink: 0;
  transition: all 0.18s;
}
.mpg-nav-btn:hover .mpg-nav-ic { background: var(--or-md); border-color: var(--or1); }
.mpg-nav-btn.active .mpg-nav-ic { background: rgba(255,255,255,0.2); border-color: rgba(255,255,255,0.3); }

/* Main Content */
.mpg-main {
  padding: 24px 32px;
}

/* Breadcrumb */
.mpg-breadcrumb {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  font-size: 14px;
  color: var(--muted);
}

.mpg-breadcrumb span:last-child {
  color: var(--or1);
  font-weight: 600;
}

.mpg-title {
  font-family: 'Fraunces', serif;
  font-size: 28px;
  font-weight: 900;
  color: var(--ink);
  margin-bottom: 4px;
}

.mpg-sub {
  color: var(--muted);
  font-size: 14px;
  margin-bottom: 24px;
}

/* Action Bar */
.mpg-action-bar {
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--r-sm);
  padding: 16px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 24px;
}

.mpg-search-wrap {
  position: relative;
  width: 320px;
}

.mpg-search-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--muted);
  font-size: 16px;
}

.mpg-search-input {
  width: 100%;
  padding: 12px 16px 12px 42px;
  background: var(--bg);
  border: 1.5px solid var(--border);
  border-radius: var(--r-xs);
  font-size: 14px;
  color: var(--ink);
  outline: none;
}

.mpg-search-input:focus {
  border-color: var(--or1);
  background: white;
}

.mpg-add-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, var(--or1), var(--or2));
  border: none;
  border-radius: var(--r-xs);
  color: white;
  font-weight: 600;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.15s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.mpg-add-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--sh-md);
}

/* Table */
.mpg-table-container {
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--r);
  overflow: hidden;
  margin-bottom: 24px;
}

.mpg-table-header {
  display: grid;
  grid-template-columns: 3fr 1fr 1.5fr 1.5fr 1fr;
  background: linear-gradient(to right, var(--or-lt), var(--surface));
  padding: 16px 20px;
  border-bottom: 1.5px solid var(--border);
  font-weight: 700;
  font-size: 13px;
  color: var(--ink2);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.mpg-table-row {
  display: grid;
  grid-template-columns: 3fr 1fr 1.5fr 1.5fr 1fr;
  padding: 16px 20px;
  border-bottom: 1.5px solid var(--border);
  align-items: center;
  transition: background 0.15s;
}

.mpg-table-row:last-child {
  border-bottom: none;
}

.mpg-table-row:hover {
  background: var(--or-lt);
}

.mpg-pg-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.mpg-pg-image {
  width: 50px;
  height: 50px;
  border-radius: var(--r-xs);
  background: linear-gradient(135deg, var(--or1), var(--or3));
  display: grid;
  place-items: center;
  color: white;
  font-weight: 700;
  font-size: 16px;
  overflow: hidden;
  flex-shrink: 0;
}

.mpg-pg-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mpg-pg-details h4 {
  font-size: 16px;
  font-weight: 700;
  color: var(--ink);
  margin-bottom: 4px;
}

.mpg-pg-details p {
  font-size: 12px;
  color: var(--muted);
}

.mpg-status {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 30px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: fit-content;
}

.mpg-status.active {
  background: var(--green-lt);
  color: var(--green);
}

.mpg-status.inactive {
  background: #fee2e2;
  color: var(--red);
}

.mpg-status.pending {
  background: var(--or-lt);
  color: var(--or2);
}

.mpg-rent {
  font-weight: 700;
  color: var(--ink);
  font-size: 16px;
}

.mpg-rent small {
  font-size: 12px;
  color: var(--muted);
  font-weight: 400;
}

.mpg-date {
  color: var(--muted);
  font-size: 13px;
}

.mpg-actions {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.mpg-action-btn {
  width: 36px;
  height: 36px;
  border-radius: var(--r-xs);
  border: 1.5px solid var(--border);
  background: var(--surface);
  color: var(--muted);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.15s;
  font-size: 16px;
}

.mpg-action-btn:hover {
  transform: scale(1.1);
}

.mpg-action-btn.view:hover {
  background: var(--blue);
  border-color: var(--blue);
  color: white;
}

.mpg-action-btn.edit:hover {
  background: var(--or1);
  border-color: var(--or1);
  color: white;
}

.mpg-action-btn.delete:hover {
  background: var(--red);
  border-color: var(--red);
  color: white;
}

/* Loading State */
.mpg-loading {
  text-align: center;
  padding: 60px;
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--r);
  color: var(--muted);
  font-size: 14px;
}

.mpg-loading-spinner {
  display: inline-block;
  width: 40px;
  height: 40px;
  border: 3px solid var(--border);
  border-radius: 50%;
  border-top-color: var(--or1);
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Empty State */
.mpg-empty {
  text-align: center;
  padding: 60px;
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--r);
  color: var(--muted);
}

.mpg-empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
  opacity: 0.5;
}

.mpg-empty h3 {
  font-size: 18px;
  color: var(--ink);
  margin-bottom: 8px;
}

.mpg-empty p {
  font-size: 14px;
  color: var(--muted);
  margin-bottom: 20px;
}

.mpg-empty-btn {
  padding: 12px 28px;
  background: linear-gradient(135deg, var(--or1), var(--or2));
  border: none;
  border-radius: var(--r-xs);
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.15s;
}

.mpg-empty-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--sh-md);
}

/* Responsive */
@media (max-width: 1024px) {
  .mpg-table-header {
    grid-template-columns: 2fr 1fr 1fr 1fr 0.8fr;
  }
  
  .mpg-table-row {
    grid-template-columns: 2fr 1fr 1fr 1fr 0.8fr;
  }
}

@media (max-width: 768px) {
  .mpg-layout {
    grid-template-columns: 1fr;
  }
  
  .mpg-sidebar {
    display: none;
  }
  
  .mpg-table-header {
    display: none;
  }
  
  .mpg-table-row {
    grid-template-columns: 1fr;
    gap: 12px;
  }
  
  .mpg-action-bar {
    flex-direction: column;
    align-items: stretch;
  }
  
  .mpg-search-wrap {
    width: 100%;
  }
  
  .mpg-actions {
    justify-content: flex-start;
  }
  
  .mpg-owner-card {
    flex-direction: column;
    text-align: center;
  }
  
  .mpg-owner-info {
    flex-direction: column;
  }
  
  .mpg-owner-stats {
    justify-content: center;
  }
}
`;

/* ─────────────────────────────────────────
   CONTEXT
───────────────────────────────────────── */
const MpgCtx = createContext(null);
const useMpg = () => useContext(MpgCtx);

/* ─────────────────────────────────────────
   TOPBAR
───────────────────────────────────────── */
function MpgTopbar() {
    const { navigate, ownerData } = useMpg();
    return (
        <header className="mpg-tb">
            <div className="mpg-tb-brand" onClick={() => navigate("/pgownerdashboard")}>
                <div className="mpg-logo">🏠</div>
                <div>
                    <div className="mpg-tb-name">Match<em>MyRoom</em></div>
                    <div className="mpg-tb-sub">Manage PG</div>
                </div>
            </div>
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                {ownerData && (
                    <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
                        👤 {ownerData.fullName || ownerData.firstName}
                    </span>
                )}
                <button className="mpg-back-btn" onClick={() => navigate("/pgownerdashboard")}>
                    ← Dashboard
                </button>
            </div>
        </header>
    );
}

/* ─────────────────────────────────────────
   SIDEBAR
───────────────────────────────────────── */
function MpgSidebar() {
    const { navigate } = useMpg();
    return (
        <aside className="mpg-sidebar">
            <h4>Navigation</h4>

            <button className="mpg-nav-btn" onClick={() => navigate("/pgownerdashboard")}>
                <div className="mpg-nav-ic">🏠</div>
                Dashboard
            </button>

            <button className="mpg-nav-btn" onClick={() => navigate("/addpg")}>
                <div className="mpg-nav-ic">➕</div>
                Add PG
            </button>

            <button className="mpg-nav-btn active" >
                <div className="mpg-nav-ic">🏠</div>
                Manage PG
            </button>

            <button className="mpg-nav-btn" onClick={() => navigate("/viewrequests")}>
                <div className="mpg-nav-ic">📋</div>
                View Requests
            </button>

            <button className="mpg-nav-btn"  onClick={() => navigate("/viewstatus")}>
                <div className="mpg-nav-ic">📊</div>
                View Status
            </button>
        </aside>
    );
}

/* ─────────────────────────────────────────
   OWNER PROFILE CARD
───────────────────────────────────────── */
function OwnerProfileCard({ ownerData, stats }) {
    const getInitial = (name) => {
        return name ? name.charAt(0).toUpperCase() : 'O';
    };

    return (
        <div className="mpg-owner-card">
            <div className="mpg-owner-info">
                <div className="mpg-owner-avatar">
                    {getInitial(ownerData?.fullName || ownerData?.firstName || 'Owner')}
                </div>
                <div className="mpg-owner-details">
                    <h3>{ownerData?.fullName || `${ownerData?.firstName} ${ownerData?.lastName}` || 'PG Owner'}</h3>
                    <p>📞 {ownerData?.phone || 'N/A'}</p>
                    <p>✉️ {ownerData?.email || 'N/A'}</p>
                    <p>📍 {ownerData?.area}, {ownerData?.district}, {ownerData?.state}</p>
                </div>
            </div>
            <div className="mpg-owner-stats">
                <div className="mpg-stat">
                    <div className="mpg-stat-number">{stats.total}</div>
                    <div className="mpg-stat-label">Total PGs</div>
                </div>
                <div className="mpg-stat">
                    <div className="mpg-stat-number">{stats.pending}</div>
                    <div className="mpg-stat-label">Pending</div>
                </div>
                <div className="mpg-stat">
                    <div className="mpg-stat-number">{stats.approved}</div>
                    <div className="mpg-stat-label">Approved</div>
                </div>
                <div className="mpg-stat">
                    <div className="mpg-stat-number">{stats.rejected}</div>
                    <div className="mpg-stat-label">Rejected</div>
                </div>
            </div>
        </div>
    );
}

/* ─────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────── */
export default function ManagePg() {
    const navigate = useNavigate();
    const [pgs, setPgs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredPgs, setFilteredPgs] = useState([]);
    const [ownerData, setOwnerData] = useState(null);
    const [ownerStats, setOwnerStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        rejected: 0
    });

    // Get logged-in owner's phone from localStorage
    const getLoggedInOwnerPhone = () => {
        const phone = localStorage.getItem('pgOwnerPhone') || localStorage.getItem('ownerPhone');
        const owner = localStorage.getItem('pgOwnerData');
        
        if (owner) {
            try {
                const ownerObj = JSON.parse(owner);
                return ownerObj.phone;
            } catch (e) {
                console.error('Error parsing owner data:', e);
            }
        }
        
        return phone;
    };

    // Fetch owner profile
    const fetchOwnerProfile = async (phone) => {
        try {
            const response = await fetch(`http://localhost:2006/get-pgowner?phone=${phone}`);
            const data = await response.json();
            
            if (data.success && data.data) {
                setOwnerData(data.data);
                console.log('✅ Owner profile fetched:', data.data);
                return data.data;
            } else {
                console.error('Failed to fetch owner profile:', data);
                return null;
            }
        } catch (error) {
            console.error('Error fetching owner profile:', error);
            return null;
        }
    };

    // Fetch PGs for specific owner
    const fetchOwnerPGs = async (ownerId) => {
        try {
            setLoading(true);
            
            console.log(`📥 Fetching PGs for owner ID: ${ownerId}`);
            
            const response = await fetch(`http://localhost:2006/pgowners/${ownerId}/pgs`);
            const data = await response.json();
            
            console.log('📦 Raw PGs data from server:', data);
            
            let pgsArray = [];
            
            if (data.success && data.data) {
                // Convert object to array
                const pgsObject = data.data;
                pgsArray = Object.keys(pgsObject).map(key => ({
                    id: key,
                    ...pgsObject[key]
                }));
            }
            
            console.log('📋 PGs array:', pgsArray);
            
            // Fetch images for each PG
            const pgsWithImages = await Promise.all(
                pgsArray.map(async (pg) => {
                    try {
                        console.log(`🖼️ Fetching images for PG: ${pg.id} (${pg.name})`);
                        
                        const imagesResponse = await fetch(`http://localhost:2006/api/images/pg/${pg.id}`);
                        const imagesData = await imagesResponse.json();
                        
                        console.log(`✅ Images for ${pg.name}:`, imagesData);
                        
                        return {
                            ...pg,
                            images: imagesData.success ? imagesData.data : []
                        };
                    } catch (error) {
                        console.error(`❌ Error fetching images for PG ${pg.id}:`, error);
                        return { ...pg, images: [] };
                    }
                })
            );
            
            console.log('🎯 Final PGs with images:', pgsWithImages);
            
            // Sort by date (newest first)
            pgsWithImages.sort((a, b) => {
                const dateA = a.createdAt ? new Date(a.createdAt) : new Date(0);
                const dateB = b.createdAt ? new Date(b.createdAt) : new Date(0);
                return dateB - dateA;
            });
            
            setPgs(pgsWithImages);
            setFilteredPgs(pgsWithImages);
            
            // Calculate stats
            const stats = {
                total: pgsWithImages.length,
                pending: pgsWithImages.filter(pg => pg.status === 'pending' || pg.approvalStatus === 'pending').length,
                approved: pgsWithImages.filter(pg => pg.status === 'approved' || pg.status === 'active').length,
                rejected: pgsWithImages.filter(pg => pg.status === 'rejected').length
            };
            setOwnerStats(stats);
            
            return pgsWithImages;
        } catch (error) {
            console.error('💥 Error fetching owner PGs:', error);
            return [];
        } finally {
            setLoading(false);
        }
    };

    // Main fetch function
    const fetchData = async () => {
        try {
            setLoading(true);
            
            const ownerPhone = getLoggedInOwnerPhone();
            
            if (!ownerPhone) {
                console.warn('⚠️ No logged-in owner found');
                setLoading(false);
                return;
            }
            
            console.log('🔍 Logged-in owner phone:', ownerPhone);
            
            // Fetch owner profile
            const owner = await fetchOwnerProfile(ownerPhone);
            
            if (owner && owner.pgOwnerId) {
                // Fetch PGs for this owner
                await fetchOwnerPGs(owner.pgOwnerId);
            } else {
                console.error('Owner not found or no ID available');
                setLoading(false);
            }
        } catch (error) {
            console.error('Error fetching data:', error);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Filter PGs based on search
    useEffect(() => {
        const filtered = pgs.filter(pg =>
            pg.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pg.city?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            pg.area?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        setFilteredPgs(filtered);
    }, [searchTerm, pgs]);

    // Handle delete
    const handleDelete = async (pgId, pgName) => {
        if (!window.confirm(`Are you sure you want to delete "${pgName}"?`)) {
            return;
        }

        try {
            setLoading(true);

            const response = await fetch(`http://localhost:2006/pgs/${pgId}`, {
                method: 'DELETE',
            });

            if (!response.ok) {
                throw new Error('Failed to delete PG');
            }

            // Remove from local state
            setPgs(prev => prev.filter(pg => pg.id !== pgId));
            alert('PG deleted successfully!');
            
            // Refresh data
            fetchData();
        } catch (error) {
            console.error('Error deleting PG:', error);
            alert('Failed to delete PG. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    // Handle view
    const handleView = (pgId) => {
        navigate(`/view/${pgId}`);
    };

    // Handle edit
    const handleEdit = (pgId) => {
        navigate(`/edit/${pgId}`);
    };

    // Handle add new
    const handleAdd = () => {
        navigate('/addpg');
    };

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    };

    // Get first letter for avatar
    const getInitial = (name) => {
        return name ? name.charAt(0).toUpperCase() : 'P';
    };

    // Get image URL from images array
    const getImageUrl = (pg) => {
        try {
            if (pg.images && pg.images.length > 0) {
                const firstImage = pg.images[0];
                
                if (firstImage.imageData) {
                    // Check if it's already a full data URL
                    if (firstImage.imageData.startsWith('data:image')) {
                        return firstImage.imageData;
                    } else {
                        // If it's just base64, add the prefix
                        return `data:image/jpeg;base64,${firstImage.imageData}`;
                    }
                }
            }
        } catch (error) {
            console.error('Error in getImageUrl:', error);
        }
        return null;
    };

    return (
        <MpgCtx.Provider value={{ navigate, ownerData }}>
            <style>{css}</style>

            {/* Topbar */}
            <MpgTopbar />

            <div className="mpg-layout">
                {/* Sidebar */}
                <MpgSidebar />

                {/* Main Content */}
                <main className="mpg-main">
                    {/* Breadcrumb */}
                    <div className="mpg-breadcrumb">
                        <span>Dashboard</span>
                        <span>›</span>
                        <span>Manage PG</span>
                    </div>

                    <h1 className="mpg-title">Manage PG</h1>
                    <p className="mpg-sub">View and manage all your PG listings in one place</p>

                    {/* Owner Profile Card */}
                    {ownerData && (
                        <OwnerProfileCard ownerData={ownerData} stats={ownerStats} />
                    )}

                    {/* Action Bar */}
                    <div className="mpg-action-bar">
                        <div className="mpg-search-wrap">
                            <span className="mpg-search-icon">🔍</span>
                            <input
                                type="text"
                                className="mpg-search-input"
                                placeholder="Search by PG name or location..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="mpg-add-btn" onClick={handleAdd}>
                            ➕ Add New PG
                        </button>
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="mpg-loading">
                            <div className="mpg-loading-spinner"></div>
                            <p>Loading your PGs...</p>
                        </div>
                    )}

                    {/* Empty State */}
                    {!loading && filteredPgs.length === 0 && (
                        <div className="mpg-empty">
                            <div className="mpg-empty-icon">🏠</div>
                            <h3>No PGs Found</h3>
                            <p>{searchTerm ? 'No matches for your search' : 'You haven\'t added any PG listings yet'}</p>
                            {!searchTerm && (
                                <button className="mpg-empty-btn" onClick={handleAdd}>
                                    Add Your First PG
                                </button>
                            )}
                        </div>
                    )}

                    {/* Table */}
                    {!loading && filteredPgs.length > 0 && (
                        <div className="mpg-table-container">
                            {/* Table Header */}
                            <div className="mpg-table-header">
                                <div>PG Name & Location</div>
                                <div>Status</div>
                                <div>Rent</div>
                                <div>Added On</div>
                                <div>Actions</div>
                            </div>

                            {/* Table Rows */}
                            {filteredPgs.map(pg => {
                                const imageUrl = getImageUrl(pg);
                                
                                return (
                                    <div className="mpg-table-row" key={pg.id}>
                                        <div className="mpg-pg-info">
                                            <div className="mpg-pg-image">
                                                {imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={pg.name}
                                                        style={{
                                                            width: '100%',
                                                            height: '100%',
                                                            objectFit: 'cover',
                                                            display: 'block'
                                                        }}
                                                        onError={(e) => {
                                                            console.error(`🔥 Image failed to load for ${pg.name}`);
                                                            e.target.style.display = 'none';
                                                            const parent = e.target.parentElement;
                                                            parent.innerHTML = getInitial(pg.name);
                                                            parent.style.display = 'grid';
                                                            parent.style.placeItems = 'center';
                                                            parent.style.background = 'linear-gradient(135deg, var(--or1), var(--or3))';
                                                            parent.style.color = 'white';
                                                            parent.style.fontWeight = 'bold';
                                                            parent.style.fontSize = '18px';
                                                        }}
                                                    />
                                                ) : (
                                                    <div style={{
                                                        width: '100%',
                                                        height: '100%',
                                                        display: 'grid',
                                                        placeItems: 'center',
                                                        background: 'linear-gradient(135deg, var(--or1), var(--or3))',
                                                        color: 'white',
                                                        fontWeight: 'bold',
                                                        fontSize: '18px'
                                                    }}>
                                                        {getInitial(pg.name)}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="mpg-pg-details">
                                                <h4>{pg.name || 'Unnamed PG'}</h4>
                                                <p>{pg.area ? pg.area : ''}</p>
                                                <p style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>{pg.city || ''}</p>
                                            </div>
                                        </div>
                                        <div>
                                            <span className={`mpg-status ${pg.status || 'pending'}`}>
                                                {(pg.status || 'pending').toUpperCase()}
                                            </span>
                                        </div>
                                        <div className="mpg-rent">
                                            ₹{pg.rent?.toLocaleString() || '0'} <small>/month</small>
                                        </div>
                                        <div className="mpg-date">
                                            {formatDate(pg.createdAt)}
                                        </div>
                                        <div className="mpg-actions">
                                            <button
                                                className="mpg-action-btn view"
                                                onClick={() => handleView(pg.id)}
                                                title="View PG"
                                            >
                                                👁️
                                            </button>
                                            <button
                                                className="mpg-action-btn edit"
                                                onClick={() => handleEdit(pg.id)}
                                                title="Edit PG"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                className="mpg-action-btn delete"
                                                onClick={() => handleDelete(pg.id, pg.name)}
                                                title="Delete PG"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </main>
            </div>
        </MpgCtx.Provider>
    );
}