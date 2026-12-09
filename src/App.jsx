import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import Header from './components/Header';
import MobileBottomBar from './components/MobileBottomBar';
import HomeView from './views/HomeView';
import PremiumAreaView from './views/PremiumAreaView';
import AllAreaView from './views/AllAreaView';
import DirectListingView from './views/DirectListingView';
import ListingView from './views/ListingView';
import AdminPortal from './views/AdminPortal';
import EnquiryModal from './components/EnquiryModal';
import CollaborateModal from './components/CollaborateModal';
import LetterModal from './components/LetterModal';
import ExportModal from './components/ExportModal';

export default function App() {
  const { currentView, toastMessage, goHome } = useApp();

  // Modals state
  const [selectedEnquiryProp, setSelectedEnquiryProp] = useState(null);
  const [isCollaborateOpen, setIsCollaborateOpen] = useState(false);
  const [collaborateMode, setCollaborateMode] = useState('broker'); // 'broker' | 'owner'
  const [isLetterOpen, setIsLetterOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  const handleOpenEnquiry = (prop) => {
    setSelectedEnquiryProp(prop);
  };

  const handleOpenCollaborate = (mode = 'broker') => {
    setCollaborateMode(mode === 'owner' ? 'owner' : 'broker');
    setIsCollaborateOpen(true);
  };

  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return (
          <HomeView
            onOpenEditLetter={() => setIsLetterOpen(true)}
            onOpenCollaborate={handleOpenCollaborate}
            onOpenExport={() => setIsExportOpen(true)}
            onEnquire={handleOpenEnquiry}
          />
        );

      case 'premium-areas':
        return <PremiumAreaView onEnquire={handleOpenEnquiry} />;

      case 'all-areas':
        return <AllAreaView onEnquire={handleOpenEnquiry} />;

      case 'direct-listings':
        return <DirectListingView onEnquire={handleOpenEnquiry} />;

      case 'admin':
        return <AdminPortal onOpenEditLetter={() => setIsLetterOpen(true)} />;

      default:
        return (
          <ListingView
            viewKey={currentView}
            onEnquire={handleOpenEnquiry}
          />
        );
    }
  };

  return (
    <>
      <Header
        onOpenCollaborate={() => handleOpenCollaborate('broker')}
        onOpenExport={() => setIsExportOpen(true)}
      />

      <main className="main-container">
        {renderCurrentView()}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <div className="footer-inner">
          <div className="footer-col-main">
            <div className="footer-title">CALL TIGER • MANJUNATH T R • +91 97404 02975</div>
            <p className="footer-disclaimer">
              Built for transparent collaboration among premier real estate consultants and direct property owners. Properties sourced directly from owners are marked as <strong>Direct Listings</strong>, and properties shared by fellow consultants are clearly marked as <strong>Indirect Listings</strong>. Owner and agent phone numbers remain strictly private with Call Tiger Admin.
            </p>
          </div>
          <div className="footer-links-col">
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: '#E5B45B', letterSpacing: '0.08em' }}>
              DIRECT &amp; PARTNER MANDATE EXCHANGE
            </div>
            <div style={{ display: 'flex', gap: '0.55rem', marginTop: '0.35rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-nav-wireframe"
                style={{ background: '#1E232E', color: '#F6F3EC', borderColor: '#353D4D' }}
                onClick={goHome}
              >
                ⌂ Home
              </button>
              <button
                type="button"
                className="btn-nav-wireframe"
                style={{ background: '#1E232E', color: '#E5B45B', borderColor: '#B88028' }}
                onClick={() => handleOpenCollaborate('broker')}
              >
                + Broker Listing
              </button>
              <button
                type="button"
                className="btn-nav-wireframe"
                style={{ background: '#1E232E', color: '#31C48D', borderColor: '#0E7448' }}
                onClick={() => handleOpenCollaborate('owner')}
              >
                + Owner Listing
              </button>
            </div>
          </div>
        </div>
        <div className="footer-credit-bar">
          <a
            href="https://wa.me/919945379333"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-credit-link"
          >
            Developed By <strong>ROI Infotech</strong>
          </a>
        </div>
      </footer>

      {/* Modals */}
      <EnquiryModal
        prop={selectedEnquiryProp}
        isOpen={Boolean(selectedEnquiryProp)}
        onClose={() => setSelectedEnquiryProp(null)}
      />

      <CollaborateModal
        isOpen={isCollaborateOpen}
        initialMode={collaborateMode}
        onClose={() => setIsCollaborateOpen(false)}
      />

      <LetterModal
        isOpen={isLetterOpen}
        onClose={() => setIsLetterOpen(false)}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
      />

      {/* Toast Notification */}
      <div className={`toast-notification ${toastMessage ? 'show' : ''}`} role="status">
        {toastMessage}
      </div>

      {/* Mobile Bottom Dock */}
      <MobileBottomBar onOpenCollaborate={() => handleOpenCollaborate('broker')} />
    </>
  );
}
