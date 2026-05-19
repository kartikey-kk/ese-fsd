import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const stats = [
    { icon: '📋', value: '1200+', label: 'Complaints Filed' },
    { icon: '✅', value: '890+', label: 'Resolved Issues' },
    { icon: '🤖', value: '100%', label: 'AI-Powered' },
    { icon: '⚡', value: '24/7', label: 'Available' },
  ];

  const features = [
    {
      icon: '✍️',
      title: 'Easy Registration',
      desc: 'Submit complaints in seconds with our intuitive form. No paperwork, no queues.',
    },
    {
      icon: '🔍',
      title: 'Real-Time Tracking',
      desc: 'Monitor your complaint status live. Get updates as your issue progresses.',
    },
    {
      icon: '🤖',
      title: 'AI Analysis',
      desc: 'Our AI auto-classifies priority, suggests the right department, and generates responses.',
    },
    {
      icon: '🔐',
      title: 'Secure & Private',
      desc: 'JWT-protected accounts with encrypted passwords. Your data stays safe.',
    },
    {
      icon: '🏢',
      title: 'Smart Routing',
      desc: 'Complaints are intelligently routed to the correct government department.',
    },
    {
      icon: '📊',
      title: 'Category Filtering',
      desc: 'Browse complaints by category, location, or status with advanced filters.',
    },
  ];

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-bg">
          <div className="hero-orb orb-1"></div>
          <div className="hero-orb orb-2"></div>
          <div className="hero-grid"></div>
        </div>

        <div className="hero-content container">
          <div className="hero-badge fade-in">
            <span>🤖</span> AI-Powered Platform
          </div>

          <h1 className="hero-title fade-in">
            Smart Complaint
            <br />
            <span className="gradient-text">Management System</span>
          </h1>

          <p className="hero-subtitle fade-in">
            Report civic issues, track resolutions, and let AI intelligently categorize
            and route your complaints to the right authorities — instantly.
          </p>

          <div className="hero-actions fade-in">
            <Link to="/register" className="btn btn-primary btn-lg" id="hero-cta-register">
              ✍️ Register Complaint
            </Link>
            <Link to="/complaints" className="btn btn-outline btn-lg" id="hero-cta-view">
              📋 View All Complaints
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="stats-section container">
        <div className="stats-grid">
          {stats.map((stat, i) => (
            <div className="stat-card fade-in" key={i}>
              <div className="stat-icon">{stat.icon}</div>
              <div className="stat-info">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features-section container">
        <div className="section-header">
          <h2 className="gradient-text">Why Choose Us?</h2>
          <p>Everything you need to make your voice heard</p>
        </div>

        <div className="features-grid">
          {features.map((f, i) => (
            <div className="feature-card card fade-in" key={i}>
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="cta-section container">
        <div className="cta-card">
          <div className="cta-content">
            <h2>Ready to report an issue?</h2>
            <p>Join thousands of citizens making their city better</p>
          </div>
          <div className="cta-actions">
            <Link to="/register" className="btn btn-primary btn-lg" id="cta-register-btn">
              Get Started →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
