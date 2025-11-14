import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, User, Stethoscope, Clock, FileText, CheckCircle, XCircle, Edit, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const AppointmentDetails = ({ onNavigate, appointmentId }) => {
  const { token, user } = useAuth();
  const [appointment, setAppointment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (appointmentId) {
      fetchAppointmentDetails();
    }
  }, [appointmentId]);

  const fetchAppointmentDetails = async () => {
    try {
      const response = await fetch(`http://localhost:5002/rdv/${appointmentId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!response.ok) {
        throw new Error('Rendez-vous introuvable');
      }

      const data = await response.json();
      
      // Enrichir avec les détails patient et médecin
      const [patientRes, doctorRes] = await Promise.all([
        fetch(`http://localhost:5100/users/${data.patientId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5100/users/${data.doctorId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        })
      ]);

      const patient = await patientRes.json();
      const doctor = await doctorRes.json();

      setAppointment({
        ...data,
        patient: patient.data,
        doctor: doctor.data
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir ${newStatus === 'approved' ? 'approuver' : 'annuler'} ce rendez-vous ?`)) {
      return;
    }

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
        alert('Statut mis à jour avec succès');
        fetchAppointmentDetails();
      }
    } catch (error) {
      alert('Erreur lors de la mise à jour');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous ? Cette action est irréversible.')) {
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
        alert('Rendez-vous supprimé');
        onNavigate('appointments-list');
      }
    } catch (error) {
      alert('Erreur lors de la suppression');
    }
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

  const getStatusBadge = (status) => {
    const badges = {
      'pending': { class: 'badge-orange', text: 'En attente', icon: Clock },
      'approved': { class: 'badge-green', text: 'Approuvé', icon: CheckCircle },
      'cancelled': { class: 'badge-red', text: 'Annulé', icon: XCircle }
    };
    return badges[status] || badges['pending'];
  };

  const getDashboardRoute = () => {
    const routes = {
      'Admin': 'dashboard-admin',
      'Doctor': 'dashboard-medecin',
      'Patient': 'dashboard-patient'
    };
    return routes[user.role] || 'dashboard-patient';
  };

  if (loading) {
    return (
      <DashboardLayout role={user.role} onNavigate={onNavigate}>
        <div className="dashboard-page">
          <div className="loading-state">Chargement des détails...</div>
        </div>
      </DashboardLayout>
    );
  }

  if (error || !appointment) {
    return (
      <DashboardLayout role={user.role} onNavigate={onNavigate}>
        <div className="dashboard-page">
          <div className="alert alert-error">
            {error || 'Rendez-vous introuvable'}
          </div>
          <button onClick={() => onNavigate('appointments-list')} className="btn btn-primary">
            Retour à la liste
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const statusBadge = getStatusBadge(appointment.status);
  const StatusIcon = statusBadge.icon;

  return (
    <DashboardLayout role={user.role} onNavigate={onNavigate}>
      <div className="dashboard-page">
        <div className="page-header">
          <button 
            onClick={() => onNavigate('appointments-list')} 
            className="btn-back"
          >
            <ArrowLeft size={20} />
            Retour à la liste
          </button>
          <h2 className="page-title">Détails du rendez-vous</h2>
        </div>

        <div className="details-card">
          {/* En-tête avec statut */}
          <div className="details-header">
            <div>
              <h3 className="details-title">Rendez-vous médical</h3>
              <p className="details-subtitle">{formatDate(appointment.date)}</p>
            </div>
            <span className={`badge ${statusBadge.class}`} style={{ padding: '0.75rem 1.5rem', fontSize: '1rem' }}>
              <StatusIcon size={20} />
              {statusBadge.text}
            </span>
          </div>

          {/* Informations principales */}
          <div className="details-grid">
            {user.role !== 'Patient' && (
              <div className="details-section">
                <div className="section-header">
                  <User size={24} className="section-icon" />
                  <h4>Patient</h4>
                </div>
                <div className="section-content">
                  <p className="detail-name">{appointment.patient?.prenom} {appointment.patient?.nom}</p>
                  <p className="detail-info">📧 {appointment.patient?.email}</p>
                  <p className="detail-info">📱 {appointment.patient?.num}</p>
                  <p className="detail-info">
                    👤 {appointment.patient?.sexe === 'Male' ? 'Homme' : 'Femme'}
                  </p>
                </div>
              </div>
            )}

            {user.role !== 'Doctor' && (
              <div className="details-section">
                <div className="section-header">
                  <Stethoscope size={24} className="section-icon" />
                  <h4>Médecin</h4>
                </div>
                <div className="section-content">
                  <p className="detail-name">Dr. {appointment.doctor?.nom} {appointment.doctor?.prenom}</p>
                  <p className="detail-info">🏥 {appointment.doctor?.specialisation}</p>
                  <p className="detail-info">🏢 {appointment.doctor?.departement}</p>
                  <p className="detail-info">📧 {appointment.doctor?.email}</p>
                </div>
              </div>
            )}
          </div>

          {/* Détails de la consultation */}
          {appointment.motif && (
            <div className="details-section full-width">
              <div className="section-header">
                <FileText size={24} className="section-icon" />
                <h4>Motif de consultation</h4>
              </div>
              <div className="section-content">
                <p className="detail-text">{appointment.motif}</p>
              </div>
            </div>
          )}

          {appointment.notes && (
            <div className="details-section full-width">
              <div className="section-header">
                <FileText size={24} className="section-icon" />
                <h4>Notes additionnelles</h4>
              </div>
              <div className="section-content">
                <p className="detail-text">{appointment.notes}</p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="details-actions">
            {(user.role === 'Admin' || user.role === 'Doctor') && appointment.status === 'pending' && (
              <>
                <button 
                  onClick={() => handleStatusChange('approved')}
                  className="btn btn-primary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <CheckCircle size={20} />
                  Approuver le rendez-vous
                </button>
                <button 
                  onClick={() => handleStatusChange('cancelled')}
                  className="btn btn-secondary"
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                >
                  <XCircle size={20} />
                  Refuser
                </button>
              </>
            )}

            {(user.role === 'Doctor' || user.role === 'Admin') && appointment.status !== 'pending' && (
              <button 
                onClick={handleDelete}
                className="btn btn-danger"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'var(--red-600)', color: 'white' }}
              >
                <Trash2 size={20} />
                Supprimer
              </button>
            )}

            {user.role === 'Patient' && appointment.status === 'pending' && (
              <button 
                onClick={handleDelete}
                className="btn btn-secondary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
              >
                <XCircle size={20} />
                Annuler ma demande
              </button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AppointmentDetails;