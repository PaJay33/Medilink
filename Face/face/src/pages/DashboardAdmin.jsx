import React, { useState, useEffect } from 'react';
import { Users, Stethoscope, Activity, Calendar } from 'lucide-react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';

const DashboardAdmin = ({ onNavigate }) => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    doctors: 0,
    patients: 0,
    infirmiers: 0,
    totalAppointments: 0,
    pendingAppointments: 0,
    todayAppointments: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Récupérer les patients et médecins depuis l'API
      const [patientsRes, doctorsRes, appointmentsRes] = await Promise.all([
        fetch('http://localhost:5100/users/patients'),
        fetch('http://localhost:5100/users/doctors'),
        fetch('http://localhost:5002/rdv', {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const patients = await patientsRes.json();
      const doctors = await doctorsRes.json();
      const appointments = await appointmentsRes.json();

      // Combiner tous les utilisateurs
      const allUsers = [...patients, ...doctors];

      // Calculer les stats des rendez-vous
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayAppointments = appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= today && aptDate < tomorrow;
      });

      const pendingAppointments = appointments.filter(apt => apt.status === 'pending');

      // Calculer les statistiques
      setStats({
        totalUsers: allUsers.length,
        doctors: doctors.length,
        patients: patients.length,
        infirmiers: allUsers.filter(u => u.role === 'Infirmier').length,
        totalAppointments: appointments.length,
        pendingAppointments: pendingAppointments.length,
        todayAppointments: todayAppointments.length
      });
    } catch (error) {
      console.error('Erreur lors du chargement des statistiques:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="Admin" onNavigate={onNavigate}>
      <div className="dashboard-page">
        <h2 className="page-title">Bienvenue, Administrateur {user?.prenom}</h2>

        {loading ? (
          <div className="loading-state">Chargement des statistiques...</div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-header">
                  <h3>Utilisateurs</h3>
                  <Users size={32} className="stat-icon blue" />
                </div>
                <p className="stat-value">{stats.totalUsers}</p>
                <p className="stat-label">Total dans le système</p>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <h3>Médecins</h3>
                  <Stethoscope size={32} className="stat-icon green" />
                </div>
                <p className="stat-value">{stats.doctors}</p>
                <p className="stat-label">Actifs dans le système</p>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <h3>Patients</h3>
                  <Activity size={32} className="stat-icon purple" />
                </div>
                <p className="stat-value">{stats.patients}</p>
                <p className="stat-label">Enregistrés</p>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <h3>Infirmiers</h3>
                  <Activity size={32} className="stat-icon orange" />
                </div>
                <p className="stat-value">{stats.infirmiers}</p>
                <p className="stat-label">Dans le système</p>
              </div>
            </div>

            {/* Section Rendez-vous */}
            <div className="content-card">
              <h3>Vue d'ensemble des rendez-vous</h3>
              <div className="stats-grid" style={{ marginTop: '1rem' }}>
                <div className="stat-card" style={{ background: 'var(--blue-50)', border: '1px solid var(--blue-200)' }}>
                  <div className="stat-header">
                    <h3>Total RDV</h3>
                    <Calendar size={28} className="stat-icon blue" />
                  </div>
                  <p className="stat-value">{stats.totalAppointments}</p>
                  <p className="stat-label">Dans le système</p>
                </div>

                <div className="stat-card" style={{ background: '#fef3c7', border: '1px solid #fbbf24' }}>
                  <div className="stat-header">
                    <h3>En attente</h3>
                    <Calendar size={28} className="stat-icon orange" />
                  </div>
                  <p className="stat-value">{stats.pendingAppointments}</p>
                  <p className="stat-label">À approuver</p>
                </div>

                <div className="stat-card" style={{ background: 'var(--green-50)', border: '1px solid var(--green-200)' }}>
                  <div className="stat-header">
                    <h3>Aujourd'hui</h3>
                    <Calendar size={28} className="stat-icon green" />
                  </div>
                  <p className="stat-value">{stats.todayAppointments}</p>
                  <p className="stat-label">Rendez-vous du jour</p>
                </div>
              </div>

              {stats.pendingAppointments > 0 && (
                <div className="alert-info" style={{ 
                  marginTop: '1rem', 
                  padding: '1rem', 
                  background: '#fef3c7', 
                  border: '1px solid #fbbf24', 
                  borderRadius: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem'
                }}>
                  <span style={{ fontSize: '1.25rem' }}>⚠️</span>
                  <span style={{ color: '#92400e', fontWeight: '600' }}>
                    {stats.pendingAppointments} demande{stats.pendingAppointments > 1 ? 's' : ''} de rendez-vous en attente d'approbation
                  </span>
                </div>
              )}

              <button 
                onClick={() => onNavigate('appointments-list')} 
                className="btn btn-primary" 
                style={{ marginTop: '1rem', width: '100%' }}
              >
                Gérer les rendez-vous
              </button>
            </div>

            {/* Actions rapides */}
            <div className="content-card">
              <h3>Actions rapides</h3>
              <div className="actions-grid">
                <button onClick={() => onNavigate('add-user')} className="action-card blue">
                  <h4>Ajouter un utilisateur</h4>
                  <p>Créer un nouveau compte médecin, infirmier ou patient</p>
                </button>
                <button onClick={() => onNavigate('users-list')} className="action-card green">
                  <h4>Gérer les utilisateurs</h4>
                  <p>Voir, modifier ou supprimer des utilisateurs</p>
                </button>
                <button onClick={() => onNavigate('appointments-list')} className="action-card purple">
                  <h4>Gérer les rendez-vous</h4>
                  <p>Approuver, modifier ou supprimer des rendez-vous</p>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DashboardAdmin;