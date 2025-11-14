import React from 'react';
import { Activity, Users, Stethoscope, BarChart3, Shield, Zap, ArrowRight, CheckCircle, Clock, Smartphone, TrendingUp, Star, Award, Heart, Calendar } from 'lucide-react';

const HomePage = ({ onNavigate }) => {
  return (
    <div className="home-page-modern">
      {/* Header */}
      <header className="header-modern">
        <div className="header-content-modern">
          <div className="logo-modern">
            <div className="logo-icon-wrapper">
              <Activity size={28} />
            </div>
            <span className="logo-text">MediLink Sénégal</span>
          </div>
          <button onClick={() => onNavigate('login')} className="btn-modern btn-primary-modern">
            Connexion
            <ArrowRight size={18} />
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero-modern">
        <div className="hero-container">
          <div className="hero-badge-modern">
            <Zap size={16} />
            <span>Solution N°1 au Sénégal • Certifiée ISO 27001</span>
          </div>
          
          <h1 className="hero-title-modern">
            Transformez votre établissement de santé
            <span className="gradient-text"> en hôpital intelligent</span>
          </h1>
          
          <p className="hero-description-modern">
            Gagnez jusqu'à <strong>40% de temps</strong> sur les tâches administratives. 
            MediLink centralise patients, rendez-vous, dossiers médicaux et statistiques 
            en une seule plateforme sécurisée.
          </p>

          <div className="hero-cta">
            <button onClick={() => onNavigate('login')} className="btn-hero-primary">
              Essayer gratuitement 30 jours
              <ArrowRight size={20} />
            </button>
            <p className="hero-cta-note">✓ Sans carte bancaire • ✓ Installation en 48h</p>
          </div>

          {/* Trust indicators */}
          <div className="trust-bar">
            <div className="trust-item">
              <Award size={20} />
              <span>Prix Innovation Santé 2024</span>
            </div>
            <div className="trust-item">
              <Shield size={20} />
              <span>Données cryptées</span>
            </div>
            <div className="trust-item">
              <Star size={20} />
              <span>4.9/5 sur 127 avis</span>
            </div>
          </div>

          {/* Stats avec impact */}
          <div className="hero-stats-modern">
            <div className="stat-modern">
              <strong>15+</strong>
              <span>Établissements</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-modern">
              <strong>500+</strong>
              <span>Professionnels</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-modern">
              <strong>10K+</strong>
              <span>Patients</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-modern">
              <strong>98%</strong>
              <span>Satisfaction</span>
            </div>
          </div>
        </div>

        <div className="hero-bg-blur hero-bg-blur-1"></div>
        <div className="hero-bg-blur hero-bg-blur-2"></div>
      </section>

      {/* Problèmes / Solutions */}
      <section className="problem-solution">
        <div className="problem-solution-container">
          <div className="problem-side">
            <span className="badge-red">Avant MediLink</span>
            <h2>Les défis quotidiens de votre établissement</h2>
            <ul className="problem-list">
              <li>❌ Dossiers papier perdus ou difficiles à retrouver</li>
              <li>❌ Double saisie des informations patients</li>
              <li>❌ Rendez-vous manqués par manque de rappels</li>
              <li>❌ Temps perdu à chercher les historiques médicaux</li>
              <li>❌ Difficultés à générer des rapports statistiques</li>
              <li>❌ Coordination compliquée entre services</li>
            </ul>
          </div>
          <div className="solution-side">
            <span className="badge-green">Avec MediLink</span>
            <h2>Des solutions concrètes à vos problèmes</h2>
            <ul className="solution-list">
              <li><CheckCircle size={20} /> Tous les dossiers centralisés et accessibles en 2 clics</li>
              <li><CheckCircle size={20} /> Saisie unique, données synchronisées partout</li>
              <li><CheckCircle size={20} /> SMS et emails automatiques aux patients</li>
              <li><CheckCircle size={20} /> Historique complet en quelques secondes</li>
              <li><CheckCircle size={20} /> Rapports automatiques exportables en PDF/Excel</li>
              <li><CheckCircle size={20} /> Communication instantanée entre équipes</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Features avec bénéfices */}
      <section className="features-benefits">
        <div className="features-benefits-container">
          <h2 className="section-title-modern">Tout ce dont vous avez besoin, en un seul endroit</h2>
          <p className="section-subtitle-sales">Découvrez comment MediLink simplifie chaque aspect de votre gestion hospitalière</p>
          
          <div className="features-container">
            <div className="feature-modern feature-highlight">
              <div className="feature-icon-modern blue-modern">
                <Users size={28} />
              </div>
              <h3>Gestion patients intelligente</h3>
              <p>Dossiers médicaux électroniques complets avec historique, allergies, traitements en cours. Recherche instantanée par nom, NAS ou téléphone.</p>
              <div className="feature-benefit">
                <TrendingUp size={16} />
                <span>Gain de temps : 15 min par patient</span>
              </div>
            </div>

            <div className="feature-modern">
              <div className="feature-icon-modern green-modern">
                <Calendar size={28} />
              </div>
              <h3>Agenda & rendez-vous</h3>
              <p>Planning intelligent avec disponibilités en temps réel. Rappels automatiques par SMS. Réduction de 70% des absences.</p>
              <div className="feature-benefit">
                <Clock size={16} />
                <span>-70% de rendez-vous manqués</span>
              </div>
            </div>

            <div className="feature-modern">
              <div className="feature-icon-modern purple-modern">
                <BarChart3 size={28} />
              </div>
              <h3>Statistiques & rapports</h3>
              <p>Tableaux de bord en temps réel. Suivi des performances, taux d'occupation, revenus. Exportation Excel/PDF en 1 clic.</p>
              <div className="feature-benefit">
                <TrendingUp size={16} />
                <span>Décisions 3x plus rapides</span>
              </div>
            </div>

            <div className="feature-modern">
              <div className="feature-icon-modern orange-modern">
                <Stethoscope size={28} />
              </div>
              <h3>Prescriptions électroniques</h3>
              <p>Base de données de médicaments intégrée. Détection automatique des interactions. Ordonnances imprimables ou envoyées par email.</p>
              <div className="feature-benefit">
                <Shield size={16} />
                <span>Zéro erreur de prescription</span>
              </div>
            </div>

            <div className="feature-modern">
              <div className="feature-icon-modern blue-modern">
                <Smartphone size={28} />
              </div>
              <h3>Accessible partout</h3>
              <p>Interface responsive sur ordinateur, tablette, smartphone. Fonctionne même avec connexion limitée. Synchronisation automatique.</p>
              <div className="feature-benefit">
                <Zap size={16} />
                <span>Travaillez de n'importe où</span>
              </div>
            </div>

            <div className="feature-modern">
              <div className="feature-icon-modern green-modern">
                <Shield size={28} />
              </div>
              <h3>Sécurité maximale</h3>
              <p>Cryptage AES-256. Sauvegardes automatiques quotidiennes. Conformité RGPD. Accès par rôles et permissions personnalisables.</p>
              <div className="feature-benefit">
                <CheckCircle size={16} />
                <span>100% conforme et sécurisé</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Roles avec ROI */}
      <section className="roles-modern">
        <div className="roles-container">
          <h2 className="section-title-modern">Une solution pour chaque professionnel</h2>
          <p className="section-subtitle-sales">Des outils adaptés à chaque rôle pour maximiser l'efficacité de votre équipe</p>
          
          <div className="roles-grid-modern">
            <div className="role-card-modern">
              <div className="role-icon-large blue-modern">
                <Users size={32} />
              </div>
              <h3>Administrateurs</h3>
              <p className="role-description">Pilotez votre établissement avec une vision 360°</p>
              <ul>
                <li><CheckCircle size={16} /> Tableau de bord avec KPIs en temps réel</li>
                <li><CheckCircle size={16} /> Gestion complète des utilisateurs et droits</li>
                <li><CheckCircle size={16} /> Rapports financiers et statistiques détaillés</li>
                <li><CheckCircle size={16} /> Export Excel/PDF en 1 clic</li>
              </ul>
              <div className="role-roi">
                <strong>ROI :</strong> Économisez 20h/mois de travail administratif
              </div>
            </div>

            <div className="role-card-modern highlighted">
              <div className="popular-badge">⭐ Plus populaire</div>
              <div className="role-icon-large green-modern">
                <Stethoscope size={32} />
              </div>
              <h3>Médecins</h3>
              <p className="role-description">Concentrez-vous sur l'essentiel : vos patients</p>
              <ul>
                <li><CheckCircle size={16} /> Accès instantané aux dossiers médicaux complets</li>
                <li><CheckCircle size={16} /> Prescriptions électroniques avec base de données</li>
                <li><CheckCircle size={16} /> Agenda intelligent avec rappels automatiques</li>
                <li><CheckCircle size={16} /> Statistiques de consultations personnalisées</li>
              </ul>
              <div className="role-roi">
                <strong>ROI :</strong> +5 consultations/jour grâce au gain de temps
              </div>
            </div>

            <div className="role-card-modern">
              <div className="role-icon-large purple-modern">
                <Heart size={32} />
              </div>
              <h3>Infirmiers</h3>
              <p className="role-description">Simplifiez le suivi et la coordination des soins</p>
              <ul>
                <li><CheckCircle size={16} /> Suivi en temps réel des patients hospitalisés</li>
                <li><CheckCircle size={16} /> Saisie rapide des constantes et observations</li>
                <li><CheckCircle size={16} /> Alertes automatiques pour patients prioritaires</li>
                <li><CheckCircle size={16} /> Communication directe avec les médecins</li>
              </ul>
              <div className="role-roi">
                <strong>ROI :</strong> 2x plus rapide dans la prise de notes
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Témoignages impactants */}
      <section className="testimonials-modern">
        <div className="testimonials-container">
          <h2 className="section-title-modern">Ils ont transformé leur établissement</h2>
          <p className="section-subtitle-sales">Découvrez les résultats concrets obtenus par nos clients</p>
          
          <div className="testimonials-grid">
            <div className="testimonial-card-modern">
              <div className="testimonial-header">
                <div className="testimonial-avatar">AD</div>
                <div>
                  <strong>Dr. Aminata Diallo</strong>
                  <p>Cardiologue • Hôpital Principal Dakar</p>
                </div>
              </div>
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">
                "Avant MediLink, je perdais 30 minutes par jour à chercher des dossiers. 
                Maintenant j'accède à tout en 2 clics. <strong>Je peux voir 5 patients de plus par jour.</strong>"
              </p>
              <div className="testimonial-result">
                <TrendingUp size={16} />
                <span>+25% de consultations</span>
              </div>
            </div>

            <div className="testimonial-card-modern">
              <div className="testimonial-header">
                <div className="testimonial-avatar">MS</div>
                <div>
                  <strong>Mamadou Sarr</strong>
                  <p>Directeur • Clinique de la Corniche</p>
                </div>
              </div>
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">
                "Les rapports que je générais en 3 jours sont maintenant prêts en 5 minutes. 
                <strong>Le ROI s'est fait sentir dès le premier mois.</strong>"
              </p>
              <div className="testimonial-result">
                <Clock size={16} />
                <span>95% de temps économisé sur les rapports</span>
              </div>
            </div>

            <div className="testimonial-card-modern">
              <div className="testimonial-header">
                <div className="testimonial-avatar">KB</div>
                <div>
                  <strong>Khady Ba</strong>
                  <p>Infirmière chef • Centre médical Sacré-Cœur</p>
                </div>
              </div>
              <div className="testimonial-stars">★★★★★</div>
              <p className="testimonial-text">
                "La coordination entre services est devenue fluide. Plus de cahiers éparpillés, 
                tout est centralisé. <strong>Mon équipe gagne 2 heures par jour.</strong>"
              </p>
              <div className="testimonial-result">
                <Users size={16} />
                <span>Meilleure collaboration d'équipe</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing / CTA */}
      <section className="pricing-cta">
        <div className="pricing-container">
          <h2 className="section-title-modern">Tarifs transparents et abordables</h2>
          <p className="section-subtitle-sales">Aucun frais caché. Annulation possible à tout moment.</p>
          
          <div className="pricing-cards">
            <div className="pricing-card">
              <h3>Starter</h3>
              <div className="price">
                <span className="currency">FCFA</span>
                <span className="amount">50 000</span>
                <span className="period">/mois</span>
              </div>
              <p className="pricing-description">Parfait pour les petites cliniques</p>
              <ul className="pricing-features">
                <li><CheckCircle size={16} /> Jusqu'à 100 patients</li>
                <li><CheckCircle size={16} /> 2 utilisateurs</li>
                <li><CheckCircle size={16} /> Gestion de base</li>
                <li><CheckCircle size={16} /> Support email</li>
              </ul>
              <button onClick={() => onNavigate('login')} className="btn-pricing">
                Essayer gratuitement
              </button>
            </div>

            <div className="pricing-card featured">
              <div className="featured-badge">🔥 Recommandé</div>
              <h3>Professionnel</h3>
              <div className="price">
                <span className="currency">FCFA</span>
                <span className="amount">150 000</span>
                <span className="period">/mois</span>
              </div>
              <p className="pricing-description">Pour cliniques et hôpitaux moyens</p>
              <ul className="pricing-features">
                <li><CheckCircle size={16} /> <strong>Patients illimités</strong></li>
                <li><CheckCircle size={16} /> <strong>10 utilisateurs</strong></li>
                <li><CheckCircle size={16} /> <strong>Toutes les fonctionnalités</strong></li>
                <li><CheckCircle size={16} /> <strong>Support prioritaire 24/7</strong></li>
                <li><CheckCircle size={16} /> <strong>Formation incluse</strong></li>
              </ul>
              <button onClick={() => onNavigate('login')} className="btn-pricing primary">
                Commencer maintenant
              </button>
            </div>

            <div className="pricing-card">
              <h3>Enterprise</h3>
              <div className="price">
                <span className="amount">Sur mesure</span>
              </div>
              <p className="pricing-description">Pour grands établissements</p>
              <ul className="pricing-features">
                <li><CheckCircle size={16} /> Volume illimité</li>
                <li><CheckCircle size={16} /> Utilisateurs illimités</li>
                <li><CheckCircle size={16} /> Fonctionnalités personnalisées</li>
                <li><CheckCircle size={16} /> Déploiement sur site</li>
                <li><CheckCircle size={16} /> Account manager dédié</li>
              </ul>
              <button onClick={() => onNavigate('login')} className="btn-pricing">
                Nous contacter
              </button>
            </div>
          </div>

          <p className="pricing-guarantee">
            ✓ Essai gratuit 30 jours • ✓ Sans carte bancaire • ✓ Installation en 48h • ✓ Support français/wolof
          </p>
        </div>
      </section>

      {/* FAQ rapide */}
      <section className="faq-section">
        <div className="faq-container">
          <h2 className="section-title-modern">Questions fréquentes</h2>
          
          <div className="faq-grid">
            <div className="faq-item">
              <h3>⚡ Combien de temps prend l'installation ?</h3>
              <p>48 heures maximum. Notre équipe configure tout et forme votre personnel gratuitement.</p>
            </div>
            <div className="faq-item">
              <h3>🔒 Mes données sont-elles sécurisées ?</h3>
              <p>Oui, cryptage AES-256, sauvegardes quotidiennes, serveurs au Sénégal. Conformité RGPD totale.</p>
            </div>
            <div className="faq-item">
              <h3>📱 Ça marche sur téléphone ?</h3>
              <p>Parfaitement ! Interface responsive sur tous les appareils, même avec connexion limitée.</p>
            </div>
            <div className="faq-item">
              <h3>💰 Y a-t-il des frais cachés ?</h3>
              <p>Aucun. Le prix affiché inclut tout : formation, support, mises à jour, hébergement.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Final puissant */}
      <section className="cta-modern">
        <div className="cta-container">
          <h2>Prêt à rejoindre les 15+ établissements qui ont modernisé leur gestion ?</h2>
          <p>Essayez MediLink gratuitement pendant 30 jours. Sans engagement, sans carte bancaire.</p>
          <button onClick={() => onNavigate('login')} className="btn-cta-modern">
            Commencer l'essai gratuit
            <ArrowRight size={20} />
          </button>
          <p className="cta-subtext">✓ Installation en 48h • ✓ Formation incluse • ✓ Support en français et wolof</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer-modern">
        <div className="footer-container-modern">
          <div className="footer-left">
            <div className="logo-modern">
              <Activity size={24} />
              <span>MediLink Sénégal</span>
            </div>
            <p>La solution de santé intelligente N°1 au Sénégal</p>
          </div>
          <div className="footer-right">
            <p>&copy; 2025 MediLink Sénégal. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;