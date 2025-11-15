import React, { useState } from 'react';
import { Home, Users, Activity, Calendar, FileText, LogOut, Menu, X, User, BarChart3, Bed, UserCircle, Clock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const DashboardLayout = ({ children, role, onNavigate }) => {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const menuItems = {
    'Admin': [
      { icon: Home, label: 'Accueil', active: true, route: 'dashboard-admin' },
      { icon: Users, label: 'Gestion des utilisateurs', active: false, route: 'users-list' },
      { icon: BarChart3, label: 'Statistiques', active: false, route: 'dashboard-admin' },
    ],
    'Doctor': [
      { icon: Home, label: 'Accueil', active: true, route: 'dashboard-medecin' },
      { icon: Calendar, label: 'Calendrier', active: false, route: 'appointments-calendar' },
      { icon: Clock, label: 'Disponibilités', active: false, route: 'manage-availability' },
      { icon: Users, label: 'Mes patients', active: false, route: 'dashboard-medecin' },
      { icon: Calendar, label: 'Rendez-vous', active: false, route: 'appointments-list' },
      { icon: BarChart3, label: 'Statistiques', active: false, route: 'dashboard-medecin' },
    ],
    'Infirmier': [
      { icon: Home, label: 'Accueil', active: true, route: 'dashboard-infirmier' },
      { icon: Bed, label: 'Patients hospitalisés', active: false, route: 'dashboard-infirmier' },
      { icon: FileText, label: 'Observations', active: false, route: 'dashboard-infirmier' },
      { icon: BarChart3, label: 'Statistiques', active: false, route: 'dashboard-infirmier' },
    ],
    'Patient': [
      { icon: Home, label: 'Accueil', active: true, route: 'dashboard-patient' },
      { icon: Calendar, label: 'Mes rendez-vous', active: false, route: 'dashboard-patient' },
      { icon: FileText, label: 'Dossier médical', active: false, route: 'dashboard-patient' },
      { icon: UserCircle, label: 'Profil', active: false, route: 'dashboard-patient' },
    ],
  };

  const handleLogout = () => {
    logout();
    onNavigate('home');
  };

  return (
    <div className="dashboard-layout">
      <aside className={`sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-header">
          {sidebarOpen && (
            <div className="logo">
              <Activity size={32} />
              <span>MediLink</span>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="toggle-btn">
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="sidebar-nav">
          {menuItems[role]?.map((item, index) => (
            <button
              key={index}
              onClick={() => item.route && onNavigate(item.route)}
              className={`nav-item ${item.active ? 'active' : ''}`}
            >
              <item.icon size={20} />
              {sidebarOpen && <span>{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="nav-item logout">
            <LogOut size={20} />
            {sidebarOpen && <span>Déconnexion</span>}
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <h1>Tableau de bord {role === 'Doctor' ? 'Médecin' : role}</h1>
          <div className="user-info">
            <div className="user-details">
              <p className="user-name">{user?.prenom} {user?.nom}</p>
              <p className="user-role">{user?.role}</p>
            </div>
            <div className="user-avatar">
              <User size={24} />
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;