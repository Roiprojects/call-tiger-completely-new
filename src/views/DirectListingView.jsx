import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import PropertyCard from '../components/PropertyCard';
import { generatePdfDossier } from '../utils/pdfGenerator';
import { generateDocxDossier } from '../utils/docxGenerator';
import { matchesLocality } from '../utils/propertyHelpers';

export default function DirectListingView({ onEnquire }) {
  const { properties, goBack, goHome, showToast } = useApp();

  const [selectedArea, setSelectedArea] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL'); // ALL | RES | COM | OFFICE | LAND | GATED
  const [sortOrder, setSortOrder] = useState('DESC');
  const [viewMode, setViewMode] = useState('grid');

  // Batch Download Checkboxes
  const [tickResi, setTickResi] = useState(true);
  const [tickCom, setTickCom] = useState(true);
  const [tickLand, setTickLand] = useState(true);
  const [tickOffice, setTickOffice] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // Only Direct Listings
  const directProps = properties.filter(p => (p.mandate || 'Direct') === 'Direct');

  // Unique areas with counts
  const areaNames = Array.from(new Set(directProps.map(p => p.area))).sort((a, b) => {
    const ca = directProps.filter(p => p.area === a).length;
    const cb = directProps.filter(p => p.area === b).length;
    return cb !== ca ? cb - ca : a.localeCompare(b);
  });

  // Area filtered
  const areaFiltered = directProps.filter(p => selectedArea === 'ALL' || matchesLocality(p, selectedArea));

  // Category filtered
  let filtered = areaFiltered.filter(p => {
    if (categoryFilter === 'RES') return p.primaryGroup === 'Residential' && p.formType !== 'land';
    if (categoryFilter === 'COM') return p.primaryGroup === 'Commercial' && p.formType !== 'office_space';
    if (categoryFilter === 'OFFICE') return p.formType === 'office_space';
    if (categoryFilter === 'LAND') return p.formType === 'land';
    if (categoryFilter === 'GATED') return Boolean(p.isGatedCommunity || p.subCategory === 'gated_community_site' || p.subCategory === 'gated_community_building');
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    const pa = Number(a.priceCr) || 0;
    const pb = Number(b.priceCr) || 0;
    return sortOrder === 'ASC' ? pa - pb : pb - pa;
  });

  // Batch download pool
  const exportPool = directProps.filter(p => {
    if (selectedArea !== 'ALL' && !matchesLocality(p, selectedArea)) return false;
    if (p.formType === 'land') return tickLand;
    if (p.formType === 'office_space') return tickOffice;
    if (p.primaryGroup === 'Commercial') return tickCom;
    return tickResi;
  });

  const handleDownloadDirect = async (format) => {
    if (exportPool.length === 0) {
      showToast('No direct properties match your selected checkboxes.');
      return;
    }
    setIsExporting(true);
    try {
      const divParts = [
        tickResi && 'Residential',
        tickCom && 'Commercial',
        tickLand && 'Land',
        tickOffice && 'Office Space'
      ].filter(Boolean).join(', ');

      const payload = {
        properties: exportPool,
        area: selectedArea === 'ALL' ? 'All Areas (Direct Listings)' : `${selectedArea} (Direct Listings)`,
        division: `Call Tiger Direct — ${divParts}`
      };

      if (format === 'pdf') {
        await generatePdfDossier(payload);
        showToast(`Downloaded ${exportPool.length} Direct Listings (PDF)!`);
      } else {
        await generateDocxDossier(payload);
        showToast(`Downloaded ${exportPool.length} Direct Listings (Word .docx)!`);
      }
    } catch (err) {
      console.error(err);
      showToast('Export failed. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div>
      {/* Header Bar */}
      <nav className="listing-nav-bar" aria-label="Direct Listing Navigation">
        <div className="nav-buttons-group">
          <button type="button" className="btn-nav-wireframe" onClick={goBack}>
            ← Back
          </button>
          <button type="button" className="btn-nav-wireframe" onClick={goHome}>
            ⌂ Home
          </button>
        </div>

        <div className="listing-title-wrap">
          <h1 className="listing-active-title">Call Tiger Direct Listings</h1>
          <span className="listing-active-subtitle">
            Our Direct Listings in All Areas — Resi / Com / Office Space Sale &amp; Rent / Land / Gated Community / Sites
          </span>
        </div>

        <div className="listing-result-counter" style={{ background: 'var(--accent-direct-soft)', color: 'var(--accent-direct)', borderColor: 'var(--accent-direct-border)' }}>
          {filtered.length} Direct Listings
        </div>
      </nav>

      {/* 1-Click Download All Direct Properties Box (from project details-2.docx) */}
      <section className="ct-direct-download-box">
        <div className="ct-direct-dl-head">
          <div>
            <span className="letter-badge" style={{ background: 'var(--accent-direct-soft)', color: 'var(--accent-direct)', borderColor: 'var(--accent-direct-border)' }}>
              1-CLICK DIRECT PORTFOLIO DOWNLOAD
            </span>
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.4rem' }}>
              Download to Mobile or Computer — All Direct Properties in One Go
            </h2>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-direct)' }}>
            {exportPool.length} Direct Props Ready
          </span>
        </div>

        <div className="ct-direct-dl-checks">
          <label className="checkbox-label">
            <input type="checkbox" checked={tickResi} onChange={(e) => setTickResi(e.target.checked)} />
            <span>[✓] Tick Residential</span>
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={tickCom} onChange={(e) => setTickCom(e.target.checked)} />
            <span>[✓] Tick Commercial</span>
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={tickLand} onChange={(e) => setTickLand(e.target.checked)} />
            <span>[✓] Tick Land</span>
          </label>
          <label className="checkbox-label">
            <input type="checkbox" checked={tickOffice} onChange={(e) => setTickOffice(e.target.checked)} />
            <span>[✓] Tick Office Space</span>
          </label>
        </div>

        <div className="ct-direct-dl-actions">
          <button
            type="button"
            className="btn-primary-submit"
            disabled={isExporting || exportPool.length === 0}
            onClick={() => handleDownloadDirect('pdf')}
          >
            📄 Download Direct PDF ({exportPool.length})
          </button>
          <button
            type="button"
            className="btn-primary-submit"
            style={{ background: 'linear-gradient(135deg, #1C2331 0%, #2A364E 100%)' }}
            disabled={isExporting || exportPool.length === 0}
            onClick={() => handleDownloadDirect('word')}
          >
            📝 Download Direct Word ({exportPool.length})
          </button>
        </div>
      </section>

      {/* All Area Filter with Live Counts */}
      <section className="filter-deck" style={{ marginTop: '1.25rem' }}>
        <div className="filter-group full-width">
          <span className="filter-label">OUR DIRECT LISTING IN ALL AREA — SELECT AREA</span>
          <div className="premium-areas-4col" style={{ marginTop: '0.35rem' }}>
            <button
              type="button"
              className={`area-card-pill ${selectedArea === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedArea('ALL')}
            >
              <span className="area-pill-name">All Areas</span>
              <span className="area-pill-count">{directProps.length}</span>
            </button>
            {areaNames.map(a => (
              <button
                key={a}
                type="button"
                className={`area-card-pill ${selectedArea === a ? 'active' : ''}`}
                onClick={() => setSelectedArea(a)}
              >
                <span className="area-pill-name">{a}</span>
                <span className="area-pill-count">{directProps.filter(p => p.area === a).length}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Sub-category filter */}
        <div className="filter-group full-width">
          <span className="filter-label">FILTER DIRECT LISTING TYPE</span>
          <div className="chip-bar">
            {[
              { id: 'ALL', label: `All Direct (${areaFiltered.length})` },
              { id: 'RES', label: `Residential / Sites / Flats (${areaFiltered.filter(p => p.primaryGroup === 'Residential' && p.formType !== 'land').length})` },
              { id: 'COM', label: `Commercial Bldg / Sites (${areaFiltered.filter(p => p.primaryGroup === 'Commercial' && p.formType !== 'office_space').length})` },
              { id: 'OFFICE', label: `Office Space Rent/Sale (${areaFiltered.filter(p => p.formType === 'office_space').length})` },
              { id: 'LAND', label: `Land (${areaFiltered.filter(p => p.formType === 'land').length})` },
              { id: 'GATED', label: `Gated Community (${areaFiltered.filter(p => p.isGatedCommunity || p.subCategory === 'gated_community_site' || p.subCategory === 'gated_community_building').length})` }
            ].map(item => (
              <button
                key={item.id}
                type="button"
                className={`filter-chip ${categoryFilter === item.id ? 'active' : ''}`}
                onClick={() => setCategoryFilter(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sort & 3-Mode View Switcher */}
        <div className="ct-toolbar-bottom">
          <div className="filter-chips-row" style={{ marginBottom: 0 }}>
            <button type="button" className={`sort-pill ${sortOrder === 'DESC' ? 'active' : ''}`} onClick={() => setSortOrder('DESC')}>
              ↓ HIGH TO LOW (H-L)
            </button>
            <button type="button" className={`sort-pill ${sortOrder === 'ASC' ? 'active' : ''}`} onClick={() => setSortOrder('ASC')}>
              ↑ LOW TO HIGH (L-H)
            </button>
          </div>

          <div className="layout-toggle-group">
            <button type="button" className={`layout-toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
              ☰ LIST
            </button>
            <button type="button" className={`layout-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
              ⊞ GRID
            </button>
          </div>
        </div>
      </section>

      {/* Listings */}
      <section
        className={`property-list-container ${viewMode === 'grid' ? 'grid-2-col' : ''}`}
        aria-label="Direct Properties"
      >
        {filtered.length > 0 ? (
          filtered.map(p => (
            <PropertyCard key={p.id} prop={p} onEnquire={onEnquire} viewMode={viewMode} />
          ))
        ) : (
          <div className="empty-results-notice">
            <h3 className="empty-results-title">No Direct Listings Match Filter</h3>
            <p className="empty-results-sub">
              Reset the area or category filter above to view all {directProps.length} direct mandates.
            </p>
            <button type="button" className="btn-nav-wireframe" onClick={() => { setSelectedArea('ALL'); setCategoryFilter('ALL'); }}>
              Reset Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
