import React, { useState, useEffect } from 'react';
import { Calendar, FileText, Stethoscope, Plus } from 'lucide-react';
import DashboardLayout from '../components/Layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';

const DashboardPatient = ({ onNavigate }) => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({
    upcomingAppointments: 0,
    totalDocuments: 0,
    doctorName: '',
    doctorSpecialisation: ''
  });
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPatientData();
  }, []);

  const fetchPatientData = async () => {
    try {
      // Récupérer les rendez-vous du patient
      const appointmentsRes = await fetch(`http://localhost:5002/rdv/patient/${user._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const appointments = await appointmentsRes.json();

      // Enrichir avec les détails des médecins
      const enrichedAppointments = await Promise.all(
        appointments.map(async (apt) => {
          try {
            const doctorRes = await fetch(`http://localhost:5100/users/${apt.doctorId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            const doctor = await doctorRes.json();
            
            return {
              ...apt,
              doctorName: `Dr. ${doctor.data?.nom}`,
              doctorSpecialisation: doctor.data?.specialisation
            };
          } catch (error) {
            return { ...apt, doctorName: 'Médecin inconnu', doctorSpecialisation: '' };
          }
        })
      );

      // Calculer les statistiques
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const upcoming = enrichedAppointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= today && apt.status !== 'cancelled';
      });

      // Trier par date
      const sortedUpcoming = upcoming.sort((a, b) => new Date(a.date) - new Date(b.date));

      // Trouver le médecin traitant (le plus fréquent)
      const doctorCounts = {};
      enrichedAppointments.forEach(apt => {
        if (apt.doctorId) {
          doctorCounts[apt.doctorId] = (doctorCounts[apt.doctorId] || 0) + 1;
        }
      });

      let mainDoctor = null;
      if (Object.keys(doctorCounts).length > 0) {
        const mainDoctorId = Object.keys(doctorCounts).reduce((a, b) => 
          doctorCounts[a] > doctorCounts[b] ? a : b
        );
        mainDoctor = enrichedAppointments.find(apt => apt.doctorId === mainDoctorId);
      }

      setStats({
        upcomingAppointments: upcoming.length,
        totalDocuments: 8, // Fictif pour l'instant
        doctorName: mainDoctor?.doctorName || 'Non attribué',
        doctorSpecialisation: mainDoctor?.doctorSpecialisation || ''
      });

      setUpcomingAppointments(sortedUpcoming.slice(0, 3)); // Prendre les 3 prochains
    } catch (error) {
      console.error('Erreur lors du chargement des données:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  };

  const formatTime = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusBadge = (status) => {
    const badges = {
      'pending': { class: 'badge-orange', text: 'En attente' },
      'approved': { class: 'badge-green', text: 'Confirmé' },
      'cancelled': { class: 'badge-red', text: 'Annulé' }
    };
    return badges[status] || badges['pending'];
  };

  return (
    <DashboardLayout role="Patient" onNavigate={onNavigate}>
      <div className="dashboard-page">
        <h2 className="page-title">Bienvenue, {user?.prenom} {user?.nom}</h2>

        {loading ? (
          <div className="loading-state">Chargement de vos informations...</div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-header">
                  <h3>Rendez-vous</h3>
                  <Calendar size={32} className="stat-icon blue" />
                </div>
                <p className="stat-value">{stats.upcomingAppointments}</p>
                <p className="stat-label">À venir</p>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <h3>Documents</h3>
                  <FileText size={32} className="stat-icon green" />
                </div>
                <p className="stat-value">{stats.totalDocuments}</p>
                <p className="stat-label">Dans votre dossier</p>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <h3>Médecin traitant</h3>
                  <Stethoscope size={32} className="stat-icon purple" />
                </div>
                <p className="stat-value" style={{ fontSize: '1.125rem' }}>{stats.doctorName}</p>
                <p className="stat-label">{stats.doctorSpecialisation}</p>
              </div>
            </div>

            <div className="content-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h3>Prochains rendez-vous</h3>
                <button 
                  onClick={() => onNavigate('request-appointment')} 
                  className="btn btn-primary btn-small"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <Plus size={16} />
                  Demander un RDV
                </button>
              </div>

              {upcomingAppointments.length === 0 ? (
                <div className="empty-state">
                  <Calendar size={48} />
                  <p style={{ marginTop: '1rem', color: 'var(--gray-600)' }}>
                    Vous n'avez aucun rendez-vous à venir
                  </p>
                  <button 
                    onClick={() => onNavigate('request-appointment')} 
                    className="btn btn-primary"
                    style={{ marginTop: '1rem' }}
                  >
                    Demander un rendez-vous
                  </button>
                </div>
              ) : (
                <>
                  <div className="list-items">
                    {upcomingAppointments.map((rdv) => {
                      const statusBadge = getStatusBadge(rdv.status);
                      return (
                        <div key={rdv._id} className="rdv-item">
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                              <p className="item-title">{rdv.motif || 'Consultation'}</p>
                              <span className={`badge ${statusBadge.class}`} style={{ fontSize: '0.75rem' }}>
                                {statusBadge.text}
                              </span>
                            </div>
                            <p className="item-subtitle">
                              {rdv.doctorName} • {formatDate(rdv.date)} à {formatTime(rdv.date)}
                            </p>
                          </div>
                          <button 
                            onClick={() => onNavigate('appointments-list')}
                            className="btn btn-primary btn-small"
                          >
                            Détails
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <button 
                    onClick={() => onNavigate('appointments-list')} 
                    className="btn btn-primary" 
                    style={{ marginTop: '1rem', width: '100%' }}
                  >
                    Voir tous mes rendez-vous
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

export default DashboardPatient;