import React, { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, UserCircle, ArrowLeft } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const UsersList = ({ onNavigate }) => {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('Tous');

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [searchTerm, filterRole, users]);

  const fetchUsers = async () => {
    try {
      // Récupérer tous les utilisateurs
      const [patientsRes, doctorsRes] = await Promise.all([
        fetch('http://localhost:5100/users/patients'),
        fetch('http://localhost:5100/users/doctors')
      ]);

      const patients = await patientsRes.json();
      const doctors = await doctorsRes.json();

      const allUsers = [...patients, ...doctors];
      setUsers(allUsers);
      setFilteredUsers(allUsers);
    } catch (error) {
      console.error('Erreur lors du chargement des utilisateurs:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = users;

    // Filtre par rôle
    if (filterRole !== 'Tous') {
      filtered = filtered.filter(user => user.role === filterRole);
    }

    // Filtre par recherche
    if (searchTerm) {
      filtered = filtered.filter(user => 
        user.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredUsers(filtered);
  };

  const handleDelete = async (userId, userName) => {
    if (!window.confirm(`Êtes-vous sûr de vouloir supprimer ${userName} ?`)) {
      return;
    }

    try {
      const response = await fetch(`http://localhost:5100/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        setUsers(users.filter(user => user._id !== userId));
        alert('Utilisateur supprimé avec succès');
      } else {
        alert('Erreur lors de la suppression');
      }
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la suppression');
    }
  };

  const getRoleBadgeClass = (role) => {
    const classes = {
      'Doctor': 'badge-green',
      'Patient': 'badge-blue',
      'Infirmier': 'badge-purple',
      'Admin': 'badge-orange'
    };
    return classes[role] || 'badge-gray';
  };

  const getRoleLabel = (role) => {
    const labels = {
      'Doctor': 'Médecin',
      'Patient': 'Patient',
      'Infirmier': 'Infirmier',
      'Admin': 'Admin'
    };
    return labels[role] || role;
  };

  return (
    <DashboardLayout role="Admin" onNavigate={onNavigate}>
      <div className="dashboard-page">
        {/* Header */}
        <div className="page-header">
          <button 
            onClick={() => onNavigate('dashboard-admin')} 
            className="btn-back"
          >
            <ArrowLeft size={20} />
            Retour au tableau de bord
          </button>
          <div className="page-header-content">
            <h2 className="page-title">Gestion des utilisateurs</h2>
            <button 
              onClick={() => onNavigate('add-user')} 
              className="btn btn-primary"
            >
              <Plus size={20} />
              Ajouter un utilisateur
            </button>
          </div>
        </div>

        {/* Filtres */}
        <div className="filters-bar">
          <div className="search-box">
            <Search size={20} />
            <input
              type="text"
              placeholder="Rechercher par nom, prénom ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Rôle :</label>
            <select 
              value={filterRole} 
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="Tous">Tous</option>
              <option value="Doctor">Médecins</option>
              <option value="Patient">Patients</option>
              <option value="Infirmier">Infirmiers</option>
              <option value="Admin">Administrateurs</option>
            </select>
          </div>
        </div>

        {/* Statistiques rapides */}
        <div className="users-stats">
          <div className="user-stat-card">
            <span className="stat-number">{users.filter(u => u.role === 'Doctor').length}</span>
            <span className="stat-label">Médecins</span>
          </div>
          <div className="user-stat-card">
            <span className="stat-number">{users.filter(u => u.role === 'Patient').length}</span>
            <span className="stat-label">Patients</span>
          </div>
          <div className="user-stat-card">
            <span className="stat-number">{users.filter(u => u.role === 'Infirmier').length}</span>
            <span className="stat-label">Infirmiers</span>
          </div>
          <div className="user-stat-card">
            <span className="stat-number">{users.length}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>

        {/* Table des utilisateurs */}
        <div className="content-card">
          {loading ? (
            <div className="loading-state">Chargement...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="empty-state">
              <UserCircle size={64} />
              <h3>Aucun utilisateur trouvé</h3>
              <p>Essayez de modifier vos filtres de recherche</p>
            </div>
          ) : (
            <div className="users-table-wrapper">
              <table className="users-table">
                <thead>
                  <tr>
                    <th>Nom complet</th>
                    <th>Email</th>
                    <th>Téléphone</th>
                    <th>Rôle</th>
                    <th>Spécialisation</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((user) => (
                    <tr key={user._id}>
                      <td>
                        <div className="user-cell">
                          <div className="user-avatar-small">
                            {user.prenom[0]}{user.nom[0]}
                          </div>
                          <span>{user.prenom} {user.nom}</span>
                        </div>
                      </td>
                      <td>{user.email}</td>
                      <td>{user.num}</td>
                      <td>
                        <span className={`badge ${getRoleBadgeClass(user.role)}`}>
                          {getRoleLabel(user.role)}
                        </span>
                      </td>
                      <td>{user.specialisation || '-'}</td>
                      <td>
                        <div className="table-actions">
                          <button 
                            className="btn-icon btn-icon-edit"
                            title="Modifier"
                          >
                            <Edit size={16} />
                          </button>
                          <button 
                            className="btn-icon btn-icon-delete"
                            onClick={() => handleDelete(user._id, `${user.prenom} ${user.nom}`)}
                            title="Supprimer"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UsersList;