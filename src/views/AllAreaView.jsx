import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import PropertyCard from '../components/PropertyCard';
import { matchesLocality } from '../utils/propertyHelpers';

export default function AllAreaView({ onEnquire }) {
  const { properties, areas, goBack, goHome } = useApp();

  const [selectedArea, setSelectedArea] = useState('ALL');
  const [categoryTab, setCategoryTab] = useState('ALL'); // 'ALL' | 'RES' | 'COM' | 'OFFICE' | 'HOT'
  const [mandateFilter, setMandateFilter] = useState('ALL'); // 'ALL' | 'Direct' | 'Indirect'
  const [sortOrder, setSortOrder] = useState('DESC'); // 'DESC' | 'ASC'
  const [viewMode, setViewMode] = useState('grid'); // 'list' | 'grid'
  const [searchAreaInput, setSearchAreaInput] = useState('');

  // Collect areas with property counts
  const areasWithCounts = areas.map(areaName => {
    const count = properties.filter(p => matchesLocality(p, areaName)).length;
    return { name: areaName, count };
  });

  areasWithCounts.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.name.localeCompare(b.name);
  });

  const areaProps = properties.filter(p => matchesLocality(p, selectedArea));

  const resCount = areaProps.filter(p => p.primaryGroup === 'Residential').length;
  const comCount = areaProps.filter(p => p.primaryGroup === 'Commercial' && p.formType !== 'office_space').length;
  const offCount = areaProps.filter(p => p.formType === 'office_space' || p.subCategory === 'office_space').length;

  const catFiltered = areaProps.filter(p => {
    if (categoryTab === 'RES') return p.primaryGroup === 'Residential';
    if (categoryTab === 'COM') return p.primaryGroup === 'Commercial' && p.formType !== 'office_space';
    if (categoryTab === 'OFFICE') return p.formType === 'office_space' || p.subCategory === 'office_space';
    if (categoryTab === 'HOT') return Boolean(p.hotCommercial || p.hotResidential);
    return true;
  });

  const directScore = catFiltered.filter(p => (p.mandate || 'Direct') === 'Direct').length;
  const indirectScore = catFiltered.filter(p => p.mandate === 'Indirect').length;

  let filtered = catFiltered.filter(p => {
    if (mandateFilter === 'Direct') return (p.mandate || 'Direct') === 'Direct';
    if (mandateFilter === 'Indirect') return p.mandate === 'Indirect';
    return true;
  });

  filtered = [...filtered].sort((a, b) => {
    const pa = Number(a.priceCr) || 0;
    const pb = Number(b.priceCr) || 0;
    return sortOrder === 'ASC' ? pa - pb : pb - pa;
  });

  const displayedAreas = searchAreaInput.trim()
    ? areasWithCounts.filter(a => a.name.toLowerCase().includes(searchAreaInput.trim().toLowerCase()))
    : areasWithCounts;

  return (
    <div>
      {/* Top Bar */}
      <div className="listing-nav-bar" style={{ marginBottom: '1.25rem' }}>
        <div className="nav-buttons-group">
          <button type="button" className="btn-nav-wireframe" onClick={goBack}>
            ← Back
          </button>
          <button type="button" className="btn-nav-wireframe" onClick={goHome}>
            ⌂ Home
          </button>
        </div>

        <div className="listing-title-wrap">
          <h1 className="listing-active-title">
            {selectedArea === 'ALL' ? 'All Areas of Bangalore' : selectedArea}
          </h1>
          <span className="listing-active-subtitle">
            {filtered.length} Verified Properties • {areas.length} Bangalore Localities
          </span>
        </div>

        <div className="listing-result-counter">
          {filtered.length} Listings
        </div>
      </div>

      {/* Area Search & Grid */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem', gap: '0.75rem', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.74rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
          SELECT BANGALORE LOCALITY
        </span>
        <input
          type="search"
          className="admin-input"
          placeholder="Search locality..."
          value={searchAreaInput}
          onChange={(e) => setSearchAreaInput(e.target.value)}
          style={{ maxWidth: '240px', padding: '0.4rem 0.75rem', fontSize: '0.84rem' }}
        />
      </div>

      <div className="premium-areas-4col">
        <button
          type="button"
          className={`area-card-pill ${selectedArea === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedArea('ALL')}
        >
          <span className="area-pill-name">ALL AREAS</span>
          <span className="area-pill-count">{properties.length}</span>
        </button>

        {displayedAreas.slice(0, 19).map(item => (
          <button
            key={item.name}
            type="button"
            className={`area-card-pill ${selectedArea === item.name ? 'active' : ''}`}
            onClick={() => setSelectedArea(item.name)}
          >
            <span className="area-pill-name">{item.name}</span>
            <span className="area-pill-count">{item.count}</span>
          </button>
        ))}
      </div>

      {/* Filter Deck */}
      <section className="filter-deck" style={{ marginTop: '1.25rem' }}>
        <div className="filter-group full-width">
          <span className="filter-label">FILTER BY CATEGORY</span>
          <div className="ct-category-filter-grid">
            <button type="button" className={`ct-cat-btn ${categoryTab === 'ALL' ? 'active' : ''}`} onClick={() => setCategoryTab('ALL')}>
              <span className="ct-cat-title">ALL CATEGORY</span>
              <span className="ct-cat-sub">{areaProps.length} Total</span>
            </button>
            <button type="button" className={`ct-cat-btn ${categoryTab === 'RES' ? 'active' : ''}`} onClick={() => setCategoryTab('RES')}>
              <span className="ct-cat-title">RESIDENTIAL ({resCount})</span>
              <span className="ct-cat-sub">HOME / SITE / FLAT</span>
            </button>
            <button type="button" className={`ct-cat-btn ${categoryTab === 'COM' ? 'active' : ''}`} onClick={() => setCategoryTab('COM')}>
              <span className="ct-cat-title">COMMERCIAL ({comCount})</span>
              <span className="ct-cat-sub">BUILDING / SITES</span>
            </button>
            <button type="button" className={`ct-cat-btn ${categoryTab === 'OFFICE' ? 'active' : ''}`} onClick={() => setCategoryTab('OFFICE')}>
              <span className="ct-cat-title">OFFICE SPACE ({offCount})</span>
              <span className="ct-cat-sub">PLUG N PLAY</span>
            </button>
          </div>
        </div>

        {/* Direct vs Indirect Score Bars */}
        <div className="ct-mandate-split-row">
          <button
            type="button"
            className={`ct-mandate-bar direct ${mandateFilter === 'Direct' ? 'active' : ''}`}
            onClick={() => setMandateFilter(prev => (prev === 'Direct' ? 'ALL' : 'Direct'))}
          >
            <span className="ct-mandate-label">CALL TIGER — DIRECT LISTING</span>
            <span className="ct-mandate-score">SCORE - {directScore}</span>
            <span className="ct-mandate-cta">{mandateFilter === 'Direct' ? 'ACTIVE ✓' : 'CLICK HERE'}</span>
          </button>

          <button
            type="button"
            className={`ct-mandate-bar indirect ${mandateFilter === 'Indirect' ? 'active' : ''}`}
            onClick={() => setMandateFilter(prev => (prev === 'Indirect' ? 'ALL' : 'Indirect'))}
          >
            <span className="ct-mandate-label">CALL TIGER — INDIRECT LISTING</span>
            <span className="ct-mandate-score">SCORE - {indirectScore}</span>
            <span className="ct-mandate-cta">{mandateFilter === 'Indirect' ? 'ACTIVE ✓' : 'CLICK HERE'}</span>
          </button>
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
            {mandateFilter !== 'ALL' && (
              <button type="button" className="sort-pill" onClick={() => setMandateFilter('ALL')}>
                Show All Mandates
              </button>
            )}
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

      {/* Property Cards */}
      <section
        className={`property-list-container ${viewMode === 'grid' ? 'grid-2-col' : ''}`}
        aria-label="All Area Properties"
      >
        {filtered.length > 0 ? (
          filtered.map(p => (
            <PropertyCard key={p.id} prop={p} onEnquire={onEnquire} viewMode={viewMode} />
          ))
        ) : (
          <div className="empty-results-notice">
            <h3 className="empty-results-title">No Listings Match Current Filter</h3>
            <p className="empty-results-sub">
              Try resetting your area, category, or Direct/Indirect filter above.
            </p>
            <button
              type="button"
              className="btn-nav-wireframe"
              onClick={() => {
                setSelectedArea('ALL');
                setCategoryTab('ALL');
                setMandateFilter('ALL');
              }}
            >
              Reset All Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
