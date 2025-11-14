import React, { useState } from 'react';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import DashboardLayout from '../../components/Layout/DashboardLayout';
import { useAuth } from '../../context/AuthContext';

const AddUser = ({ onNavigate }) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    num: '',
    nas: '',
    sexe: 'Male',
    mdp: '',
    confirmMdp: '',
    role: 'Patient',
    specialisation: '',
    departement: ''
  });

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

    // Validation
    if (formData.mdp !== formData.confirmMdp) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.mdp.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    if (formData.role === 'Doctor' && (!formData.specialisation || !formData.departement)) {
      setError('La spécialisation et le département sont obligatoires pour un médecin');
      return;
    }

    setLoading(true);

    try {
      const userData = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
        num: formData.num,
        nas: formData.nas,
        sexe: formData.sexe,
        mdp: formData.mdp,
        role: formData.role
      };

      // Ajouter spécialisation et département uniquement pour Doctor
      if (formData.role === 'Doctor') {
        userData.specialisation = formData.specialisation;
        userData.departement = formData.departement;
      }

      const response = await fetch('http://localhost:5100/users/ajouter', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(userData)
      });

      const data = await response.json();

      if (data.success) {
        setSuccess(`${formData.role} ajouté(e) avec succès !`);
        // Réinitialiser le formulaire
        setFormData({
          nom: '',
          prenom: '',
          email: '',
          num: '',
          nas: '',
          sexe: 'Male',
          mdp: '',
          confirmMdp: '',
          role: 'Patient',
          specialisation: '',
          departement: ''
        });
        
        // Rediriger vers la liste après 2 secondes
        setTimeout(() => {
          onNavigate('users-list');
        }, 2000);
      } else {
        setError(data.message || 'Erreur lors de l\'ajout de l\'utilisateur');
      }
    } catch (err) {
      setError('Impossible de se connecter au serveur');
    } finally {
      setLoading(false);
    }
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
          <h2 className="page-title">Ajouter un utilisateur</h2>
        </div>

        {/* Alerts */}
        {error && (
          <div className="alert alert-error">
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {success && (
          <div className="alert alert-success">
            <AlertCircle size={20} />
            {success}
          </div>
        )}

        {/* Formulaire */}
        <div className="form-card">
          <div className="form-section">
            <h3 className="form-section-title">Type d'utilisateur</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Rôle *</label>
                <select 
                  name="role" 
                  value={formData.role} 
                  onChange={handleChange}
                  required
                >
                  <option value="Patient">Patient</option>
                  <option value="Doctor">Médecin</option>
                  <option value="Infirmier">Infirmier</option>
                  <option value="Admin">Administrateur</option>
                </select>
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">Informations personnelles</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Nom *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  placeholder="Diallo"
                />
              </div>

              <div className="form-group">
                <label>Prénom *</label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  placeholder="Amadou"
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Sexe *</label>
                <select 
                  name="sexe" 
                  value={formData.sexe} 
                  onChange={handleChange}
                  required
                >
                  <option value="Male">Masculin</option>
                  <option value="Female">Féminin</option>
                </select>
              </div>

              <div className="form-group">
                <label>NAS (13 chiffres) *</label>
                <input
                  type="text"
                  name="nas"
                  value={formData.nas}
                  onChange={handleChange}
                  required
                  placeholder="1234567890123"
                  maxLength="13"
                />
              </div>
            </div>
          </div>

          <div className="form-section">
            <h3 className="form-section-title">Contact</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  placeholder="amadou.diallo@exemple.com"
                />
              </div>

              <div className="form-group">
                <label>Téléphone *</label>
                <input
                  type="tel"
                  name="num"
                  value={formData.num}
                  onChange={handleChange}
                  required
                  placeholder="771234567"
                />
              </div>
            </div>
          </div>

          {/* Section spécifique médecin */}
          {formData.role === 'Doctor' && (
            <div className="form-section form-section-highlight">
              <h3 className="form-section-title">Informations médicales</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Spécialisation *</label>
                  <input
                    type="text"
                    name="specialisation"
                    value={formData.specialisation}
                    onChange={handleChange}
                    required
                    placeholder="Cardiologie, Pédiatrie, etc."
                  />
                </div>

                <div className="form-group">
                  <label>Département *</label>
                  <input
                    type="text"
                    name="departement"
                    value={formData.departement}
                    onChange={handleChange}
                    required
                    placeholder="Médecine interne, Chirurgie, etc."
                  />
                </div>
              </div>
            </div>
          )}

          <div className="form-section">
            <h3 className="form-section-title">Sécurité</h3>
            <div className="form-row">
              <div className="form-group">
                <label>Mot de passe *</label>
                <input
                  type="password"
                  name="mdp"
                  value={formData.mdp}
                  onChange={handleChange}
                  required
                  placeholder="Minimum 8 caractères"
                />
              </div>

              <div className="form-group">
                <label>Confirmer le mot de passe *</label>
                <input
                  type="password"
                  name="confirmMdp"
                  value={formData.confirmMdp}
                  onChange={handleChange}
                  required
                  placeholder="Retapez le mot de passe"
                />
              </div>
            </div>
          </div>

          {/* Boutons */}
          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => onNavigate('dashboard-admin')} 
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
              {loading ? 'Enregistrement...' : 'Enregistrer'}
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AddUser;