/**
 * CALL TIGER DIRECT LISTINGS VIEW (from project details-2.docx lines 865-882)
 * "If any one click on Calltiger direct listing : it should goto fresh page where below option should be there.
 * Our direct listing in all area :-
 * All area filter : Indiranagar 1, Domlur 2, Sadashivnagar 4 ...
 * If they click on that area it should display our direct listing all properties like:
 * Resi / com / office space sale and rent / land / gated community / Resi site / com site of that particular area.
 * Download to mobile or computer all direct properties in go:
 * Tick residential, tick land, tick commercial, tick office space"
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import PropertyCard from '../components/PropertyCard';
import { generatePdfDossier } from '../utils/pdfGenerator';
import { generateDocxDossier } from '../utils/docxGenerator';

export default function CallTigerDirectView({ onEnquire }) {
  const { properties, goBack, goHome, showToast } = useApp();

  // Filter only direct mandates
  const directProperties = properties.filter(
    p => (p.mandate || 'Direct').toLowerCase() !== 'indirect'
  );

  const [selectedArea, setSelectedArea] = useState('ALL');
  const [layoutMode, setLayoutMode] = useState('plain'); // 'plain' | 'list' | 'grid'

  // Multi-select category checkboxes
  const [includeResidential, setIncludeResidential] = useState(true);
  const [includeCommercial, setIncludeCommercial] = useState(true);
  const [includeLand, setIncludeLand] = useState(true);
  const [includeOfficeSpace, setIncludeOfficeSpace] = useState(true);

  // Unique areas among direct properties
  const directAreas = Array.from(new Set(directProperties.map(p => p.area)));

  // Filter logic
  const filteredDirect = directProperties.filter(p => {
    // Area filter
    if (selectedArea !== 'ALL' && p.area !== selectedArea) return false;

    // Category checkboxes
    const isResi = p.primaryGroup === 'Residential' && p.formType !== 'land';
    const isLand = p.formType === 'land' || p.subCategory === 'land_parcel';
    const isOffice = p.formType === 'office_space' || p.subCategory === 'office_space';
    const isComm = (p.primaryGroup === 'Commercial' || p.formType === 'commercial_building' || p.formType === 'site') && !isOffice;

    if (!includeResidential && isResi) return false;
    if (!includeLand && isLand) return false;
    if (!includeOfficeSpace && isOffice) return false;
    if (!includeCommercial && isComm) return false;

    return true;
  });

  const handleDownloadPdf = () => {
    if (filteredDirect.length === 0) {
      showToast('No direct properties match the selected criteria.');
      return;
    }
    generatePdfDossier({
      properties: filteredDirect,
      area: selectedArea === 'ALL' ? 'All Bangalore Areas (Direct Mandates)' : `${selectedArea} (Direct Mandates)`,
      division: 'Direct Owner Mandates'
    });
    showToast('Direct Mandates PDF downloaded successfully!');
  };

  const handleDownloadWord = async () => {
    if (filteredDirect.length === 0) {
      showToast('No direct properties match the selected criteria.');
      return;
    }
    await generateDocxDossier({
      properties: filteredDirect,
      area: selectedArea === 'ALL' ? 'All Bangalore Areas (Direct Mandates)' : `${selectedArea} (Direct Mandates)`,
      division: 'Direct Owner Mandates'
    });
    showToast('Direct Mandates Word Document downloaded successfully!');
  };

  return (
    <div className="view-listing-container">
      {/* Top Header */}
      <nav className="listing-nav-bar" aria-label="Direct Mandate Navigation">
        <div className="nav-buttons-group">
          <button type="button" className="btn-nav-wireframe" onClick={goBack}>
            ← Back
          </button>
          <button type="button" className="btn-nav-wireframe" onClick={goHome}>
            ⌂ Home
          </button>
        </div>

        <div className="listing-title-wrap">
          <h1 className="listing-active-title">Call Tiger — Direct Listings</h1>
          <span className="listing-active-subtitle">
            100% Direct Owner Mandates • Verified by Manjunath T R
          </span>
        </div>

        <div className="listing-nav-right">
          <div className="layout-toggle-group">
            <button
              type="button"
              className={`layout-toggle-btn ${layoutMode === 'plain' ? 'active' : ''}`}
              onClick={() => setLayoutMode('plain')}
            >
              📄 List Plain
            </button>
            <button
              type="button"
              className={`layout-toggle-btn ${layoutMode === 'list' ? 'active' : ''}`}
              onClick={() => setLayoutMode('list')}
            >
              ☰ List
            </button>
            <button
              type="button"
              className={`layout-toggle-btn ${layoutMode === 'grid' ? 'active' : ''}`}
              onClick={() => setLayoutMode('grid')}
            >
              ⊞ Grid
            </button>
          </div>
          <div className="listing-result-counter">
            {filteredDirect.length} Direct {filteredDirect.length === 1 ? 'Mandate' : 'Mandates'}
          </div>
        </div>
      </nav>

      {/* Filter Deck: Area Chips & Category Checkboxes */}
      <section className="filter-deck" style={{ marginTop: '0.85rem' }}>
        {/* Area Chips */}
        <div className="filter-group full-width">
          <span className="filter-label" style={{ fontWeight: 700, color: '#1E293B' }}>
            📍 OUR DIRECT LISTINGS IN ALL AREAS (CLICK TO FILTER)
          </span>
          <div className="chip-bar">
            <button
              type="button"
              className={`filter-chip ${selectedArea === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedArea('ALL')}
            >
              <span>All Areas</span>
              <span className="chip-count-bubble">{directProperties.length}</span>
            </button>
            {directAreas.map(a => {
              const count = directProperties.filter(p => p.area === a).length;
              return (
                <button
                  key={a}
                  type="button"
                  className={`filter-chip ${selectedArea === a ? 'active' : ''}`}
                  onClick={() => setSelectedArea(a)}
                >
                  <span>{a}</span>
                  <span className="chip-count-bubble">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Division Checkboxes & Bulk Download Row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginTop: '0.85rem', paddingTop: '0.85rem', borderTop: '1px solid var(--border-subtle)' }}>
          <div style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Filter Type:
            </span>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={includeResidential}
                onChange={(e) => setIncludeResidential(e.target.checked)}
              />
              Residential
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={includeCommercial}
                onChange={(e) => setIncludeCommercial(e.target.checked)}
              />
              Commercial
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={includeLand}
                onChange={(e) => setIncludeLand(e.target.checked)}
              />
              Land
            </label>
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={includeOfficeSpace}
                onChange={(e) => setIncludeOfficeSpace(e.target.checked)}
              />
              Office Space
            </label>
          </div>

          {/* 1-Click Bulk Download */}
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-nav-wireframe"
              onClick={handleDownloadPdf}
              style={{ background: '#2563EB', color: '#FFF', borderColor: '#2563EB', fontWeight: 700, fontSize: '0.78rem' }}
            >
              📄 Download Direct PDF ({filteredDirect.length})
            </button>
            <button
              type="button"
              className="btn-nav-wireframe"
              onClick={handleDownloadWord}
              style={{ background: '#0F172A', color: '#FFF', borderColor: '#0F172A', fontWeight: 700, fontSize: '0.78rem' }}
            >
              📝 Download Direct Word (.docx)
            </button>
          </div>
        </div>
      </section>

      {/* Property Cards Stack */}
      <section
        className={`property-list-container ${layoutMode === 'grid' ? 'grid-2-col' : layoutMode === 'plain' ? 'plain-layout-stack' : 'list-layout-stack'}`}
        aria-label="Direct Mandates"
        style={{ marginTop: '1.25rem' }}
      >
        {filteredDirect.length > 0 ? (
          filteredDirect.map(p => (
            <PropertyCard key={p.id} prop={p} mode={layoutMode} onEnquire={onEnquire} />
          ))
        ) : (
          <div className="empty-results-notice">
            <h3 className="empty-results-title">No Direct Mandates Found</h3>
            <p className="empty-results-sub">
              Try enabling more categories or selecting All Areas to see all {directProperties.length} verified direct mandates.
            </p>
            <button
              type="button"
              className="btn-nav-wireframe"
              onClick={() => {
                setSelectedArea('ALL');
                setIncludeResidential(true);
                setIncludeCommercial(true);
                setIncludeLand(true);
                setIncludeOfficeSpace(true);
              }}
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
