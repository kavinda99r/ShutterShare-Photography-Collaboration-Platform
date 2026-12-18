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
import { AuthProvider, GuestRoute, ProtectedRoute } from './auth/AuthContext';
function App() {
  return <>
      <Router>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<GuestRoute><Home /></GuestRoute>} />
            <Route path="/signup" element={<GuestRoute><Signup /></GuestRoute>} />
            <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
            <Route path="/forgot-password" element={<GuestRoute><ForgotPassword /></GuestRoute>} />
            <Route path="/client-dashboard" element={<ProtectedRoute role="client"><ClientDashboard /></ProtectedRoute>} />
            <Route path="/photographers/:photographerId" element={<ProtectedRoute role="client"><PhotographerDetails /></ProtectedRoute>} />
            <Route path="/photographer-dashboard" element={<ProtectedRoute role="photographer"><PhotographerDashboard /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="*" element={<GuestRoute><Home /></GuestRoute>} />
          </Routes>
        </AuthProvider>
      </Router>
      <Toasts />
    </>;
}
export default App;
