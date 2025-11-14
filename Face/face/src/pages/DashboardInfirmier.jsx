import React from 'react';
import { Bed, FileText, Activity } from 'lucide-react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';

const DashboardInfirmier = ({ onNavigate }) => {
  const { user } = useAuth();

  return (
    <DashboardLayout role="Infirmier" onNavigate={onNavigate}>
      <div className="dashboard-page">
        <h2 className="page-title">Bienvenue, {user?.prenom} {user?.nom}</h2>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-header">
              <h3>Hospitalisés</h3>
              <Bed size={32} className="stat-icon blue" />
            </div>
            <p className="stat-value">18</p>
            <p className="stat-label">Patients actuels</p>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <h3>Observations</h3>
              <FileText size={32} className="stat-icon green" />
            </div>
            <p className="stat-value">12</p>
            <p className="stat-label">À saisir aujourd'hui</p>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <h3>Soins</h3>
              <Activity size={32} className="stat-icon purple" />
            </div>
            <p className="stat-value">34</p>
            <p className="stat-label">Effectués ce jour</p>
          </div>
        </div>

        <div className="content-card">
          <h3>Patients prioritaires</h3>
          <div className="list-items">
            {[
              { patient: 'Ibrahima Ba', room: 'Chambre 204', status: 'Stable', priority: 'high' },
              { patient: 'Aissatou Diouf', room: 'Chambre 312', status: 'Surveillance', priority: 'medium' },
              { patient: 'Cheikh Fall', room: 'Chambre 108', status: 'Récupération', priority: 'low' },
            ].map((p, i) => (
              <div key={i} className="list-item">
                <div className="list-item-content">
                  <div className={`priority-dot ${p.priority}`}></div>
                  <div>
                    <p className="item-title">{p.patient}</p>
                    <p className="item-subtitle">{p.room} • {p.status}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardInfirmier;