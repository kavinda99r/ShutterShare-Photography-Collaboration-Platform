import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Pages/Home';
import ClientDashboard from './Pages/ClientDashboard';
import PhotographerDashboard from './Pages/PhotographerDashboard';
import Signup from './Pages/SignUp';
import Login from './Pages/Login';
import ForgotPassword from './Pages/ForgotPassword';
import Profile from './Pages/Profile';
import PhotographerDetails from './Pages/PhotographerDetails';
import Toasts from './components/Toasts';
import LegalPage from './Pages/LegalPage';
import ContactsProvider from './auth/ContactsContext';
import MessageToasts from './components/MessageToasts';
import { AuthProvider, GuestRoute, ProtectedRoute } from './auth/AuthContext';
function App() {
  return <>
      <Router>
        <AuthProvider>
          <ContactsProvider>
          <MessageToasts />
          <Routes>
            <Route path="/" element={<GuestRoute><Home /></GuestRoute>} />
            <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
            <Route path="/privacy-policy" element={<LegalPage title="Privacy Policy" />} />
            <Route path="/terms-and-conditions" element={<LegalPage title="Terms & Conditions" />} />
            <Route path="/client-dashboard" element={<ProtectedRoute role="client"><ClientDashboard /></ProtectedRoute>} />
            <Route path="/photographers/:photographerId" element={<ProtectedRoute role="client"><PhotographerDetails /></ProtectedRoute>} />
            <Route path="/photographer-dashboard" element={<ProtectedRoute role="photographer"><PhotographerDashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="*" element={<GuestRoute><Home /></GuestRoute>} />
          </Routes>
          </ContactsProvider>
        </AuthProvider>
      </Router>
      <Toasts />
    </>;
}
export default App;
