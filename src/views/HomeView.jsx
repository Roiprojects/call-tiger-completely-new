/**
 * CLIENT MAIN HOME PAGE — STRICTLY ALIGNED WITH project details-2.docx
 * Flow:
 * 1. Founder's Collaboration Letter (Editable)
 * 2. Broker Direct Listing Banner + Owner Free Listing Banner
 * 3. Commercial Properties All Over Bangalore (30 Cr to 1000 Cr) 1-Click PDF/Word Box
 * 4. Search Below (Area or Property ID) with Live Results
 * 5. 15 Category Launchpad Buttons (2-Col Grid, exact list from doc)
 * 6. Download All Properties AREA Specific (1-Click PDF/Word)
 * 7. Commercial All-Bangalore Budget Range Download Box (5-15, 16-25, 26-50, 51-1000 Cr)
 * 8. Requirement Dashboard (WhatsApp +91 97404 02975 & Admin Lead Log)
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import FoundersLetter from '../components/FoundersLetter';
import RequirementBox from '../components/RequirementBox';
import PropertyCard from '../components/PropertyCard';
import { generatePdfDossier } from '../utils/pdfGenerator';
import { generateDocxDossier } from '../utils/docxGenerator';
import { getCleanSubArea, getCleanProjectName } from '../utils/propertyHelpers';

const COMMERCIAL_RANGE_OPTIONS = [
  { id: '5-15', label: '5–15 Cr', match: (priceCr) => priceCr >= 5 && priceCr <= 15 },
  { id: '16-25', label: '16–25 Cr', match: (priceCr) => priceCr > 15 && priceCr <= 25 },
  { id: '26-50', label: '26–50 Cr', match: (priceCr) => priceCr > 25 && priceCr <= 50 },
  { id: '51-1000', label: '51–1000 Cr', match: (priceCr) => priceCr > 50 && priceCr <= 1000 }
];

export default function HomeView({ onOpenEditLetter, onOpenCollaborate, onOpenExport, onEnquire }) {
  const { properties, navigateTo, showToast } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchViewMode, setSearchViewMode] = useState('grid');

  // Commercial All Over Bangalore Download Modal state (5 checkboxes)
  const [topCommPdf, setTopCommPdf] = useState(true);
  const [topCommWord, setTopCommWord] = useState(false);
  const [isCommModalOpen, setIsCommModalOpen] = useState(false);
  const [selectedCommRanges, setSelectedCommRanges] = useState({
    all: true,
    '5-15': true,
    '16-25': true,
    '26-50': true,
    '51-1000': true
  });

  const [isDownloading, setIsDownloading] = useState(false);

  // Live Count helper for all 15 Home Buttons
  const getCountFor = (viewKey) => {
    switch (viewKey) {
      case 'premium-areas':
        return properties.length;
      case 'all-areas':
        return properties.length;
      case 'office-space':
        return properties.filter(p => p.formType === 'office_space' || p.subCategory === 'office_space').length;
      case 'land':
        return properties.filter(p => p.formType === 'land' || p.subCategory === 'land_parcel').length;
      case 'gated-community':
        return properties.filter(p => p.subCategory === 'gated_community_site' || p.subCategory === 'gated_community_building' || p.isGatedCommunity).length;
      case 'beautiful-bungalows':
        return properties.filter(p => p.subCategory === 'beautiful_bungalow' || p.formType === 'bungalow_building').length;
      case 'flats':
        return properties.filter(p => p.formType === 'flat' || p.subCategory === 'luxury_flat').length;
      case 'comm-5-15':
        return properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) >= 5 && Number(p.priceCr) <= 15).length;
      case 'site-above-4000':
        return properties.filter(p => p.formType === 'site' && Number(p.plotSize || p.plotArea) >= 4000).length;
      case 'site-below-4000':
        return properties.filter(p => p.formType === 'site' && Number(p.plotSize || p.plotArea) > 0 && Number(p.plotSize || p.plotArea) < 4000).length;
      case 'hot-commercial':
        return properties.filter(p => Boolean(p.hotCommercial)).length;
      case 'hot-residential':
        return properties.filter(p => Boolean(p.hotResidential)).length;
      case 'comm-16-35':
        return properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) > 15 && Number(p.priceCr) <= 35).length;
      case 'comm-35-1000':
        return properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) > 35 && Number(p.priceCr) <= 1000).length;
      case 'direct-listings':
        return properties.filter(p => (p.mandate || 'Direct') === 'Direct').length;
      default:
        return 0;
    }
  };

  // Remaining 12 Category Launchpad Buttons (3 featured hub cards are in the top 3-column row)
  const segments = [
    { key: 'office-space', title: 'Office Space', isHot: false },
    { key: 'land', title: 'Land', isHot: false },
    { key: 'gated-community', title: 'Gated Community', isHot: false },
    { key: 'beautiful-bungalows', title: 'Beautiful Bungalow', isHot: false },
    { key: 'flats', title: 'Flats and Apartment', isHot: false },
    { key: 'comm-5-15', title: 'Commercial 5 to 15 Cr', isHot: false },
    { key: 'comm-16-35', title: 'Commercial 16 to 35 Cr', isHot: false },
    { key: 'comm-35-1000', title: 'Commercial 35 to 1000 Cr', isHot: false },
    { key: 'hot-commercial', title: 'Hot Commercial', isHot: true },
    { key: 'hot-residential', title: 'Hot Residential', isHot: true },
    { key: 'site-above-4000', title: 'Site Above 4000 sq ft', isHot: false },
    { key: 'site-below-4000', title: 'Site Below 4000 sq feet', isHot: false }
  ];

  const directCount = getCountFor('direct-listings');

  // All Commercial properties across Bangalore
  const allCommercialProps = properties.filter(p => p.primaryGroup === 'Commercial');

  const getCommercialRangeCount = (rangeId) => {
    if (rangeId === 'all') return allCommercialProps.length;
    const opt = COMMERCIAL_RANGE_OPTIONS.find(r => r.id === rangeId);
    if (!opt) return 0;
    return allCommercialProps.filter(p => opt.match(Number(p.priceCr))).length;
  };

  const toggleCommRange = (key) => {
    setSelectedCommRanges(prev => {
      if (key === 'all') {
        const nextAll = !prev.all;
        return {
          all: nextAll,
          '5-15': nextAll,
          '16-25': nextAll,
          '26-50': nextAll,
          '51-1000': nextAll
        };
      }
      const next = { ...prev, [key]: !prev[key] };
      const allFourChecked = COMMERCIAL_RANGE_OPTIONS.every(opt => next[opt.id]);
      next.all = allFourChecked;
      return next;
    });
  };

  const getMatchedCommercialProps = () => {
    if (selectedCommRanges.all) return allCommercialProps;
    const activeMatchers = COMMERCIAL_RANGE_OPTIONS.filter(opt => selectedCommRanges[opt.id]);
    if (activeMatchers.length === 0) return [];
    return allCommercialProps.filter(p => {
      const price = Number(p.priceCr);
      return activeMatchers.some(opt => opt.match(price));
    });
  };

  const selectedCommercialProps = getMatchedCommercialProps();

  const handleCommercialModalDownload = async () => {
    if (!topCommPdf && !topCommWord) {
      showToast('Please tick PDF or Word format first.');
      return;
    }
    const activeLabels = selectedCommRanges.all
      ? ['All']
      : COMMERCIAL_RANGE_OPTIONS.filter(opt => selectedCommRanges[opt.id]).map(opt => opt.label);

    if (activeLabels.length === 0) {
      showToast('Please select at least one budget range.');
      return;
    }
    if (selectedCommercialProps.length === 0) {
      showToast(`No commercial properties found in selected range (${activeLabels.join(', ')}).`);
      return;
    }
    setIsDownloading(true);
    try {
      const rangeSummary = selectedCommRanges.all ? 'All Budgets' : activeLabels.join(', ');
      const payload = {
        properties: selectedCommercialProps,
        area: 'All Bangalore',
        division: `Commercial Properties (${rangeSummary})`
      };
      if (topCommPdf) await generatePdfDossier(payload);
      if (topCommWord) await generateDocxDossier(payload);
      showToast(`Downloaded ${selectedCommercialProps.length} Commercial (${rangeSummary}) listings!`);
      setIsCommModalOpen(false);
    } catch (err) {
      console.error(err);
      showToast('Failed to generate property file.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Search filter
  const q = searchQuery.trim().toLowerCase();
  const searchResults = q
    ? properties.filter(p =>
        (p.id || '').toLowerCase().includes(q) ||
        (p.title || '').toLowerCase().includes(q) ||
        (p.area || '').toLowerCase().includes(q) ||
        getCleanSubArea(p).toLowerCase().includes(q) ||
        getCleanProjectName(p).toLowerCase().includes(q) ||
        (p.details || '').toLowerCase().includes(q)
      )
    : [];

  return (
    <div>
      {/* 1. Founder's Collaboration Letter */}
      <FoundersLetter
        onOpenEditLetter={onOpenEditLetter}
        onOpenCollaborate={() => onOpenCollaborate('broker')}
      />

      {/* 2. Brokers & Owners Dedicated Submission Banners (project details-2.docx) */}
      <section className="ct-submission-banners" aria-label="List Your Property">
        <div className="ct-submit-banner broker-banner">
          <div className="ct-submit-banner-text">
            <span className="ct-banner-tag">FOR REAL ESTATE BROKERS</span>
            <p className="ct-banner-copy">
              <strong>Brokers —</strong> Please list your direct properties only here. &ldquo;CALLTIGER&rdquo; will market it.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary-submit ct-banner-btn"
            onClick={() => onOpenCollaborate('broker')}
          >
            Click Here →
          </button>
        </div>

        <div className="ct-submit-banner owner-banner">
          <div className="ct-submit-banner-text">
            <span className="ct-banner-tag owner-tag">FOR PROPERTY OWNERS • FREE</span>
            <p className="ct-banner-copy">
              <strong>Owner —</strong> Please list your properties here for sale for free. All Bangalore agents will call you directly.
            </p>
          </div>
          <button
            type="button"
            className="btn-primary-submit ct-banner-btn owner-cta"
            onClick={() => onOpenCollaborate('owner')}
          >
            Click Here →
          </button>
        </div>
      </section>

      {/* 3. Featured 3-Column Discovery Hub (Premium Area | Call Tiger Direct Listing | All Area of Bangalore) */}
      <section className="area-hub-grid-3col" aria-label="Primary Discovery Channels">
        {/* Card 1: Premium Area (clean — icon, subtitle & locality tags removed) */}
        <button
          type="button"
          className="primary-category-btn ct-hub-clean-card"
          onClick={() => navigateTo('premium-areas')}
        >
          <div className="cat-btn-body">
            <span className="cat-btn-title">Premium Area</span>
          </div>
          <div className="cat-btn-right">
            <span className="cat-btn-arrow">&rarr;</span>
          </div>
        </button>

        {/* Card 2: Call Tiger Direct Listing (clean — icon & subtitle removed; keeps Direct Properties & 1-Click PDF/Word pills) */}
        <button
          type="button"
          className="primary-category-btn ct-hub-clean-card ct-hub-direct-card"
          onClick={() => navigateTo('direct-listings')}
        >
          <div className="cat-btn-body">
            <span className="cat-btn-title">Call Tiger Direct Listing</span>
            <div className="cat-btn-tags" style={{ marginTop: '0.65rem' }}>
              <span className="cat-mini-tag ct-tag-blue">{directCount} Direct Properties</span>
              <span className="cat-mini-tag">1-Click PDF / Word</span>
            </div>
          </div>
          <div className="cat-btn-right">
            <span className="cat-btn-arrow ct-arrow-gold">&rarr;</span>
          </div>
        </button>

        {/* Card 3: All Area of Bangalore (clean — icon, subtitle & tags removed) */}
        <button
          type="button"
          className="primary-category-btn ct-hub-clean-card ct-hub-all-card"
          onClick={() => navigateTo('all-areas')}
        >
          <div className="cat-btn-body">
            <span className="cat-btn-title">All Area of Bangalore</span>
          </div>
          <div className="cat-btn-right">
            <span className="cat-btn-arrow">&rarr;</span>
          </div>
        </button>
      </section>

      {/* 3.5 Commercial All Over Bangalore Download Box (opens 5-checkbox range selector) */}
      <section
        className="ct-commercial-top-dl ct-clickable-banner"
        style={{ marginTop: '1.35rem' }}
        onClick={() => setIsCommModalOpen(true)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsCommModalOpen(true);
          }
        }}
      >
        <div className="ct-comm-dl-info">
          <span className="ct-comm-dl-eyebrow">DOWNLOAD TO YOUR MOBILE OR COMPUTER</span>
          <h2 className="ct-comm-dl-title">
            COMMERCIAL PROPERTIES ALL OVER BANGALORE
          </h2>
          <p className="ct-comm-dl-sub">
            Instant PDF or Word property list ({allCommercialProps.length} verified commercial assets — choose All or specific Cr ranges).
          </p>
        </div>

        <div className="ct-comm-dl-controls">
          <div className="ct-comm-dl-ticks" onClick={(e) => e.stopPropagation()}>
            <label className="checkbox-label">
              <input type="checkbox" checked={topCommPdf} onChange={(e) => setTopCommPdf(e.target.checked)} />
              <span>Tick PDF</span>
            </label>
            <label className="checkbox-label">
              <input type="checkbox" checked={topCommWord} onChange={(e) => setTopCommWord(e.target.checked)} />
              <span>Tick Word</span>
            </label>
          </div>
          <button
            type="button"
            className="btn-primary-submit"
            onClick={(e) => {
              e.stopPropagation();
              setIsCommModalOpen(true);
            }}
          >
            📥 CLICK HERE — SELECT RANGE
          </button>
        </div>
      </section>

      {/* Commercial Budget Range 5-Checkbox Modal */}
      {isCommModalOpen && (
        <div
          className="modal-backdrop open"
          onClick={() => setIsCommModalOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ct-comm-range-modal-title"
        >
          <div className="modal-dialog ct-comm-range-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setIsCommModalOpen(false)}
              aria-label="Close"
            >
              ✕
            </button>

            <span className="letter-badge">ALL BANGALORE COMMERCIAL LIST</span>
            <h2 id="ct-comm-range-modal-title" className="admin-panel-title" style={{ marginTop: '0.5rem' }}>
              Select Commercial Budget Ranges
            </h2>
            <p className="admin-panel-subtitle">
              Tick one or more budget brackets below to download matching Bangalore commercial properties.
            </p>

            <div className="ct-comm-checkbox-list">
              <label className={`ct-comm-check-row ${selectedCommRanges.all ? 'checked' : ''}`}>
                <span className="ct-comm-check-left">
                  <input
                    type="checkbox"
                    checked={selectedCommRanges.all}
                    onChange={() => toggleCommRange('all')}
                  />
                  <span className="ct-comm-check-label">1. All</span>
                </span>
                <span className="ct-comm-check-count">{getCommercialRangeCount('all')} Props</span>
              </label>

              {COMMERCIAL_RANGE_OPTIONS.map((opt, idx) => {
                const isChecked = Boolean(selectedCommRanges[opt.id]);
                const count = getCommercialRangeCount(opt.id);
                return (
                  <label key={opt.id} className={`ct-comm-check-row ${isChecked ? 'checked' : ''}`}>
                    <span className="ct-comm-check-left">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleCommRange(opt.id)}
                      />
                      <span className="ct-comm-check-label">{idx + 2}. {opt.label}</span>
                    </span>
                    <span className="ct-comm-check-count">{count} Props</span>
                  </label>
                );
              })}
            </div>

            <div className="ct-comm-modal-format-bar">
              <label className="checkbox-label">
                <input type="checkbox" checked={topCommPdf} onChange={(e) => setTopCommPdf(e.target.checked)} />
                <span>📄 Tick PDF</span>
              </label>
              <label className="checkbox-label">
                <input type="checkbox" checked={topCommWord} onChange={(e) => setTopCommWord(e.target.checked)} />
                <span>📝 Tick Word (.docx)</span>
              </label>
            </div>

            <button
              type="button"
              className="btn-primary-submit"
              style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
              disabled={isDownloading || selectedCommercialProps.length === 0}
              onClick={handleCommercialModalDownload}
            >
              {isDownloading
                ? 'Generating File...'
                : `📥 Download Selected (${selectedCommercialProps.length} Properties)`}
            </button>
          </div>
        </div>
      )}

      {/* 4. Search Below Bar */}
      <div style={{ marginTop: '1.75rem' }}>
        <div className="ct-search-label">Search below :</div>
        <div className="home-search-bar-wrap" style={{ marginTop: '0.45rem' }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            className="home-search-input"
            placeholder="Type Areas here ex: Indiranagar  or  property id ex: CD-COM-202"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="btn-nav-wireframe"
              style={{ padding: '0.3rem 0.65rem', fontSize: '0.78rem' }}
              onClick={() => setSearchQuery('')}
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Instant Search Results */}
      {searchQuery && (
        <div style={{ marginBottom: '2rem' }}>
          <div className="ct-toolbar-bottom" style={{ marginBottom: '1rem' }}>
            <div>
              <span className="section-eyebrow" style={{ marginBottom: '0.15rem' }}>INSTANT SEARCH RESULTS</span>
              <h2 className="section-main-heading" style={{ fontSize: '1.25rem' }}>
                Found {searchResults.length} Properties Matching &ldquo;{searchQuery}&rdquo;
              </h2>
            </div>
            <div className="layout-toggle-group">
              <button type="button" className={`layout-toggle-btn ${searchViewMode === 'list' ? 'active' : ''}`} onClick={() => setSearchViewMode('list')}>☰ LIST</button>
              <button type="button" className={`layout-toggle-btn ${searchViewMode === 'grid' ? 'active' : ''}`} onClick={() => setSearchViewMode('grid')}>⊞ GRID</button>
            </div>
          </div>

          <div className={`property-list-container ${searchViewMode === 'grid' ? 'grid-2-col' : ''}`}>
            {searchResults.length > 0 ? (
              searchResults.map(p => (
                <PropertyCard key={p.id} prop={p} onEnquire={onEnquire} viewMode={searchViewMode} />
              ))
            ) : (
              <div className="empty-results-notice">
                <h3 className="empty-results-title">No Listings Match &ldquo;{searchQuery}&rdquo;</h3>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. 15 Category Launchpad Buttons (2-Column Grid matching project details-2.docx) */}
      <div className="section-header-bar" style={{ marginTop: '1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', margin: 0 }}>
          BANGALORE PROPERTY CATEGORIES
        </h2>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-muted)' }}>
          {segments.length} Categories
        </span>
      </div>

      <section className="segment-launch-grid" aria-label="Bangalore Real Estate Categories">
        {segments.map((seg) => {
          const count = getCountFor(seg.key);
          return (
            <button
              key={seg.key}
              type="button"
              className={`segment-card ${seg.isHot ? 'segment-hot' : ''} ${seg.isDirect ? 'segment-direct' : ''}`}
              onClick={() => navigateTo(seg.key)}
            >
              <div className="segment-card-left">
                <span className="segment-name">{seg.title}</span>
                <span className="segment-desc">{count} Props</span>
              </div>
              <div className="segment-card-right">
                <div className="segment-chevron-bubble" aria-hidden="true">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* 6. Download All Properties AREA Specific (1-Click PDF/Word) */}
      <section className="download-cta-banner">
        <div className="download-cta-left">
          <div className="download-cta-icon">📥</div>
          <div>
            <h3 className="download-cta-title">
              Download All Properties AREA Specific
            </h3>
            <p className="download-cta-sub">
              In PDF Format or Word Format to your computer or mobile with 1 click (Area-Specific &amp; All-Area Land / Gated / Office Space).
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-primary-submit download-cta-btn"
          onClick={onOpenExport}
        >
          📄 Click Here — Choose Format &rarr;
        </button>
      </section>

      {/* 7. Requirement Dashboard (Bottom Concierge Desk) */}
      <RequirementBox />
    </div>
  );
}
