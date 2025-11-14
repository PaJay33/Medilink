import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Calendar as CalendarIcon, User, Clock } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const CreateAppointment = ({ onNavigate }) => {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    patientId: '',
    date: '',
    time: '',
    motif: '',
    notes: ''
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await fetch('http://localhost:5100/users/patients');
      const data = await response.json();
      setPatients(data);
    } catch (error) {
      console.error('Erreur lors du chargement des patients:', error);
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

    if (!formData.patientId || !formData.date || !formData.time) {
      setError('Veuillez remplir tous les champs obligatoires');
      return;
    }

    setLoading(true);

    try {
      // Combiner date et heure
      const appointmentDate = new Date(`${formData.date}T${formData.time}`);

      const response = await fetch('http://localhost:5002/rdv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          patientId: formData.patientId,
          doctorId: user._id,
          date: appointmentDate.toISOString(),
          status: 'approved', // Médecin crée directement avec status approved
          motif: formData.motif,
          notes: formData.notes
        })
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess('Rendez-vous créé avec succès !');
        setFormData({
          patientId: '',
          date: '',
          time: '',
          motif: '',
          notes: ''
        });
        
        setTimeout(() => {
          onNavigate('appointments-list');
        }, 2000);
      } else {
        setError(data.message || 'Erreur lors de la création du rendez-vous');
      }
    } catch (err) {
      setError('Impossible de se connecter au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout role="Doctor" onNavigate={onNavigate}>
      <div className="dashboard-page">
        <div className="page-header">
          <button 
            onClick={() => onNavigate('dashboard-medecin')} 
            className="btn-back"
          >
            <ArrowLeft size={20} />
            Retour au tableau de bord
          </button>
          <h2 className="page-title">Créer un rendez-vous</h2>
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
          <div className="form-section">
            <h3 className="form-section-title">
              <User size={20} />
              Informations du patient
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label>Patient *</label>
                <select 
                  name="patientId" 
                  value={formData.patientId} 
                  onChange={handleChange}
                  required
                >
                  <option value="">Sélectionnez un patient</option>
                  {patients.map(patient => (
                    <option key={patient._id} value={patient._id}>
                      {patient.prenom} {patient.nom} - {patient.email}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">
              <CalendarIcon size={20} />
              Date et heure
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
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="form-group">
                <label>Heure *</label>
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">
              <Clock size={20} />
              Détails de la consultation
            </h3>
            <div className="form-row">
              <div className="form-group">
                <label>Motif de consultation</label>
                <input
                  type="text"
                  name="motif"
                  value={formData.motif}
                  onChange={handleChange}
                  placeholder="Ex: Consultation de suivi, Contrôle..."
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Notes additionnelles</label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleChange}
                  rows="4"
                  placeholder="Informations complémentaires..."
                />
              </div>
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => onNavigate('dashboard-medecin')} 
              className="btn btn-secondary"
            >
              Annuler
            </button>
            <button 
              onClick={handleSubmit} 
              disabled={loading}
              className="btn btn-primary"
            >
              <Save size={20} />
              {loading ? 'Enregistrement...' : 'Créer le rendez-vous'}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default CreateAppointment;