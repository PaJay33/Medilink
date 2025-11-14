import React, { useState } from 'react';
import { Activity } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LoginPage = ({ onNavigate }) => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({ email: '', mdp: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5100/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        login(data.data, data.token);
        
        const roleRoutes = {
          'Admin': 'dashboard-admin',
          'Doctor': 'dashboard-medecin',
          'Infirmier': 'dashboard-infirmier',
          'Patient': 'dashboard-patient'
        };
        
        onNavigate(roleRoutes[data.data.role] || 'dashboard-patient');
      } else {
        setError(data.message || 'Erreur de connexion');
      }
    } catch (err) {
      setError('Impossible de se connecter au serveur');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <div className="login-header">
          <div className="logo">
            <Activity className="logo-icon" />
            <h1>MediLink Sénégal</h1>
          </div>
          <p>Connectez-vous à votre espace</p>
        </div>

        <div className="login-form-card">
          <h2>Connexion</h2>
          
          {error && (
            <div className="alert alert-error">
              {error}
            </div>
          )}

          <div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="votre@email.com"
              />
            </div>

            <div className="form-group">
              <label>Mot de passe</label>
              <input
                type="password"
                required
                value={formData.mdp}
                onChange={(e) => setFormData({ ...formData, mdp: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            <button onClick={handleSubmit} disabled={loading} className="btn btn-primary btn-full">
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </div>

          <div className="login-footer">
            <button onClick={() => onNavigate('home')} className="link-button">
              ← Retour à l'accueil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;