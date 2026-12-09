import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import PropertyCard from '../components/PropertyCard';
import { matchesLocality } from '../utils/propertyHelpers';

export default function PremiumAreaView({ onEnquire }) {
  const { properties, premiumAreas, goBack, goHome } = useApp();

  const [selectedArea, setSelectedArea] = useState('ALL');
  const [categoryTab, setCategoryTab] = useState('ALL'); // 'ALL' | 'RES' | 'COM' | 'OFFICE'
  const [mandateFilter, setMandateFilter] = useState('ALL'); // 'ALL' | 'Direct' | 'Indirect'
  const [sortOrder, setSortOrder] = useState('DESC'); // 'DESC' (H-L) | 'ASC' (L-H)
  const [viewMode, setViewMode] = useState('grid'); // 'list' | 'grid'

  // Base properties matching selected premium area(s)
  const areaProps = properties.filter(p => {
    if (selectedArea === 'ALL') {
      return premiumAreas.some(pa => matchesLocality(p, pa));
    }
    return matchesLocality(p, selectedArea);
  });

  // Category counts for the active area selection
  const resCount = areaProps.filter(p => p.primaryGroup === 'Residential').length;
  const comCount = areaProps.filter(p => p.primaryGroup === 'Commercial' && p.formType !== 'office_space').length;
  const offCount = areaProps.filter(p => p.formType === 'office_space' || p.subCategory === 'office_space').length;

  // Apply category filter
  const catFiltered = areaProps.filter(p => {
    if (categoryTab === 'RES') return p.primaryGroup === 'Residential';
    if (categoryTab === 'COM') return p.primaryGroup === 'Commercial' && p.formType !== 'office_space';
    if (categoryTab === 'OFFICE') return p.formType === 'office_space' || p.subCategory === 'office_space';
    return true;
  });

  // Direct vs Indirect counts (Scores from project details-2.docx)
  const directScore = catFiltered.filter(p => (p.mandate || 'Direct') === 'Direct').length;
  const indirectScore = catFiltered.filter(p => p.mandate === 'Indirect').length;

  // Apply mandate filter
  let filtered = catFiltered.filter(p => {
    if (mandateFilter === 'Direct') return (p.mandate || 'Direct') === 'Direct';
    if (mandateFilter === 'Indirect') return p.mandate === 'Indirect';
    return true;
  });

  // Sort
  filtered = [...filtered].sort((a, b) => {
    const pa = Number(a.priceCr) || 0;
    const pb = Number(b.priceCr) || 0;
    return sortOrder === 'ASC' ? pa - pb : pb - pa;
  });

  return (
    <div>
      {/* Top Bar: ← Back | ⌂ Home | Bangalore Premium Areas | Listing Count */}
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
          <h1 className="listing-active-title">Bangalore Premium Areas</h1>
          <span className="listing-active-subtitle">
            {filtered.length} {filtered.length === 1 ? 'Listing' : 'Listings'} in {selectedArea === 'ALL' ? 'All 16 Premium Localities' : selectedArea}
          </span>
        </div>

        <div className="listing-result-counter">
          {filtered.length} Listings
        </div>
      </div>

      {/* 16 Premium Area Pills (4x4 grid on desktop, 2-col on mobile) */}
      <div className="premium-areas-4col">
        <button
          type="button"
          className={`area-card-pill ${selectedArea === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedArea('ALL')}
        >
          <span className="area-pill-name">ALL PREMIUM AREAS</span>
          <span className="area-pill-count">
            {properties.filter(p => premiumAreas.some(pa => matchesLocality(p, pa))).length}
          </span>
        </button>

        {premiumAreas.map(areaName => {
          const count = properties.filter(p => matchesLocality(p, areaName)).length;
          return (
            <button
              key={areaName}
              type="button"
              className={`area-card-pill ${selectedArea === areaName ? 'active' : ''}`}
              onClick={() => setSelectedArea(areaName)}
            >
              <span className="area-pill-name">{areaName.toUpperCase()}</span>
              <span className="area-pill-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* FILTER Deck (exact structure from project details-2.docx) */}
      <section className="filter-deck" style={{ marginTop: '1.25rem' }}>
        <div className="filter-group full-width">
          <span className="filter-label">FILTER BY CATEGORY</span>
          <div className="ct-category-filter-grid">
            <button
              type="button"
              className={`ct-cat-btn ${categoryTab === 'ALL' ? 'active' : ''}`}
              onClick={() => setCategoryTab('ALL')}
            >
              <span className="ct-cat-title">ALL CATEGORY</span>
              <span className="ct-cat-sub">{areaProps.length} Total</span>
            </button>

            <button
              type="button"
              className={`ct-cat-btn ${categoryTab === 'RES' ? 'active' : ''}`}
              onClick={() => setCategoryTab('RES')}
            >
              <span className="ct-cat-title">RESIDENTIAL ({resCount})</span>
              <span className="ct-cat-sub">HOME / SITE / FLAT</span>
            </button>

            <button
              type="button"
              className={`ct-cat-btn ${categoryTab === 'COM' ? 'active' : ''}`}
              onClick={() => setCategoryTab('COM')}
            >
              <span className="ct-cat-title">COMMERCIAL ({comCount})</span>
              <span className="ct-cat-sub">BUILDING / SITES</span>
            </button>

            <button
              type="button"
              className={`ct-cat-btn ${categoryTab === 'OFFICE' ? 'active' : ''}`}
              onClick={() => setCategoryTab('OFFICE')}
            >
              <span className="ct-cat-title">OFFICE SPACE ({offCount})</span>
              <span className="ct-cat-sub">PLUG N PLAY</span>
            </button>
          </div>
        </div>

        {/* Sort + Mandate Split Score Bars */}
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

        {/* Bottom Toolbar: Sort (H-L / L-H) + View Mode Switcher (LIST PLAIN | LIST | GRID) */}
        <div className="ct-toolbar-bottom">
          <div className="filter-chips-row" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`sort-pill ${sortOrder === 'DESC' ? 'active' : ''}`}
              onClick={() => setSortOrder('DESC')}
            >
              ↓ HIGH TO LOW (H-L)
            </button>
            <button
              type="button"
              className={`sort-pill ${sortOrder === 'ASC' ? 'active' : ''}`}
              onClick={() => setSortOrder('ASC')}
            >
              ↑ LOW TO HIGH (L-H)
            </button>
            {mandateFilter !== 'ALL' && (
              <button
                type="button"
                className="sort-pill"
                onClick={() => setMandateFilter('ALL')}
              >
                Show Both Direct &amp; Indirect
              </button>
            )}
          </div>

          <div className="layout-toggle-group" role="tablist" aria-label="View Mode">
            <button
              type="button"
              className={`layout-toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
              onClick={() => setViewMode('list')}
            >
              ☰ LIST
            </button>
            <button
              type="button"
              className={`layout-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => setViewMode('grid')}
            >
              ⊞ GRID
            </button>
          </div>
        </div>
      </section>

      {/* Property Results */}
      <section
        className={`property-list-container ${viewMode === 'grid' ? 'grid-2-col' : ''}`}
        aria-label="Premium Area Properties"
      >
        {filtered.length > 0 ? (
          filtered.map(p => (
            <PropertyCard key={p.id} prop={p} onEnquire={onEnquire} viewMode={viewMode} />
          ))
        ) : (
          <div className="empty-results-notice">
            <h3 className="empty-results-title">No Listings Match Current Filter</h3>
            <p className="empty-results-sub">
              Try switching to &quot;ALL CATEGORY&quot;, resetting Direct/Indirect filter, or selecting another locality above.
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
