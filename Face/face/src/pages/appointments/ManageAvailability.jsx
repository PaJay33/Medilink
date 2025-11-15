import React, { useState, useEffect } from 'react';
import { ArrowLeft, Save, Clock, Coffee, Calendar, CheckCircle } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const ManageAvailability = ({ onNavigate }) => {
  const { token, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [configExists, setConfigExists] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  
  const [config, setConfig] = useState({
    workingDays: [1, 2, 3, 4, 5], // Lun-Ven par défaut
    workingHours: {
      start: '08:00',
      end: '18:00'
    },
    lunchBreak: {
      enabled: true,
      start: '12:00',
      end: '14:00'
    },
    appointmentDuration: 30,
    allowEmergency: true
  });

  const weekDays = [
    { value: 1, label: 'Lundi', short: 'Lun' },
    { value: 2, label: 'Mardi', short: 'Mar' },
    { value: 3, label: 'Mercredi', short: 'Mer' },
    { value: 4, label: 'Jeudi', short: 'Jeu' },
    { value: 5, label: 'Vendredi', short: 'Ven' },
    { value: 6, label: 'Samedi', short: 'Sam' },
    { value: 0, label: 'Dimanche', short: 'Dim' }
  ];

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch(`http://localhost:5002/schedule/config/${user._id}`);
      const data = await response.json();
      
      if (data.success) {
        setConfig(data.data);
        setConfigExists(true);
      }
    } catch (error) {
      console.log('Aucune configuration trouvée, utilisation des valeurs par défaut');
    }
  };

  const toggleWorkingDay = (day) => {
    if (config.workingDays.includes(day)) {
      setConfig({
        ...config,
        workingDays: config.workingDays.filter(d => d !== day)
      });
    } else {
      setConfig({
        ...config,
        workingDays: [...config.workingDays, day].sort((a, b) => a - b)
      });
    }
  };

  const handleSave = async () => {
    setError('');
    setSuccess('');

    // Validation
    if (config.workingDays.length === 0) {
      setError('Veuillez sélectionner au moins un jour de travail');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5002/schedule/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: user._id,
          ...config
        })
      });

      const data = await response.json();

      if (data.success) {
        setSuccess('Configuration sauvegardée avec succès !');
        setConfigExists(true);
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(data.message || 'Erreur lors de la sauvegarde');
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
          <button onClick={() => onNavigate('dashboard-medecin')} className="btn-back">
            <ArrowLeft size={20} />
            Retour au tableau de bord
          </button>
          <h2 className="page-title">Configuration de mes horaires</h2>
        </div>

        {success && (
          <div className="alert alert-success">
            <CheckCircle size={20} />
            {success}
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <div className="info-banner" style={{ marginBottom: '2rem' }}>
          <Calendar size={20} />
          <div>
            <strong>Configuration unique et automatique</strong>
            <p>Définissez vos horaires une seule fois. Le système générera automatiquement tous vos créneaux disponibles. Pour marquer des congés, utilisez le calendrier.</p>
          </div>
        </div>

        {/* Jours de travail */}
        <div className="config-section">
          <div className="section-header">
            <Calendar size={24} />
            <h3>Jours de travail</h3>
          </div>
          <p className="section-description">Sélectionnez les jours où vous travaillez habituellement</p>
          
          <div className="days-grid">
            {weekDays.map(day => (
              <button
                key={day.value}
                onClick={() => toggleWorkingDay(day.value)}
                className={`day-button ${config.workingDays.includes(day.value) ? 'active' : ''}`}
              >
                <span className="day-short">{day.short}</span>
                <span className="day-label">{day.label}</span>
                {config.workingDays.includes(day.value) && (
                  <CheckCircle size={18} className="day-check" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Horaires de travail */}
        <div className="config-section">
          <div className="section-header">
            <Clock size={24} />
            <h3>Horaires de travail</h3>
          </div>
          <p className="section-description">Définissez votre plage horaire quotidienne</p>
          
          <div className="form-row">
            <div className="form-group">
              <label>Heure de début</label>
              <input
                type="time"
                value={config.workingHours.start}
                onChange={(e) => setConfig({
                  ...config,
                  workingHours: { ...config.workingHours, start: e.target.value }
                })}
                className="time-input"
              />
            </div>
            <div className="form-group">
              <label>Heure de fin</label>
              <input
                type="time"
                value={config.workingHours.end}
                onChange={(e) => setConfig({
                  ...config,
                  workingHours: { ...config.workingHours, end: e.target.value }
                })}
                className="time-input"
              />
            </div>
          </div>
        </div>

        {/* Pause déjeuner */}
        <div className="config-section">
          <div className="section-header">
            <Coffee size={24} />
            <h3>Pause déjeuner</h3>
          </div>
          
          <div className="checkbox-wrapper">
            <input
              type="checkbox"
              id="lunchBreakEnabled"
              checked={config.lunchBreak.enabled}
              onChange={(e) => setConfig({
                ...config,
                lunchBreak: { ...config.lunchBreak, enabled: e.target.checked }
              })}
            />
            <label htmlFor="lunchBreakEnabled">J'ai une pause déjeuner</label>
          </div>

          {config.lunchBreak.enabled && (
            <div className="form-row" style={{ marginTop: '1rem' }}>
              <div className="form-group">
                <label>Début de la pause</label>
                <input
                  type="time"
                  value={config.lunchBreak.start}
                  onChange={(e) => setConfig({
                    ...config,
                    lunchBreak: { ...config.lunchBreak, start: e.target.value }
                  })}
                  className="time-input"
                />
              </div>
              <div className="form-group">
                <label>Fin de la pause</label>
                <input
                  type="time"
                  value={config.lunchBreak.end}
                  onChange={(e) => setConfig({
                    ...config,
                    lunchBreak: { ...config.lunchBreak, end: e.target.value }
                  })}
                  className="time-input"
                />
              </div>
            </div>
          )}
        </div>

        {/* Durée des rendez-vous */}
        <div className="config-section">
          <div className="section-header">
            <Clock size={24} />
            <h3>Durée d'un rendez-vous</h3>
          </div>
          <p className="section-description">Combien de temps dure une consultation ?</p>
          
          <div className="duration-grid">
            {[15, 30, 45, 60].map(duration => (
              <button
                key={duration}
                onClick={() => setConfig({ ...config, appointmentDuration: duration })}
                className={`duration-button ${config.appointmentDuration === duration ? 'active' : ''}`}
              >
                <Clock size={24} />
                <span>{duration} min</span>
                {config.appointmentDuration === duration && (
                  <CheckCircle size={18} className="duration-check" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Bouton de sauvegarde */}
        <div className="form-actions" style={{ marginTop: '2rem' }}>
          <button 
            onClick={handleSave} 
            disabled={loading}
            className="btn btn-primary btn-large"
          >
            <Save size={20} />
            {loading ? 'Sauvegarde...' : configExists ? 'Mettre à jour la configuration' : 'Sauvegarder la configuration'}
          </button>
        </div>

        {configExists && (
          <div className="info-card" style={{ marginTop: '2rem' }}>
            <h4>✅ Configuration enregistrée</h4>
            <p>Vos horaires sont configurés. Le système génère automatiquement vos créneaux disponibles.</p>
            <button 
              onClick={() => onNavigate('appointments-calendar')}
              className="btn btn-secondary"
              style={{ marginTop: '1rem' }}
            >
              <Calendar size={20} />
              Voir mon calendrier
            </button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default ManageAvailability;