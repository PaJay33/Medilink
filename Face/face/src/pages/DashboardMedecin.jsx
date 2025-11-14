import React, { useState, useEffect } from 'react';
import { Users, Calendar, Activity, User, Plus } from 'lucide-react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';

const DashboardMedecin = ({ onNavigate }) => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    totalPatients: 0,
    todayAppointments: 0,
    monthConsultations: 0
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctorData();
  }, []);

  const fetchDoctorData = async () => {
    try {
      // Récupérer les rendez-vous du médecin
      const appointmentsRes = await fetch(`http://localhost:5002/rdv/doctor/${user._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const appointments = await appointmentsRes.json();

      // Enrichir avec les détails des patients
      const enrichedAppointments = await Promise.all(
        appointments.map(async (apt) => {
          try {
            const patientRes = await fetch(`http://localhost:5100/users/${apt.patientId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            const patient = await patientRes.json();
            
            return {
              ...apt,
              patientName: `${patient.data?.prenom} ${patient.data?.nom}`,
              patientEmail: patient.data?.email
            };
          } catch (error) {
            return { ...apt, patientName: 'Patient inconnu', patientEmail: '' };
          }
        })
      );

      // Calculer les statistiques
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const todayAppointments = appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= today && aptDate < tomorrow;
      });

      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const monthAppointments = appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= firstDayOfMonth;
      });

      // Récupérer les patients uniques
      const uniquePatients = [...new Set(appointments.map(apt => apt.patientId))];

      // Filtrer les rendez-vous à venir et les trier
      const upcoming = enrichedAppointments
        .filter(apt => {
          const aptDate = new Date(apt.date);
          return aptDate >= today && apt.status !== 'cancelled';
        })
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 5); // Prendre les 5 prochains

      setStats({
        totalPatients: uniquePatients.length,
        todayAppointments: todayAppointments.length,
        monthConsultations: monthAppointments.length
      });

      setUpcomingAppointments(upcoming);
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const aptDate = new Date(date);
    aptDate.setHours(0, 0, 0, 0);

    if (aptDate.getTime() === today.getTime()) {
      return "Aujourd'hui";
    }

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    if (aptDate.getTime() === tomorrow.getTime()) {
      return "Demain";
    }

    return date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
  };

  return (
    <DashboardLayout role="Doctor" onNavigate={onNavigate}>
      <div className="dashboard-page">
        <h2 className="page-title">Bienvenue, Dr. {user?.nom}</h2>

        {loading ? (
          <div className="loading-state">Chargement des données...</div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-header">
                  <h3>Mes Patients</h3>
                  <Users size={32} className="stat-icon blue" />
                </div>
                <p className="stat-value">{stats.totalPatients}</p>
                <p className="stat-label">Patients suivis</p>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <h3>Rendez-vous</h3>
                  <Calendar size={32} className="stat-icon green" />
                </div>
                <p className="stat-value">{stats.todayAppointments}</p>
                <p className="stat-label">Aujourd'hui</p>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <h3>Consultations</h3>
                  <Activity size={32} className="stat-icon purple" />
                </div>
                <p className="stat-value">{stats.monthConsultations}</p>
                <p className="stat-label">Ce mois-ci</p>
              </div>
            </div>

            <div className="content-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Prochains rendez-vous</h3>
                <button 
                  onClick={() => onNavigate('create-appointment')} 
                  className="btn btn-primary btn-small"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Plus size={16} />
                  Nouveau RDV
                </button>
              </div>

              {upcomingAppointments.length === 0 ? (
                <div className="empty-state">
                  <Calendar size={48} />
                  <p style={{ marginTop: '1rem', color: 'var(--gray-600)' }}>
                    Aucun rendez-vous à venir
                  </p>
                  <button 
                    onClick={() => onNavigate('create-appointment')} 
                    className="btn btn-primary"
                    style={{ marginTop: '1rem' }}
                  >
                    Créer un rendez-vous
                  </button>
                </div>
              ) : (
                <>
                  <div className="list-items">
                    {upcomingAppointments.map((rdv) => (
                      <div key={rdv._id} className="list-item">
                        <div className="list-item-content">
                          <div className="item-avatar blue">
                            <User size={20} />
                          </div>
                          <div>
                            <p className="item-title">{rdv.patientName}</p>
                            <p className="item-subtitle">
                              {formatDate(rdv.date)} • {rdv.motif || 'Consultation'}
                            </p>
                          </div>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <span className="item-time">{formatTime(rdv.date)}</span>
                          {rdv.status === 'pending' && (
                            <span className="badge badge-orange" style={{ display: 'block', marginTop: '0.25rem', fontSize: '0.75rem' }}>
                              En attente
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                  <button 
                    onClick={() => onNavigate('appointments-list')} 
                    className="btn btn-primary" 
                    style={{ marginTop: '1rem', width: '100%' }}
                  >
                    Voir tous les rendez-vous
                  </button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default DashboardMedecin;