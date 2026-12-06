import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './Pages/Home';
import ClientDashboard from './Pages/ClientDashboard';
import PhotographerDashboard from './Pages/PhotographerDashboard';
import Signup from './Pages/SignUp';
import Login from './Pages/Login';
function App() {
  return <>
      <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/login" element={<Login />} />
            <Route path="/client-dashboard" element={<ClientDashboard />} />
            <Route path="/photographer-dashboard" element={<PhotographerDashboard />} />
          </Routes>
      </Router>
    </>;
}
export default App;
