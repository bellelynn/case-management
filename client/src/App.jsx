import React from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { DashboardOutlined, FolderOutlined } from '@ant-design/icons';
import Dashboard from './pages/Dashboard';
import CaseList from './pages/CaseList';

export default function App() {
  return (
    <Router>
      <div className="app-layout">
        {/* Sidebar */}
        <aside className="sidebar">
          <div className="sidebar-logo">LEXIS</div>
          <nav className="sidebar-nav">
            <NavLink to="/" end className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <DashboardOutlined /> Dashboard
            </NavLink>
            <NavLink to="/cases" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}>
              <FolderOutlined /> Cases
            </NavLink>
          </nav>
          <div className="sidebar-footer">Law Firm Case Management</div>
        </aside>

        {/* Main Content */}
        <main className="main-content">
          <div className="content-card">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/cases" element={<CaseList />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}
