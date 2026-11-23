import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import PropertyCard from '../components/PropertyCard';
import { getZoneByCode } from '../data/bangaloreAreas';

export default function AllAreaView({ onEnquire, zoneKey }) {
  const { properties, areas, goBack, goHome, navigateTo } = useApp();

  const zoneObj = zoneKey ? getZoneByCode(zoneKey) : null;

  const [selectedArea, setSelectedArea] = useState('ALL');
  const [propertyType, setPropertyType] = useState('ALL'); // 'ALL' | 'RES' | 'COM' | 'HOT'
  const [sortOrder, setSortOrder] = useState('ASC'); // 'ASC' (Low to High) | 'DESC' (High to Low)
  const [searchAreaInput, setSearchAreaInput] = useState('');

  // Base properties: if inside a zone, limit to that zone's localities unless selectedArea is overridden
  const zoneProps = zoneObj
    ? properties.filter(p => zoneObj.areas.includes(p.area) || zoneObj.areas.some(a => a.toLowerCase().includes(p.area.toLowerCase())))
    : properties;

  // Active localities to display in 2-col button grid
  const baseAreasList = zoneObj ? zoneObj.areas : areas;

  const areasWithCounts = baseAreasList.map(areaName => {
    const count = properties.filter(p => p.area === areaName).length;
    return { name: areaName, count };
  });

  // Sort areas so those with active listings appear first
  areasWithCounts.sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    return a.name.localeCompare(b.name);
  });

  const totalHotCount = properties.filter(p => p.hotCommercial || p.hotResidential).length;
  const zoneHotCount = zoneProps.filter(p => p.hotCommercial || p.hotResidential).length;

  // Filtered properties
  let filtered = (zoneObj && selectedArea === 'ALL' ? zoneProps : properties).filter(p => {
    // Area filter
    if (selectedArea !== 'ALL' && p.area !== selectedArea) return false;

    // Property Type filter
    if (propertyType === 'RES') {
      return p.primaryGroup === 'Residential';
    } else if (propertyType === 'COM') {
      return p.primaryGroup === 'Commercial';
    } else if (propertyType === 'HOT') {
      return Boolean(p.hotCommercial || p.hotResidential);
    }
    return true;
  });

  // Sort
  filtered.sort((a, b) => {
    const pa = Number(a.priceCr) || 0;
    const pb = Number(b.priceCr) || 0;
    return sortOrder === 'ASC' ? pa - pb : pb - pa;
  });

  const displayedAreas = searchAreaInput.trim()
    ? areasWithCounts.filter(a => a.name.toLowerCase().includes(searchAreaInput.trim().toLowerCase()))
    : areasWithCounts;

  const currentAreaHotCount = (selectedArea === 'ALL'
    ? (zoneObj ? zoneHotCount : totalHotCount)
    : properties.filter(p => p.area === selectedArea && (p.hotCommercial || p.hotResidential)).length
  );

  const viewHeading = zoneObj
    ? zoneObj.fullName
    : (selectedArea === 'ALL' ? 'BANGALORE ALL AREAS' : selectedArea.toUpperCase());

  const viewSubheading = zoneObj
    ? `${zoneObj.fullName} • ${filtered.length} PROPS`
    : (selectedArea === 'ALL' ? `ALL BANGALORE • ${filtered.length} PROPS` : `${selectedArea} • ${filtered.length} PROPS`);

  return (
    <div>
      {/* Top Header & Back Button (Screenshots 1, 2, 3) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <button type="button" className="btn-nav-wireframe" onClick={goBack}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12" />
            <polyline points="12 19 5 12 12 5" />
          </svg>
          Back
        </button>

        <div style={{ textAlign: 'center' }}>
          <h1 style={{ fontSize: '1.2rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#0F172A', margin: 0 }}>
            {viewHeading}
          </h1>
          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#2563EB', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            {viewSubheading}
          </span>
        </div>

        <button type="button" className="btn-nav-wireframe" onClick={goHome} title="Home">
          ⌂ Home
        </button>
      </div>

      {/* Dual Top Action Pills (Screenshot 1 & 2: ALL HOT PROPS vs B-EAST HOT [9]) */}
      <div className="top-dual-pills">
        <button
          type="button"
          className={`btn-pill-blue ${propertyType === 'HOT' && !zoneObj && selectedArea === 'ALL' ? 'active' : ''}`}
          onClick={() => {
            setSelectedArea('ALL');
            setPropertyType('HOT');
          }}
        >
          <span>🔥</span> ALL HOT PROPS
        </button>

        <button
          type="button"
          className={`btn-pill-peach ${propertyType === 'HOT' && (zoneObj || selectedArea !== 'ALL') ? 'active' : ''}`}
          onClick={() => setPropertyType('HOT')}
        >
          <span>🔥</span> {zoneObj ? `${zoneObj.title.toUpperCase()} HOT` : (selectedArea === 'ALL' ? 'HOT DEALS' : `${selectedArea.slice(0, 10)} HOT`)}
          <span className="pill-count-badge">{currentAreaHotCount}</span>
        </button>
      </div>

      {/* AREAS Section (Screenshot 2 & 3: 2-Column Buttons) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
        <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', color: '#64748B' }}>
          AREAS
        </span>
        {areasWithCounts.length > 12 && (
          <input
            type="search"
            placeholder="Search locality..."
            value={searchAreaInput}
            onChange={(e) => setSearchAreaInput(e.target.value)}
            style={{
              padding: '0.3rem 0.65rem',
              fontSize: '0.78rem',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              background: '#FFFFFF',
              color: '#0F172A',
              maxWidth: '150px'
            }}
          />
        )}
      </div>

      <div className="area-grid-2col">
        {/* All Areas First Button */}
        <button
          type="button"
          className={`area-card-pill ${selectedArea === 'ALL' ? 'active' : ''}`}
          onClick={() => setSelectedArea('ALL')}
        >
          <span className="area-pill-name">All Areas</span>
          <span className="area-pill-count">{zoneObj ? zoneProps.length : properties.length}</span>
        </button>

        {/* Locality Buttons in 2 columns */}
        {displayedAreas.slice(0, 14).map(item => {
          const isSelected = selectedArea === item.name;
          return (
            <button
              key={item.name}
              type="button"
              className={`area-card-pill ${isSelected ? 'active' : ''}`}
              onClick={() => setSelectedArea(item.name)}
            >
              <span className="area-pill-name">{item.name}</span>
              <span className="area-pill-count">{item.count}</span>
            </button>
          );
        })}
      </div>

      {/* PROPERTY TYPE & SORT Section (Screenshots 1, 2, 3) */}
      <span className="filter-section-title">PROPERTY TYPE &amp; SORT</span>

      {/* Row 1: Property Types (ALL, RES, COM, HOT) */}
      <div className="filter-chips-row">
        <button
          type="button"
          className={`property-type-pill ${propertyType === 'ALL' ? 'active' : ''}`}
          onClick={() => setPropertyType('ALL')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="2" width="16" height="20" rx="2" ry="2" />
            <path d="M9 22v-4h6v4" />
            <line x1="8" y1="6" x2="8.01" y2="6" />
            <line x1="16" y1="6" x2="16.01" y2="6" />
            <line x1="12" y1="6" x2="12.01" y2="6" />
            <line x1="8" y1="10" x2="8.01" y2="10" />
            <line x1="16" y1="10" x2="16.01" y2="10" />
            <line x1="12" y1="10" x2="12.01" y2="10" />
          </svg>
          ALL
        </button>

        <button
          type="button"
          className={`property-type-pill ${propertyType === 'RES' ? 'active' : ''}`}
          onClick={() => setPropertyType('RES')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          </svg>
          RES
        </button>

        <button
          type="button"
          className={`property-type-pill ${propertyType === 'COM' ? 'active' : ''}`}
          onClick={() => setPropertyType('COM')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M9 3v18" />
            <path d="M15 3v18" />
          </svg>
          COM
        </button>

        <button
          type="button"
          className={`property-type-pill ${propertyType === 'HOT' ? 'active' : ''}`}
          onClick={() => setPropertyType('HOT')}
        >
          <span>🔥</span> HOT
        </button>
      </div>

      {/* Row 2: Sort (LOW TO HIGH, HIGH TO LOW) */}
      <div className="filter-chips-row" style={{ marginBottom: '1.75rem' }}>
        <button
          type="button"
          className={`sort-pill ${sortOrder === 'ASC' ? 'active' : ''}`}
          onClick={() => setSortOrder('ASC')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <polyline points="19 12 12 19 5 12" />
          </svg>
          LOW TO HIGH
        </button>

        <button
          type="button"
          className={`sort-pill ${sortOrder === 'DESC' ? 'active' : ''}`}
          onClick={() => setSortOrder('DESC')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="19" x2="12" y2="5" />
            <polyline points="5 12 12 5 19 12" />
          </svg>
          HIGH TO LOW
        </button>
      </div>

      {/* HOT LISTS / Properties Section (Screenshots 1 & 2) */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
        <h2 style={{ fontSize: '1rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#0F172A', margin: 0, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <span>🔥</span> HOT LISTS
        </h2>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748B' }}>
          {filtered.length} Properties
        </span>
      </div>

      {/* Property Cards */}
      <section className="property-list-container grid-2-col" aria-label="Properties List">
        {filtered.length > 0 ? (
          filtered.map(p => (
            <PropertyCard key={p.id} prop={p} onEnquire={onEnquire} />
          ))
        ) : (
          <div className="empty-results-notice">
            <h3 className="empty-results-title">No Listings Match Current Filter</h3>
            <p className="empty-results-sub">
              Try clicking "ALL" in Property Type or select another area above.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
