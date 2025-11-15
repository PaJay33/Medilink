import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Plus, X, Coffee } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const AppointmentsCalendar = ({ onNavigate }) => {
  const { token, user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [daysOff, setDaysOff] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDayOffModal, setShowDayOffModal] = useState(false);
  const [dayOffReason, setDayOffReason] = useState('');

  useEffect(() => {
    fetchData();
  }, [currentDate]);

  const fetchData = async () => {
    try {
      const [appointmentsRes, daysOffRes] = await Promise.all([
        fetch(`http://localhost:5002/rdv/doctor/${user._id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch(`http://localhost:5002/schedule/days-off/${user._id}`)
      ]);

      const appointmentsData = await appointmentsRes.json();
      const daysOffData = await daysOffRes.json();

      // Enrichir avec les noms des patients
      const enrichedAppointments = await Promise.all(
        appointmentsData.map(async (apt) => {
          try {
            const patientRes = await fetch(`http://localhost:5100/users/${apt.patientId}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            const patient = await patientRes.json();
            return {
              ...apt,
              patientName: `${patient.data?.prenom} ${patient.data?.nom}`
            };
          } catch (error) {
            return { ...apt, patientName: 'Patient inconnu' };
          }
        })
      );

      setAppointments(enrichedAppointments);
      setDaysOff(daysOffData.success ? daysOffData.data : []);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const prevMonthDay = new Date(year, month, -i);
      days.push({ date: prevMonthDay, isCurrentMonth: false });
    }

    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ date: new Date(year, month, day), isCurrentMonth: true });
    }

    const remainingDays = 42 - days.length;
    for (let i = 1; i <= remainingDays; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }

    return days;
  };

  const getAppointmentsForDay = (date) => {
    return appointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return (
        aptDate.getDate() === date.getDate() &&
        aptDate.getMonth() === date.getMonth() &&
        aptDate.getFullYear() === date.getFullYear()
      );
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  };

  const isDayOff = (date) => {
    return daysOff.some(dayOff => {
      const offDate = new Date(dayOff.date);
      return (
        offDate.getDate() === date.getDate() &&
        offDate.getMonth() === date.getMonth() &&
        offDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const getDayOffInfo = (date) => {
    return daysOff.find(dayOff => {
      const offDate = new Date(dayOff.date);
      return (
        offDate.getDate() === date.getDate() &&
        offDate.getMonth() === date.getMonth() &&
        offDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const handleMarkDayOff = async () => {
    if (!selectedDate) return;

    try {
      const response = await fetch('http://localhost:5002/schedule/day-off', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          doctorId: user._id,
          date: selectedDate.toISOString().split('T')[0],
          reason: dayOffReason,
          type: 'vacation'
        })
      });

      if (response.ok) {
        setShowDayOffModal(false);
        setDayOffReason('');
        fetchData();
        alert('Jour de congé marqué avec succès');
      } else {
        const data = await response.json();
        alert(data.message || 'Erreur lors du marquage');
      }
    } catch (error) {
      alert('Erreur de connexion');
    }
  };

  const handleRemoveDayOff = async (dayOffId) => {
    if (!window.confirm('Retirer ce jour de congé ?')) return;

    try {
      const response = await fetch(`http://localhost:5002/schedule/day-off/${dayOffId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        fetchData();
        alert('Congé retiré');
      }
    } catch (error) {
      alert('Erreur lors de la suppression');
    }
  };

  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const formatMonthYear = (date) => {
    return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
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

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const handleDayClick = (date) => {
    if (!date.isCurrentMonth) return;
    setSelectedDate(date.date);
  };

  const days = getDaysInMonth(currentDate);
  const weekDays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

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
          <div className="page-header-content">
            <h2 className="page-title">Mon Calendrier</h2>
            <button 
              onClick={() => onNavigate('create-appointment')} 
              className="btn btn-primary"
            >
              <Plus size={20} />
              Nouveau RDV
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">Chargement du calendrier...</div>
        ) : (
          <div className="calendar-container">
            <div className="calendar-header">
              <div className="calendar-nav">
                <button onClick={goToPreviousMonth} className="btn-calendar-nav">
                  <ChevronLeft size={20} />
                </button>
                <h3 className="calendar-month">{formatMonthYear(currentDate)}</h3>
                <button onClick={goToNextMonth} className="btn-calendar-nav">
                  <ChevronRight size={20} />
                </button>
              </div>
              <button onClick={goToToday} className="btn btn-secondary btn-small">
                Aujourd'hui
              </button>
            </div>

            <div className="calendar-grid">
              {weekDays.map((day) => (
                <div key={day} className="calendar-weekday">
                  {day}
                </div>
              ))}

              {days.map((day, index) => {
                const dayAppointments = getAppointmentsForDay(day.date);
                const hasAppointments = dayAppointments.length > 0;
                const isTodayDate = isToday(day.date);
                const isOff = isDayOff(day.date);
                const dayOffInfo = getDayOffInfo(day.date);

                return (
                  <div
                    key={index}
                    className={`calendar-day ${!day.isCurrentMonth ? 'other-month' : ''} ${isTodayDate ? 'today' : ''} ${hasAppointments ? 'has-appointments' : ''} ${isOff ? 'day-off' : ''}`}
                    onClick={() => handleDayClick(day)}
                  >
                    <div className="day-number">{day.date.getDate()}</div>
                    
                    {isOff && (
                      <div className="day-off-badge">
                        <Coffee size={14} />
                        <span>Congé</span>
                      </div>
                    )}
                    
                    {hasAppointments && !isOff && (
                      <div className="day-appointments">
                        <div className="appointments-count">
                          {dayAppointments.length} RDV
                        </div>
                        <div className="appointments-preview">
                          {dayAppointments.slice(0, 2).map((apt, i) => (
                            <div key={i} className="appointment-preview-item">
                              <Clock size={10} />
                              <span>{formatTime(apt.date)}</span>
                            </div>
                          ))}
                          {dayAppointments.length > 2 && (
                            <div className="appointment-preview-more">
                              +{dayAppointments.length - 2}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {selectedDate && (
              <div className="calendar-sidebar">
                <div className="sidebar-header">
                  <h3>
                    {selectedDate.toLocaleDateString('fr-FR', { 
                      weekday: 'long', 
                      day: 'numeric', 
                      month: 'long' 
                    })}
                  </h3>
                  <button 
                    onClick={() => setSelectedDate(null)} 
                    className="btn-close"
                  >
                    ×
                  </button>
                </div>

                <div className="sidebar-content">
                  {isDayOff(selectedDate) ? (
                    <div className="day-off-info">
                      <Coffee size={48} />
                      <h4>Jour de congé</h4>
                      {getDayOffInfo(selectedDate)?.reason && (
                        <p>{getDayOffInfo(selectedDate).reason}</p>
                      )}
                      <button 
                        onClick={() => handleRemoveDayOff(getDayOffInfo(selectedDate)._id)}
                        className="btn btn-secondary"
                        style={{ marginTop: '1rem' }}
                      >
                        Retirer le congé
                      </button>
                    </div>
                  ) : getAppointmentsForDay(selectedDate).length === 0 ? (
                    <div className="empty-state">
                      <CalendarIcon size={48} />
                      <p>Aucun rendez-vous ce jour</p>
                      <div className="sidebar-actions">
                        <button 
                          onClick={() => onNavigate('create-appointment')}
                          className="btn btn-primary btn-small"
                        >
                          Créer un RDV
                        </button>
                        <button 
                          onClick={() => setShowDayOffModal(true)}
                          className="btn btn-secondary btn-small"
                        >
                          Marquer congé
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="day-appointments-list">
                        {getAppointmentsForDay(selectedDate).map((apt) => (
                          <div key={apt._id} className="appointment-card-small">
                            <div className="appointment-time">
                              <Clock size={16} />
                              {formatTime(apt.date)}
                            </div>
                            <div className="appointment-patient">
                              {apt.patientName}
                            </div>
                            {apt.motif && (
                              <div className="appointment-motif">
                                {apt.motif}
                              </div>
                            )}
                            <div className="appointment-actions-small">
                              <button 
                                onClick={() => onNavigate('appointment-details', { appointmentId: apt._id })}
                                className="btn-link"
                              >
                                Voir détails →
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      <button 
                        onClick={() => setShowDayOffModal(true)}
                        className="btn btn-secondary"
                        style={{ marginTop: '1rem', width: '100%' }}
                      >
                        <Coffee size={16} />
                        Marquer comme congé
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="calendar-legend">
          <div className="legend-item">
            <div className="legend-dot today-dot"></div>
            <span>Aujourd'hui</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot busy-dot"></div>
            <span>Avec rendez-vous</span>
          </div>
          <div className="legend-item">
            <div className="legend-dot off-dot"></div>
            <span>Congé</span>
          </div>
        </div>
      </div>

      {showDayOffModal && (
        <div className="modal-overlay" onClick={() => setShowDayOffModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Marquer comme congé</h3>
              <button onClick={() => setShowDayOffModal(false)} className="btn-close">×</button>
            </div>

            <div className="modal-body">
              <p>Date : <strong>{selectedDate?.toLocaleDateString('fr-FR')}</strong></p>
              <div className="form-group" style={{ marginTop: '1rem' }}>
                <label>Raison (optionnel)</label>
                <input
                  type="text"
                  value={dayOffReason}
                  onChange={(e) => setDayOffReason(e.target.value)}
                  placeholder="Ex: Congé annuel, Formation..."
                />
              </div>
            </div>

            <div className="form-actions">
              <button 
                onClick={() => setShowDayOffModal(false)} 
                className="btn btn-secondary"
              >
                Annuler
              </button>
              <button 
                onClick={handleMarkDayOff}
                className="btn btn-primary"
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AppointmentsCalendar;