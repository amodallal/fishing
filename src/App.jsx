import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from '/src/pages/AuthPage';
import CaptainDashboard from '/src/pages/CaptainDashboard';
import GuestDashboard from '/src/pages/GuestDashboard';
import AnonymousBookingPage from '/src/pages/AnonymousBookingPage'; // ✅ Import your new page
import { getCurrentUser, logout } from '/src/services/authService';

const PrivateRoute = ({ children, roles, user }) => {
  if (!user) return <Navigate to="/auth" replace />;

  if (roles && !roles.includes(user.role)) {
    return user.role === "Captain" 
      ? <Navigate to="/captain-dashboard" replace /> 
      : <Navigate to="/guest-dashboard" replace />;
  }

  return children;
};

const App = () => {
  const [user, setUser] = useState(getCurrentUser());

  const handleAuthChange = () => {
    setUser(getCurrentUser()); // update state when login/logout happens
  };

  const handleLogout = () => {
    logout();
    handleAuthChange();
  };

  return (
    <Router>
      <Routes>
        {/* Auth Page */}
        <Route 
          path="/auth" 
          element={
            user 
              ? <Navigate to={user.role === 'Captain' ? '/captain-dashboard' : '/guest-dashboard'} replace />
              : <AuthPage onAuthSuccess={handleAuthChange} />
          } 
        />

        {/* Captain Dashboard */}
        <Route 
          path="/captain-dashboard" 
          element={
            <PrivateRoute roles={['Captain']} user={user}>
              <CaptainDashboard user={user} onLogout={handleLogout} />
            </PrivateRoute>
          } 
        />

        {/* Guest Dashboard */}
        <Route 
          path="/guest-dashboard" 
          element={
            <PrivateRoute roles={['Guest']} user={user}>
              <GuestDashboard user={user} onLogout={handleLogout} />
            </PrivateRoute>
          } 
        />

        {/* Anonymous Booking Page (public) */}
        <Route 
          path="/anonymous-booking" 
          element={<AnonymousBookingPage />} 
        />

        {/* Default route */}
        <Route 
          path="/" 
          element={
            user 
              ? <Navigate to={user.role === 'Captain' ? '/captain-dashboard' : '/guest-dashboard'} replace />
              : <Navigate to="/anonymous-booking" replace />
          } 
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
};

export default App;
