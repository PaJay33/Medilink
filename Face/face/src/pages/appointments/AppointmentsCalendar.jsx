import React, { useState, useEffect } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock, Plus } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const AppointmentsCalendar = ({ onNavigate }) => {
  const { token, user } = useAuth();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [appointments, setAppointments] = useState([]);
  const [selectedDate, setSelectedDate] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAppointments();
  }, [currentDate]);

  const fetchAppointments = async () => {
    try {
      const response = await fetch(`http://localhost:5002/rdv/doctor/${user._id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await response.json();

      // Enrichir avec les noms des patients
      const enrichedData = await Promise.all(
        data.map(async (apt) => {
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

      setAppointments(enrichedData);
    } catch (error) {
      console.error('Erreur:', error);
    } finally {
      setLoading(false);
    }
  };

  // Obtenir les jours du mois
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Jours du mois précédent pour remplir la première semaine
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const prevMonthDay = new Date(year, month, -i);
      days.push({ date: prevMonthDay, isCurrentMonth: false });
    }

    // Jours du mois actuel
    for (let day = 1; day <= daysInMonth; day++) {
      days.push({ date: new Date(year, month, day), isCurrentMonth: true });
    }

    // Jours du mois suivant pour remplir la dernière semaine
    const remainingDays = 42 - days.length; // 6 semaines * 7 jours
    for (let i = 1; i <= remainingDays; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }

    return days;
  };

  // Obtenir les RDV d'un jour spécifique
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

  // Navigation du calendrier
  const goToPreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  };

  const goToNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  // Formater la date
  const formatMonthYear = (date) => {
    return date.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const isToday = (date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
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
            {/* Header du calendrier */}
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

            {/* Grille du calendrier */}
            <div className="calendar-grid">
              {/* Jours de la semaine */}
              {weekDays.map((day) => (
                <div key={day} className="calendar-weekday">
                  {day}
                </div>
              ))}

              {/* Jours du mois */}
              {days.map((day, index) => {
                const dayAppointments = getAppointmentsForDay(day.date);
                const hasAppointments = dayAppointments.length > 0;
                const isTodayDate = isToday(day.date);

                return (
                  <div
                    key={index}
                    className={`calendar-day ${!day.isCurrentMonth ? 'other-month' : ''} ${isTodayDate ? 'today' : ''} ${hasAppointments ? 'has-appointments' : ''}`}
                    onClick={() => setSelectedDate(day.date)}
                  >
                    <div className="day-number">{day.date.getDate()}</div>
                    {hasAppointments && (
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

            {/* Détails du jour sélectionné */}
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
                  {getAppointmentsForDay(selectedDate).length === 0 ? (
                    <div className="empty-state">
                      <CalendarIcon size={48} />
                      <p>Aucun rendez-vous ce jour</p>
                      <button 
                        onClick={() => onNavigate('create-appointment')}
                        className="btn btn-primary btn-small"
                        style={{ marginTop: '1rem' }}
                      >
                        Créer un RDV
                      </button>
                    </div>
                  ) : (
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
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Légende */}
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
            <div className="legend-dot free-dot"></div>
            <span>Disponible</span>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AppointmentsCalendar;