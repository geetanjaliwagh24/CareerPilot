import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

// Layouts
import StudentLayout from './layouts/StudentLayout';
import TNPLayout from './layouts/TNPLayout';

// Pages (Placeholders & Real)
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import Drives from './pages/student/Drives';
import Applications from './pages/student/Applications';
import Documents from './pages/student/Documents';
import TNPCompanies from './pages/tnp/Companies';

const Home = () => <div className="p-8">Student Home / Dashboard</div>;
const AIAssistant = () => <div className="p-8">AI Assistant</div>;
const Profile = () => <div className="p-8">My Profile</div>;

const TNPDashboard = () => <div className="p-8">TNP Dashboard</div>;

export default function App() {
  // Temporary mock role for development. In reality, read from AuthContext.
  const role = "student"; 
  const isAuthenticated = false; // toggle for testing

  return (
    <Router>
      <Routes>
        {/* Public Auth Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Student Routes */}
        {role === "student" && (
          <Route path="/" element={<StudentLayout />}>
            <Route index element={<Home />} />
            <Route path="drives" element={<Drives />} />
            <Route path="applications" element={<Applications />} />
            <Route path="documents" element={<Documents />} />
            <Route path="ai" element={<AIAssistant />} />
            <Route path="profile" element={<Profile />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        )}

        {/* TNP Routes */}
        {role === "tnp" && (
          <Route path="/" element={<TNPLayout />}>
            <Route index element={<TNPDashboard />} />
            <Route path="companies" element={<TNPCompanies />} />
            {/* Add notices, applications, etc */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        )}

        {/* Fallback */}
        <Route path="*" element={<div className="p-8 flex justify-center">Unauthorized or Not Found</div>} />
      </Routes>
    </Router>
  );
}
