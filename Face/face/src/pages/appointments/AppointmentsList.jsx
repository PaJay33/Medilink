import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Search, Filter, Clock, CheckCircle, XCircle, AlertCircle, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const AppointmentsList = ({ onNavigate }) => {
  const { token, user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [filteredAppointments, setFilteredAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    fetchAppointments();
  }, []);

  useEffect(() => {
    filterAppointments();
  }, [searchTerm, filterStatus, appointments]);

  const fetchAppointments = async () => {
    try {
      let url = 'http://localhost:5002/rdv';
      
      // Adapter l'URL selon le rôle
      if (user.role === 'Doctor') {
        url = `http://localhost:5002/rdv/doctor/${user._id}`;
      } else if (user.role === 'Patient') {
        url = `http://localhost:5002/rdv/patient/${user._id}`;
      }

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      const data = await response.json();
      
      // Enrichir avec les détails patient/médecin
      const enrichedData = await Promise.all(data.map(async (apt) => {
        const [patientRes, doctorRes] = await Promise.all([
          fetch(`http://localhost:5100/users/${apt.patientId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          }),
          fetch(`http://localhost:5100/users/${apt.doctorId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
          })
        ]);

        const patient = await patientRes.json();
        const doctor = await doctorRes.json();

        return {
          ...apt,
          patientName: `${patient.data?.prenom} ${patient.data?.nom}`,
          doctorName: `Dr. ${doctor.data?.nom}`,
          patientEmail: patient.data?.email,
          doctorSpecialisation: doctor.data?.specialisation
        };
      }));

      setAppointments(enrichedData);
      setFilteredAppointments(enrichedData);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterAppointments = () => {
    let filtered = appointments;

    // Filtre par statut
    if (filterStatus !== 'all') {
      filtered = filtered.filter(apt => apt.status === filterStatus);
    }

    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(apt => 
        apt.patientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        apt.doctorName?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredAppointments(filtered);
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5002/rdv/${appointmentId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        fetchAppointments(); // Recharger la liste
        alert('Statut mis à jour avec succès');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async (appointmentId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous ?')) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5002/rdv/${appointmentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        fetchAppointments();
        alert('Rendez-vous supprimé');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'pending': { class: 'badge-orange', icon: AlertCircle, text: 'En attente' },
      'approved': { class: 'badge-green', icon: CheckCircle, text: 'Approuvé' },
      'cancelled': { class: 'badge-red', icon: XCircle, text: 'Annulé' }
    };
    return badges[status] || badges['pending'];
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDashboardRoute = () => {
    const routes = {
      'Admin': 'dashboard-admin',
      'Doctor': 'dashboard-medecin',
      'Patient': 'dashboard-patient'
    };
    return routes[user.role] || 'dashboard-patient';
  };

  return (
    <DashboardLayout role={user.role} onNavigate={onNavigate}>
      <div className="dashboard-page">
        <div className="page-header">
          <button 
            onClick={() => onNavigate(getDashboardRoute())} 
            className="btn-back"
          >
            <ArrowLeft size={20} />
            Retour au tableau de bord
          </button>
          <div className="page-header-content">
            <h2 className="page-title">Gestion des rendez-vous</h2>
            {user.role === 'Doctor' && (
              <button 
                onClick={() => onNavigate('create-appointment')} 
                className="btn btn-primary"
              >
                <Plus size={20} />
                Nouveau rendez-vous
              </button>
            )}
            {user.role === 'Patient' && (
              <button 
                onClick={() => onNavigate('request-appointment')} 
                className="btn btn-primary"
              >
                <Plus size={20} />
                Demander un rendez-vous
              </button>
            )}
          </div>
        </div>

        {/* Filtres */}
        <div className="filters-bar">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Rechercher par patient ou médecin..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <Filter size={20} />
            <select 
              value={filterStatus} 
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="all">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="approved">Approuvés</option>
              <option value="cancelled">Annulés</option>
            </select>
          </div>
        </div>

        {/* Statistiques rapides */}
        <div className="users-stats">
          <div className="user-stat-card">
            <span className="stat-number">{appointments.length}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="user-stat-card">
            <span className="stat-number">{appointments.filter(a => a.status === 'pending').length}</span>
            <span className="stat-label">En attente</span>
          </div>
          <div className="user-stat-card">
            <span className="stat-number">{appointments.filter(a => a.status === 'approved').length}</span>
            <span className="stat-label">Approuvés</span>
          </div>
          <div className="user-stat-card">
            <span className="stat-number">{appointments.filter(a => a.status === 'cancelled').length}</span>
            <span className="stat-label">Annulés</span>
          </div>
        </div>

        {/* Liste des rendez-vous */}
        <div className="content-card">
          {loading ? (
            <div className="loading-state">Chargement...</div>
          ) : filteredAppointments.length === 0 ? (
            <div className="empty-state">
              <Calendar size={64} />
              <h3>Aucun rendez-vous trouvé</h3>
              <p>
                {user.role === 'Doctor' 
                  ? 'Créez votre premier rendez-vous' 
                  : 'Aucun rendez-vous pour le moment'}
              </p>
            </div>
          ) : (
            <div className="appointments-list">
              {filteredAppointments.map((apt) => {
                const statusBadge = getStatusBadge(apt.status);
                const StatusIcon = statusBadge.icon;

                return (
                  <div key={apt._id} className="appointment-card">
                    <div className="appointment-header">
                      <div className="appointment-date">
                        <Calendar size={20} />
                        <span>{formatDate(apt.date)}</span>
                      </div>
                      <span className={`badge ${statusBadge.class}`}>
                        <StatusIcon size={14} />
                        {statusBadge.text}
                      </span>
                    </div>

                    <div className="appointment-body">
                      <div className="appointment-info">
                        {user.role !== 'Patient' && (
                          <div className="info-row">
                            <strong>Patient:</strong>
                            <span>{apt.patientName}</span>
                          </div>
                        )}
                        {user.role !== 'Doctor' && (
                          <div className="info-row">
                            <strong>Médecin:</strong>
                            <span>{apt.doctorName} - {apt.doctorSpecialisation}</span>
                          </div>
                        )}
                        {apt.motif && (
                          <div className="info-row">
                            <strong>Motif:</strong>
                            <span>{apt.motif}</span>
                          </div>
                        )}
                      </div>

                      <div className="appointment-actions">
                        <button 
                          onClick={() => onNavigate('appointment-details', { appointmentId: apt._id })}
                          className="btn-action btn-view"
                          style={{ background: 'var(--blue-50)', color: 'var(--blue-700)' }}
                        >
                          📋 Voir détails
                        </button>

                        {(user.role === 'Admin' || user.role === 'Doctor') && apt.status === 'pending' && (
                          <>
                            <button 
                              onClick={() => handleStatusChange(apt._id, 'approved')}
                              className="btn-action btn-approve"
                            >
                              <CheckCircle size={16} />
                              Approuver
                            </button>
                            <button 
                              onClick={() => handleStatusChange(apt._id, 'cancelled')}
                              className="btn-action btn-cancel"
                            >
                              <XCircle size={16} />
                              Refuser
                            </button>
                          </>
                        )}

                        {(user.role === 'Doctor' || user.role === 'Admin') && apt.status !== 'pending' && (
                          <button 
                            onClick={() => handleDelete(apt._id)}
                            className="btn-action btn-delete"
                          >
                            <XCircle size={16} />
                            Supprimer
                          </button>
                        )}

                        {user.role === 'Patient' && apt.status === 'pending' && (
                          <button 
                            onClick={() => handleDelete(apt._id)}
                            className="btn-action btn-cancel"
                          >
                            <XCircle size={16} />
                            Annuler ma demande
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AppointmentsList;