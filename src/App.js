import logo from './logo.svg';
import './App.css';
import { BrowserRouter as Router,Routes,Route } from 'react-router-dom'
import Home from './components/Home';
import Signup from './components/Signup';
import Login from './components/Login';
import Header from './components/Header';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';
import AdminLogin from './components/Adminlogin';
import AddPgPage from './components/Addpgpage';
import AboutPage from './components/About';
import ManagePg from './components/ManagePg';
import AccountAccess from './components/AccountAccess';
import Profile from './components/Profile';
import AddRoommateDetails from './components/AddRoommate';
import FindRoommate from './components/FindRoomate';
import PGOwnerLogin from './components/PgOwnerLogin';
import PGOwnerSignup from './components/PgOwnerSignup';
import PgOwnerDashboard from './components/PgOwnerdashboard';
import AdminDashboard from './components/Admindashboard';
import ViewStatus from './components/ViewStatus';
import Pgowner from './components/Pgowner';
import ViewPg from './components/ViewPg';
import EditPg from './components/EditPg';
import PgDEtails from './components/PgDEtails';
import PgRequests from './components/PgRequests';
import MyBookings from './components/MyBookings';
import RoommateRequests from './components/RoommateRequest';
import SavedPg from './components/SavedPg';


function App() {
  return (
    <div>
      <Router>
        <Routes>
          <Route path='/'element={<Home/>}></Route>
          <Route path='/signup' element={<Signup/>}></Route>
          <Route path='/login' element={<Login/>}></Route>
          <Route path='/header'element={<Header/>}></Route>
          <Route path='/footer'element={<Footer/>}></Route>
          <Route path='/sidebar'element={<Sidebar/>}></Route>
          <Route path='/adminlogin'element={<AdminLogin/>}></Route>
          <Route path='/pgownerdashboard'element={<PgOwnerDashboard/>}></Route>
          <Route path='/addpg'element={<AddPgPage/>}></Route>
          <Route path='/about'element={<AboutPage/>}></Route>
          <Route path='/manage'element={<ManagePg/>}></Route>
          <Route path='/accountaccess'element={<AccountAccess/>}></Route>
          <Route path='/profile'element={<Profile/>}></Route>
          <Route path='/addroommate'element={<AddRoommateDetails/>}></Route>
          <Route path='/findroommate'element={<FindRoommate/>}></Route>
          <Route path='/pgownerlogin'element={<PGOwnerLogin/>}></Route>
          <Route path='/pgownersignup'element={<PGOwnerSignup/>}></Route>
          <Route path='/admindashboard'element={<AdminDashboard/>}></Route>
          <Route path='/viewstatus'element={<ViewStatus/>}></Route>
          <Route path='/pgowners'element={<Pgowner/>}></Route>
          <Route path='/view/:pgId'element={<ViewPg/>}></Route>
          <Route path='/edit/:pgId'element={<EditPg/>}></Route>
          <Route path='/pgdetails'element={<PgDEtails/>}></Route>
          <Route path='/viewrequests'element={<PgRequests/>}></Route>
          <Route path='/mybookings'element={<MyBookings/>}></Route>
          <Route path="/roommaterequest" element={<RoommateRequests/>}/>
          <Route path='/savedpg' element={<SavedPg/>}></Route>
        </Routes>
      </Router>
    </div>
  );
}

export default App;
