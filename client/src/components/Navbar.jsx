import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Navbar.css';

const Navbar = ({ isHomePage = false }) => {
  const location = useLocation();

  return (
    <nav className={`navbar ${isHomePage ? 'navbar-home' : 'navbar-fixed'}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-title">Night Safety Index</Link>
        <div className="navbar-links">
          <Link 
            to="/safety-checker" 
            className={location.pathname === '/safety-checker' ? 'active' : ''}
          >
            Safety Checker
          </Link>
          <Link 
            to="/route-advisor" 
            className={location.pathname === '/route-advisor' ? 'active' : ''}
          >
            Route Advisor
          </Link>
          <Link 
            to="/community-reports" 
            className={location.pathname === '/community-reports' ? 'active' : ''}
          >
            Community Reports
          </Link>
          <Link 
            to="/emergency-mode" 
            className={location.pathname === '/emergency-mode' ? 'active' : ''}
          >
            Emergency Mode
          </Link>
          <Link 
            to="/personalised-profile" 
            className={location.pathname === '/personalised-profile' ? 'active' : ''}
          >
            Personalised Safety Profile
          </Link>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
