import { Bot, Facebook, Instagram, Linkedin, MessageCircle, Youtube } from 'lucide-react';

export function Footer() {
  return (
    <footer className="app-footer">
      <div className="support-row">
        <div className="tech-support">
          <strong>Tech Support</strong>
          <a className="support-phone" href="https://wa.me/628114455700" target="_blank" rel="noreferrer"><MessageCircle size={17} fill="currentColor" /> +62 811-4455-700</a>
        </div>
        <div className="footer-socials">
          <span className="social-icon" aria-label="Instagram"><Instagram size={17} /></span>
          <span className="social-icon" aria-label="YouTube"><Youtube size={17} /></span>
          <span className="social-icon" aria-label="LinkedIn"><Linkedin size={16} /></span>
          <span className="social-icon" aria-label="Facebook"><Facebook size={17} /></span>
          <a className="ai-support" href="mailto:support@ucmakassar.ac.id?subject=AI%20support"><span><Bot size={20} /></span>Need AI support?</a>
        </div>
      </div>
      <div className="contact-row">
        <div>
          <span>Universitas Ciputra Makassar · CitraLand City Losari, Makassar · (0411) 600-0800 · <a href="mailto:support@ucmakassar.ac.id">support@ucmakassar.ac.id</a></span>
        </div>
        <span>© 2026 UC Makassar — Ciputra School of Business. All rights reserved.</span>
      </div>
    </footer>
  );
}
