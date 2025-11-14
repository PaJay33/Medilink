import React, { useState, useEffect } from 'react';
import { ArrowLeft, Send, Calendar as CalendarIcon, User, Clock, Stethoscope } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const RequestAppointment = ({ onNavigate }) => {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    doctorId: '',
    date: '',
    time: '',
    motif: '',
    notes: ''
  });

  useEffect(() => {
    fetchDoctors();
  }, []);

  const fetchDoctors = async () => {
    try {
      const response = await fetch('http://localhost:5100/users/doctors');
      const data = await response.json();
      setDoctors(data);
    } catch (error) {
      console.error('Erreur lors du chargement des médecins:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.doctorId || !formData.date || !formData.time) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    // Vérifier que la date est dans le futur
    const selectedDateTime = new Date(`${formData.date}T${formData.time}`);
    const now = new Date();
    
    if (selectedDateTime <= now) {
      setError('Veuillez sélectionner une date et heure futures');
      return;
    }

    setLoading(true);

    try {
      const appointmentDate = new Date(`${formData.date}T${formData.time}`);

      const response = await fetch('http://localhost:5002/rdv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          patientId: user._id,
          doctorId: formData.doctorId,
          date: appointmentDate.toISOString(),
          motif: formData.motif,
          notes: formData.notes
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Votre demande de rendez-vous a été envoyée avec succès ! Le médecin recevra une notification.');
        setFormData({
          doctorId: '',
          date: '',
          time: '',
          motif: '',
          notes: ''
        });
        
        setTimeout(() => {
          onNavigate('appointments-list');
        }, 3000);
      } else {
        setError(data.message || 'Erreur lors de la demande de rendez-vous');
      }
    } catch (err) {
      setError('Impossible de se connecter au serveur');
    } finally {
      setLoading(false);
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  return (
    <DashboardLayout role="Patient" onNavigate={onNavigate}>
      <div className="dashboard-page">
        <div className="page-header">
          <button 
            onClick={() => onNavigate('dashboard-patient')} 
            className="btn-back"
          >
            <ArrowLeft size={20} />
            Retour au tableau de bord
          </button>
          <h2 className="page-title">Demander un rendez-vous</h2>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            {success}
          </div>
        )}

        <div className="form-card">
          <div className="info-banner">
            <CalendarIcon size={20} />
            <div>
              <strong>Information importante</strong>
              <p>Votre demande sera envoyée au médecin qui devra l'approuver. Vous recevrez une notification une fois approuvée.</p>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">
              <Stethoscope size={20} />
              Choisir un médecin
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label>Médecin *</label>
                <select 
                  name="doctorId" 
                  value={formData.doctorId} 
                  onChange={handleChange}
                  required
                >
                  <option value="">Sélectionnez un médecin</option>
                  {doctors.map(doctor => (
                    <option key={doctor._id} value={doctor._id}>
                      Dr. {doctor.nom} {doctor.prenom} - {doctor.specialisation}
                    </option>
                  ))}
                </select>
                <small className="form-hint">
                  Choisissez le médecin selon votre besoin médical
                </small>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">
              <CalendarIcon size={20} />
              Date et heure souhaitées
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label>Date *</label>
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  min={getMinDate()}
                />
                <small className="form-hint">
                  Le rendez-vous doit être au moins demain
                </small>
              </div>

              <div className="form-group">
                <label>Heure préférée *</label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                  min="08:00"
                  max="18:00"
                />
                <small className="form-hint">
                  Entre 08h00 et 18h00
                </small>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">
              <Clock size={20} />
              Motif de consultation
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label>Motif *</label>
                <select
                  name="motif"
                  value={formData.motif}
                  onChange={handleChange}
                  required
                >
                  <option value="">Sélectionnez un motif</option>
                  <option value="Consultation générale">Consultation générale</option>
                  <option value="Contrôle de routine">Contrôle de routine</option>
                  <option value="Suivi de traitement">Suivi de traitement</option>
                  <option value="Renouvellement ordonnance">Renouvellement d'ordonnance</option>
                  <option value="Résultats d'examens">Résultats d'examens</option>
                  <option value="Douleur/Symptômes">Douleur ou symptômes</option>
                  <option value="Vaccination">Vaccination</option>
                  <option value="Certificat médical">Certificat médical</option>
                  <option value="Autre">Autre</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Détails additionnels (optionnel)</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Décrivez brièvement votre problème de santé, symptômes ou toute information pertinente pour le médecin..."
                />
                <small className="form-hint">
                  Ces informations aideront le médecin à mieux préparer votre consultation
                </small>
              </div>
            </div>
          </div>

          <div className="warning-banner">
            <div className="warning-icon">⚠️</div>
            <div>
              <strong>En cas d'urgence</strong>
              <p>Si vous avez une urgence médicale, appelez immédiatement le 15 (SAMU) ou rendez-vous aux urgences les plus proches.</p>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => onNavigate('dashboard-patient')} 
              className="btn btn-secondary"
            >
              Annuler
            </button>
            <button 
              onClick={handleSubmit} 
              disabled={loading}
              className="btn btn-primary"
            >
              <Send size={20} />
              {loading ? 'Envoi en cours...' : 'Envoyer la demande'}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default RequestAppointment;