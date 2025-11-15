import React, { useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import DashboardAdmin from './pages/DashboardAdmin';
import DashboardMedecin from './pages/DashboardMedecin';
import DashboardInfirmier from './pages/DashboardInfirmier';
import DashboardPatient from './pages/DashboardPatient';
import AddUser from './pages/admin/AddUser';
import UsersList from './pages/admin/UsersList';
import CreateAppointment from './pages/appointments/CreateAppointment';
import AppointmentsList from './pages/appointments/AppointmentsList';
import RequestAppointment from './pages/appointments/RequestAppointment';
import AppointmentDetails from './pages/appointments/AppointmentDetails';
import AppointmentsCalendar from './pages/appointments/AppointmentsCalendar';
import ManageAvailability from './pages/appointments/ManageAvailability';
import DoctorAvailabilityView from './pages/appointments/DoctorAvailabilityView';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [appointmentId, setAppointmentId] = useState(null);

  const handleNavigate = (page, data) => {
    if (page === 'appointment-details' && data?.appointmentId) {
      setAppointmentId(data.appointmentId);
    }
    setCurrentPage(page);
  };

  return (
    <AuthProvider>
      {currentPage === 'home' && <HomePage onNavigate={handleNavigate} />}
      {currentPage === 'login' && <LoginPage onNavigate={handleNavigate} />}
      {currentPage === 'dashboard-admin' && <DashboardAdmin onNavigate={handleNavigate} />}
      {currentPage === 'dashboard-medecin' && <DashboardMedecin onNavigate={handleNavigate} />}
      {currentPage === 'dashboard-infirmier' && <DashboardInfirmier onNavigate={handleNavigate} />}
      {currentPage === 'dashboard-patient' && <DashboardPatient onNavigate={handleNavigate} />}
      {currentPage === 'add-user' && <AddUser onNavigate={handleNavigate} />}
      {currentPage === 'users-list' && <UsersList onNavigate={handleNavigate} />}
      {currentPage === 'create-appointment' && <CreateAppointment onNavigate={handleNavigate} />}
      {currentPage === 'appointments-list' && <AppointmentsList onNavigate={handleNavigate} />}
      {currentPage === 'request-appointment' && <RequestAppointment onNavigate={handleNavigate} />}
      {currentPage === 'appointment-details' && <AppointmentDetails onNavigate={handleNavigate} appointmentId={appointmentId} />}
      {currentPage === 'appointments-calendar' && <AppointmentsCalendar onNavigate={handleNavigate} />}
      {currentPage === 'manage-availability' && <ManageAvailability onNavigate={handleNavigate} />}
      {currentPage === 'doctor-availability' && <DoctorAvailabilityView onNavigate={handleNavigate} />}
    </AuthProvider>
  );
}

export default App;