import React, { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const DoctorAvailabilityView = ({ onNavigate, selectedDoctorId }) => {
  const { token, user } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [selectedDoctor, setSelectedDoctor] = useState(selectedDoctorId || '');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchDoctors();
  }, []);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      fetchAvailableSlots();
    }
  }, [selectedDoctor, selectedDate]);

  const fetchDoctors = async () => {
    try {
      const response = await fetch('http://localhost:5100/users/doctors');
      const data = await response.json();
      setDoctors(data);
    } catch (error) {
      console.error('Erreur:', error);
    }
  };

  const fetchAvailableSlots = async () => {
    setLoading(true);
    setMessage('');
    
    try {
      // Utiliser la nouvelle API de génération automatique
      const response = await fetch(
        `http://localhost:5002/schedule/slots/${selectedDoctor}?date=${selectedDate}`
      );
      const data = await response.json();

      if (data.success) {
        if (data.data.length === 0) {
          setMessage(data.message || 'Aucun créneau disponible ce jour');
        }
        setAvailableSlots(data.data);
      } else {
        setMessage(data.message || 'Erreur lors du chargement des créneaux');
        setAvailableSlots([]);
      }
    } catch (error) {
      console.error('Erreur:', error);
      setMessage('Erreur de connexion au serveur');
      setAvailableSlots([]);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const handleSlotClick = (slot) => {
    if (!slot.isAvailable) return;
    
    const confirmed = window.confirm(
      `Demander un rendez-vous le ${selectedDate} à ${formatTime(slot.start)} ?`
    );
    
    if (confirmed) {
      onNavigate('request-appointment', {
        doctorId: selectedDoctor,
        date: selectedDate,
        time: formatTime(slot.start)
      });
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getDoctorInfo = () => {
    return doctors.find(d => d._id === selectedDoctor);
  };

  return (
    <DashboardLayout role={user.role} onNavigate={onNavigate}>
      <div className="dashboard-page">
        <div className="page-header">
          <button onClick={() => onNavigate('dashboard-patient')} className="btn-back">
            <ArrowLeft size={20} />
            Retour
          </button>
          <h2 className="page-title">Disponibilités des médecins</h2>
        </div>

        <div className="info-banner" style={{ marginBottom: '2rem' }}>
          <Calendar size={20} />
          <div>
            <strong>Système de réservation automatique</strong>
            <p>Sélectionnez un médecin et une date pour voir tous les créneaux disponibles générés automatiquement.</p>
          </div>
        </div>

        <div className="content-card">
          <div className="form-row">
            <div className="form-group">
              <label>Sélectionner un médecin</label>
              <select
                value={selectedDoctor}
                onChange={(e) => setSelectedDoctor(e.target.value)}
              >
                <option value="">Choisissez un médecin</option>
                {doctors.map(doctor => (
                  <option key={doctor._id} value={doctor._id}>
                    Dr. {doctor.nom} {doctor.prenom} - {doctor.specialisation}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Sélectionner une date</label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={getMinDate()}
              />
            </div>
          </div>

          {selectedDoctor && selectedDate && getDoctorInfo() && (
            <div className="doctor-info-banner">
              <div>
                <h4>Dr. {getDoctorInfo().nom} {getDoctorInfo().prenom}</h4>
                <p>{getDoctorInfo().specialisation} • {getDoctorInfo().departement}</p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="loading-state">
              <Loader size={48} className="spinner" />
              <p>Génération des créneaux disponibles...</p>
            </div>
          ) : message ? (
            <div className="empty-state">
              <Calendar size={48} />
              <p>{message}</p>
            </div>
          ) : selectedDoctor && selectedDate ? (
            <>
              <div className="availability-legend" style={{ marginTop: '2rem', marginBottom: '1rem' }}>
                <div className="legend-item">
                  <CheckCircle size={16} color="green" />
                  <span>Disponible</span>
                </div>
                <div className="legend-item">
                  <XCircle size={16} color="red" />
                  <span>Occupé</span>
                </div>
                <div className="legend-item">
                  <Clock size={16} color="gray" />
                  <span>Passé</span>
                </div>
              </div>

              {availableSlots.length > 0 ? (
                <>
                  <div className="slots-summary">
                    <strong>{availableSlots.filter(s => s.isAvailable).length}</strong> créneaux disponibles sur <strong>{availableSlots.length}</strong> au total
                  </div>

                  <div className="slots-grid">
                    {availableSlots.map((slot, index) => (
                      <div
                        key={index}
                        className={`slot-card ${
                          slot.isAvailable ? 'available' : 
                          slot.hasAppointment ? 'occupied' : 
                          slot.isPast ? 'past' :
                          'unavailable'
                        }`}
                        onClick={() => handleSlotClick(slot)}
                        style={{ 
                          cursor: slot.isAvailable ? 'pointer' : 'not-allowed',
                          opacity: slot.isPast ? 0.5 : 1
                        }}
                      >
                        <div className="slot-time">
                          {formatTime(slot.start)} - {formatTime(slot.end)}
                        </div>
                        <div className="slot-status">
                          {slot.isAvailable && (
                            <>
                              <CheckCircle size={16} />
                              <span>Disponible</span>
                            </>
                          )}
                          {slot.hasAppointment && (
                            <>
                              <XCircle size={16} />
                              <span>Occupé</span>
                            </>
                          )}
                          {slot.isPast && !slot.hasAppointment && (
                            <>
                              <Clock size={16} />
                              <span>Passé</span>
                            </>
                          )}
                          {!slot.isAvailable && !slot.hasAppointment && !slot.isPast && (
                            <span>Non disponible</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="empty-state">
                  <Calendar size={48} />
                  <p>Aucun créneau généré pour ce jour</p>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <Calendar size={48} />
              <p>Sélectionnez un médecin et une date pour voir les disponibilités</p>
            </div>
          )}
        </div>

        <div className="info-card" style={{ marginTop: '2rem' }}>
          <h4>💡 Comment ça marche ?</h4>
          <ul style={{ marginTop: '1rem', paddingLeft: '1.5rem' }}>
            <li>Les créneaux sont générés automatiquement selon les horaires du médecin</li>
            <li>Les pauses déjeuner sont automatiquement exclues</li>
            <li>Les jours de congé ne montrent aucun créneau</li>
            <li>Cliquez sur un créneau vert pour demander un rendez-vous</li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DoctorAvailabilityView;