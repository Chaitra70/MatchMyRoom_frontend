import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { 
  User, Calendar, MapPin, Home, Camera, 
  Coffee, Moon, BookOpen, Users, Map,
  ArrowLeft, Upload, IndianRupee, X, Plus,
  Loader
} from "lucide-react";

export default function AddRoommateDetails() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [userPhone, setUserPhone] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  
  const [formData, setFormData] = useState({
    age: "",
    occupation: "",
    gender: "",
    city: "",
    location: "",
    budget: "",
    roomType: "",
    subjective: "",
    foodPreference: "",
    sleepHabit: "",
    studyHabit: "",
    lifestyle: ""
  });

  // Check login status on component mount
  useEffect(() => {
    const phone = localStorage.getItem("userPhone");
    const user = localStorage.getItem("user");
    
    if (!user || !phone) {
      // Redirect to login if not logged in
      navigate("/login");
      return;
    }
    
    setUserPhone(phone);
    setIsLoggedIn(true);
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleOpenMap = () => {
    const query = encodeURIComponent(formData.location || "India");
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  
  if (!isLoggedIn) {
    alert("Please login first");
    navigate("/login");
    return;
  }
  
  // Validate required fields
  if (!formData.age || !formData.occupation || !formData.gender || 
      !formData.city || !formData.location || !formData.budget || !formData.roomType) {
    alert("Please fill all required fields");
    return;
  }
  
  setSubmitLoading(true);
  
  try {
    // Prepare data for API
    const apiData = {
      phone: userPhone,
      ...formData,
      budget: parseFloat(formData.budget),
      photos: [] // No photos
    };
    
    console.log("Submitting to:", "http://localhost:2006/add-roommate-details");
    console.log("Data:", apiData);
    
    const response = await fetch("http://localhost:2006/add-roommate-details", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(apiData)
    });
    
    console.log("Response status:", response.status);
    
    const result = await response.json();
    console.log("Response data:", result);
    
    if (result.success) {
      alert("Roommate details added successfully!");
      // Reset form
      setFormData({
        age: "",
        occupation: "",
        gender: "",
        city: "",
        location: "",
        budget: "",
        roomType: "",
        subjective: "",
        foodPreference: "",
        sleepHabit: "",
        studyHabit: "",
        lifestyle: ""
      });
    } else {
      alert(result.message || "Failed to add details");
    }
  } catch (error) {
    console.error("Submit error details:", error);
    alert(`Error: ${error.message}. Please make sure backend is running on port 2006.`);
  } finally {
    setSubmitLoading(false);
  }
};
  if (!isLoggedIn) {
    return (
      <div className="add-roommate-page">
        <div className="container" style={{ textAlign: "center", padding: "50px" }}>
          <p>Please login to add roommate details</p>
          <button onClick={() => navigate("/login")}>Go to Login</button>
        </div>
      </div>
    );
  }

  return (
    <div className="add-roommate-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .add-roommate-page {
          min-height: 100vh;
          background: #f8f6ea;
          font-family: 'DM Sans', sans-serif;
          padding: 30px 20px;
        }

        .container {
          max-width: 1000px;
          margin: 0 auto;
          background: white;
          border-radius: 30px;
          box-shadow: 0 22px 40px rgba(0,0,0,0.35);
          overflow: hidden;
          animation: fadeIn 0.5s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Header */
        .header {
          background: #e76d13;
          padding: 25px 30px;
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .back-btn {
          width: 45px;
          height: 45px;
          background: #ea8c47;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #edeae7;
          cursor: pointer;
          transition: all 0.3s ease;
          border: 1px solid rgba(234,140,71,0.3);
        }

        .back-btn:hover {
          background: #ea8c47;
          color: white;
          transform: translateX(-3px);
        }

        .header h1 {
          color: white;
          font-size: 28px;
          font-weight: 600;
          flex: 1;
        }

        .date-badge {
          background: rgba(234,140,71,0.15);
          border: 1px solid rgba(234,140,71,0.3);
          border-radius: 50px;
          padding: 8px 18px;
          color: #ea8c47;
          font-size: 14px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        /* Form Content */
        .form-content {
          padding: 30px;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          padding-bottom: 10px;
          border-bottom: 2px solid #f0e8e0;
        }

        .section-title h2 {
          font-size: 20px;
          font-weight: 600;
          color: #1a0a00;
        }

        .section-icon {
          width: 35px;
          height: 35px;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
        }

        /* Grid Layout */
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-bottom: 30px;
        }

        .form-group {
          margin-bottom: 5px;
        }

        .form-group.full-width {
          grid-column: span 2;
        }

        .form-label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          color: #555;
          margin-bottom: 8px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          color: #ea8c47;
          z-index: 1;
        }

        .map-button {
          position: absolute;
          right: 10px;
          top: 50%;
          transform: translateY(-50%);
          background: #f8f6ea;
          border: 2px solid #edddd0;
          border-radius: 10px;
          padding: 8px 15px;
          display: flex;
          align-items: center;
          gap: 8px;
          color: #ea8c47;
          font-weight: 600;
          font-size: 14px;
          cursor: pointer;
          transition: all 0.3s ease;
          z-index: 1;
        }

        .map-button:hover {
          background: #ea8c47;
          color: white;
          border-color: #ea8c47;
        }

        select, input, textarea {
          width: 100%;
          padding: 14px 20px 14px 45px;
          background: #f8f6ea;
          border: 2px solid #edddd0;
          border-radius: 14px;
          font-size: 15px;
          color: #1a0a00;
          transition: all 0.3s ease;
          appearance: none;
          font-family: 'DM Sans', sans-serif;
        }

        .input-with-map input {
          padding-right: 120px;
        }

        textarea {
          padding: 14px 20px;
          min-height: 100px;
          resize: vertical;
        }

        select {
          cursor: pointer;
          background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23ea8c47' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E");
          background-repeat: no-repeat;
          background-position: right 15px center;
          background-size: 16px;
        }

        select:focus, input:focus, textarea:focus {
          outline: none;
          border-color: #ea8c47;
          background: white;
          box-shadow: 0 0 0 4px rgba(234,140,71,0.1);
        }

        /* Budget Input */
        .budget-input {
          padding-left: 45px;
        }

        /* Preferences Section */
        .preferences-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
          margin-top: 20px;
        }

        /* Submit Button */
        .submit-section {
          margin-top: 40px;
          padding-top: 20px;
          border-top: 2px solid #f0e8e0;
          display: flex;
          justify-content: flex-end;
        }

        .submit-btn {
          padding: 16px 40px;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          transition: all 0.3s ease;
          box-shadow: 0 8px 24px rgba(231,109,19,0.35);
        }

        .submit-btn:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 30px rgba(231,109,19,0.45);
        }

        .submit-btn:disabled {
          opacity: 0.6;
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

        @media (max-width: 768px) {
          .form-grid, .preferences-grid {
            grid-template-columns: 1fr;
          }
          
          .form-group.full-width {
            grid-column: span 1;
          }
          
          .header {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .date-badge {
            align-self: flex-start;
          }
          
          .input-with-map input {
            padding-right: 45px;
          }
          
          .map-button span {
            display: none;
          }
          
          .map-button {
            padding: 8px 10px;
          }
        }
      `}</style>

      <div className="container">
        {/* Header */}
        <div className="header">
          <div className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={20} />
          </div>
          <h1>Add Roommate Details</h1>
          <div className="date-badge">
            <Calendar size={14} />
            Date: {new Date().getDate()} / {new Date().getMonth() + 1}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="form-content">
          {/* Personal Details Section */}
          <div className="section-title">
            <div className="section-icon">
              <User size={18} />
            </div>
            <h2>Personal Details</h2>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Age *</label>
              <div className="input-wrapper">
                <select name="age" value={formData.age} onChange={handleChange} required>
                  <option value="">Select Age</option>
                  {[...Array(30)].map((_, i) => (
                    <option key={i} value={18 + i}>{18 + i} years</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Occupation *</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  name="occupation"
                  placeholder="e.g., Software Engineer, Student"
                  value={formData.occupation}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Gender *</label>
              <div className="input-wrapper">
                <select name="gender" value={formData.gender} onChange={handleChange} required>
                  <option value="">Select Gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">City *</label>
              <div className="input-wrapper">
                <input
                  type="text"
                  name="city"
                  placeholder="Enter your city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          {/* Room Details Section */}
          <div className="section-title" style={{ marginTop: '20px' }}>
            <div className="section-icon">
              <Home size={18} />
            </div>
            <h2>Room Details</h2>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Price (₹ per month) *</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <IndianRupee size={16} />
                </span>
                <input
                  type="number"
                  name="budget"
                  placeholder="Enter your price"
                  value={formData.budget}
                  onChange={handleChange}
                  className="budget-input"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Room type *</label>
              <div className="input-wrapper">
                <select name="roomType" value={formData.roomType} onChange={handleChange} required>
                  <option value="">Select Room Type</option>
                  <option value="single">Single Room</option>
                  <option value="double">Double Sharing</option>
                  <option value="triple">Triple Sharing</option>
                  <option value="four">Four Sharing</option>
                </select>
              </div>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Location *</label>
              <div className="input-wrapper input-with-map">
                <span className="input-icon">
                  <MapPin size={16} />
                </span>
                <input
                  type="text"
                  name="location"
                  placeholder="Enter your location"
                  value={formData.location}
                  onChange={handleChange}
                  required
                />
                <button 
                  type="button" 
                  className="map-button"
                  onClick={handleOpenMap}
                >
                  <Map size={16} />
                  <span>Open Map</span>
                </button>
              </div>
            </div>

            <div className="form-group full-width">
              <label className="form-label">Subjective</label>
              <div className="input-wrapper">
                <textarea
                  name="subjective"
                  placeholder="Any specific requirements or description"
                  value={formData.subjective}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          {/* Preferences Section */}
          <div className="section-title" style={{ marginTop: '20px' }}>
            <div className="section-icon">
              <Users size={18} />
            </div>
            <h2>Preferences</h2>
          </div>

          <div className="preferences-grid">
            <div className="form-group">
              <label className="form-label">Food preferences</label>
              <div className="input-wrapper">
                <select name="foodPreference" value={formData.foodPreference} onChange={handleChange}>
                  <option value="">Select Preference</option>
                  <option value="veg">Vegetarian</option>
                  <option value="non-veg">Non-Vegetarian</option>
                  <option value="egg">Eggetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Sleep habit</label>
              <div className="input-wrapper">
                <select name="sleepHabit" value={formData.sleepHabit} onChange={handleChange}>
                  <option value="">Select Habit</option>
                  <option value="early">Early Bird (10 PM - 6 AM)</option>
                  <option value="night">Night Owl (2 AM - 10 AM)</option>
                  <option value="flexible">Flexible</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Study Habits</label>
              <div className="input-wrapper">
                <select name="studyHabit" value={formData.studyHabit} onChange={handleChange}>
                  <option value="">Select Habit</option>
                  <option value="silent">Need Complete Silence</option>
                  <option value="moderate">Moderate Noise OK</option>
                  <option value="any">Any Environment</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Lifestyle</label>
              <div className="input-wrapper">
                <select name="lifestyle" value={formData.lifestyle} onChange={handleChange}>
                  <option value="">Select Lifestyle</option>
                  <option value="clean">Very Clean & Organized</option>
                  <option value="moderate">Moderately Clean</option>
                  <option value="casual">Casual/Messy</option>
                </select>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="submit-section">
            <button type="submit" className="submit-btn" disabled={submitLoading}>
              {submitLoading ? (
                <>
                  <Loader size={18} className="loader" />
                  Submitting...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Submit
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}