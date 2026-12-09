/**
 * DEDICATED CATEGORY LISTING VIEW
 * Supports all discovery segments from project details-2.docx:
 * - Commercial, Residential, Office Space (Rent/Sale), Land, Gated Community,
 *   Beautiful Bungalow, Flats & Apartments, Site Above 4000, Site Below 4000,
 *   Hot Commercial, Hot Residential, Commercial 5-15 Cr, Commercial 16-35 Cr, Commercial 35-1000 Cr
 * - 3 View Modes: [ LIST PLAIN ] | [ LIST ] | [ GRID ]
 * - Direct Listing (Score) & Indirect Listing (Score) filter bars
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import PropertyCard from '../components/PropertyCard';
import { getCardKind, getCleanProjectName } from '../utils/propertyHelpers';

const VIEW_METADATA = {
  'commercial': {
    title: 'Commercial Properties',
    subtitle: 'All Commercial Sites, Yielding Buildings, Retail Assets & Showrooms',
    defaultSort: 'DESC'
  },
  'residential': {
    title: 'Residential Properties',
    subtitle: 'Luxury Independent Homes, Bungalows, Gated Enclaves & Residential Plots',
    defaultSort: 'DESC'
  },
  'office-space': {
    title: 'Office Space',
    subtitle: 'Office Space Rent & Sale — Standalone Buildings & Grade-A Tech Parks',
    defaultSort: 'DESC'
  },
  'land': {
    title: 'Land Parcels & Acreage',
    subtitle: 'Agricultural, Converted, Industrial & Within City Land Banks',
    defaultSort: 'DESC'
  },
  'gated-community': {
    title: 'Gated Community',
    subtitle: 'Ultra-Secure Enclave Sites, Bungalows / Villas & Luxury Flats',
    defaultSort: 'ASC'
  },
  'beautiful-bungalows': {
    title: 'Beautiful Bungalows',
    subtitle: 'Independent Luxury Mansions, Heritage Bungalows & Family Residences',
    defaultSort: 'DESC'
  },
  'flats': {
    title: 'Flats and Apartments',
    subtitle: 'Builder Floors, Flats with Amenities & Gated Community Residences',
    defaultSort: 'DESC'
  },
  'site-below-4000': {
    title: 'Site Below 4000 sq.ft',
    subtitle: 'Prime BDA & Gated Plots Under 4,000 sq.ft',
    defaultSort: 'ASC'
  },
  'site-above-4000': {
    title: 'Site Above 4000 sq.ft',
    subtitle: 'Large Format Estate Plots & Trophy Sites 4,000 sq.ft and Above',
    defaultSort: 'ASC'
  },
  'hot-commercial': {
    title: 'Hot Commercial Properties',
    subtitle: 'Priority High-Yield & Trophy Commercial Mandates Across Bangalore',
    defaultSort: 'DESC'
  },
  'hot-residential': {
    title: 'Hot Residential Properties',
    subtitle: 'Priority Luxury Residential Bungalows, Plots & Villa Mandates',
    defaultSort: 'DESC'
  },
  'comm-5-15': {
    title: 'Commercial 5 – 15 Cr',
    subtitle: 'Prime Commercial Buildings & Commercial Sites (₹5 Cr to ₹15 Cr)',
    defaultSort: 'ASC'
  },
  'comm-16-35': {
    title: 'Commercial 16 – 35 Cr',
    subtitle: 'Yielding Commercial Buildings & Strategic Sites (₹16 Cr to ₹35 Cr)',
    defaultSort: 'ASC'
  },
  'comm-35-1000': {
    title: 'Commercial 35 – 1000 Cr',
    subtitle: 'Institutional Towers, SEZ Parks & Trophy Commercial Assets (₹35 Cr to ₹1,000 Cr)',
    defaultSort: 'ASC'
  },
  'comm-10-50': {
    title: 'Commercial 10 – 50 Cr',
    subtitle: 'Mid-Cap Commercial Sites & Yielding Buildings (₹10 Cr to ₹50 Cr)',
    defaultSort: 'ASC'
  },
  'comm-51-1000': {
    title: 'Commercial 51 – 1000 Cr',
    subtitle: 'Institutional Towers & Trophy Commercial Assets (₹51 Cr to ₹1,000 Cr)',
    defaultSort: 'ASC'
  }
};

export default function ListingView({ viewKey, onEnquire }) {
  const { properties, goBack, goHome } = useApp();
  const meta = VIEW_METADATA[viewKey] || { title: 'Properties', subtitle: 'Verified Inventory', defaultSort: 'DESC' };

  // View state
  const [selectedArea, setSelectedArea] = useState('ALL');
  const [mandateFilter, setMandateFilter] = useState('ALL'); // 'ALL' | 'Direct' | 'Indirect'
  const [sortOrder, setSortOrder] = useState(meta.defaultSort);
  const [officeSortMode, setOfficeSortMode] = useState('PRICE');
  const [officeDealFilter, setOfficeDealFilter] = useState('ALL'); // 'ALL' | 'RENT' | 'SALE'
  const [viewMode, setViewMode] = useState('grid'); // 'list' | 'grid'

  // Sub-filter switches
  const [commercialSubType, setCommercialSubType] = useState('ALL');
  const [residentialSubType, setResidentialSubType] = useState('ALL');
  const [scaleSubType, setScaleSubType] = useState('ALL');
  const [workstationBracket, setWorkstationBracket] = useState('ALL');
  const [landClassification, setLandClassification] = useState('ALL');
  const [gatedSubType, setGatedSubType] = useState('ALL');
  const [gatedCommunityName, setGatedCommunityName] = useState('ALL');
  const [flatSubType, setFlatSubType] = useState('ALL');
  const [bhkFilter, setBhkFilter] = useState('ALL');
  const [hotCommBracket, setHotCommBracket] = useState('ALL');
  const [hotResBracket, setHotResBracket] = useState('ALL');

  // 1. Base filter per segment
  const getBaseProperties = () => {
    switch (viewKey) {
      case 'commercial':
        return properties.filter(p => p.primaryGroup === 'Commercial');
      case 'residential':
        return properties.filter(p => p.primaryGroup === 'Residential');
      case 'office-space':
        return properties.filter(p => p.formType === 'office_space' || p.subCategory === 'office_space');
      case 'land':
        return properties.filter(p => p.formType === 'land' || p.subCategory === 'land_parcel');
      case 'gated-community':
        return properties.filter(p => p.subCategory === 'gated_community_site' || p.subCategory === 'gated_community_building' || p.isGatedCommunity);
      case 'beautiful-bungalows':
        return properties.filter(p => p.subCategory === 'beautiful_bungalow' || p.formType === 'bungalow_building');
      case 'flats':
        return properties.filter(p => p.formType === 'flat' || p.subCategory === 'luxury_flat');
      case 'site-below-4000':
        return properties.filter(p => p.formType === 'site' && Number(p.plotSize || p.plotArea) > 0 && Number(p.plotSize || p.plotArea) < 4000);
      case 'site-above-4000':
        return properties.filter(p => p.formType === 'site' && Number(p.plotSize || p.plotArea) >= 4000);
      case 'hot-commercial':
        return properties.filter(p => Boolean(p.hotCommercial));
      case 'hot-residential':
        return properties.filter(p => Boolean(p.hotResidential));
      case 'comm-5-15':
        return properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) >= 5 && Number(p.priceCr) <= 15);
      case 'comm-16-35':
        return properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) > 15 && Number(p.priceCr) <= 35);
      case 'comm-35-1000':
        return properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) > 35 && Number(p.priceCr) <= 1000);
      case 'comm-10-50':
        return properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) >= 10 && Number(p.priceCr) <= 50);
      case 'comm-51-1000':
        return properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) > 50 && Number(p.priceCr) <= 1000);
      default:
        return properties;
    }
  };

  const baseProps = getBaseProperties();

  // 2. Apply sub-filters (before mandate split so scores reflect active filters)
  const preMandateFiltered = baseProps.filter(p => {
    if (selectedArea !== 'ALL' && p.area !== selectedArea) return false;

    if (viewKey === 'commercial' && commercialSubType !== 'ALL') {
      if (commercialSubType === 'SITE' && p.formType !== 'site') return false;
      if (commercialSubType === 'BUILDING' && p.formType === 'site') return false;
    }

    if (viewKey === 'residential' && residentialSubType !== 'ALL') {
      if (residentialSubType === 'SITE' && p.formType !== 'site' && p.formType !== 'land') return false;
      if (residentialSubType === 'HOME' && p.formType !== 'bungalow_building' && p.formType !== 'flat') return false;
    }

    if (['comm-5-15', 'comm-16-35', 'comm-35-1000', 'comm-10-50', 'comm-51-1000'].includes(viewKey) && scaleSubType !== 'ALL') {
      if (scaleSubType === 'SITE' && p.formType !== 'site') return false;
      if (scaleSubType === 'BUILDING' && p.formType === 'site') return false;
    }

    if (viewKey === 'office-space') {
      if (officeDealFilter === 'RENT' && getCardKind(p) !== 'office_rent') return false;
      if (officeDealFilter === 'SALE' && getCardKind(p) !== 'office_sale') return false;
      if (workstationBracket !== 'ALL') {
        const [minW, maxW] = workstationBracket.split('-').map(Number);
        const w = Number(p.workstations) || 0;
        if (w < minW || w > maxW) return false;
      }
    }

    if (viewKey === 'land' && landClassification !== 'ALL') {
      if (p.landType !== landClassification) return false;
    }

    if (viewKey === 'gated-community') {
      if (gatedSubType === 'SITE' && p.formType !== 'site') return false;
      if (gatedSubType === 'VILLAS' && p.formType !== 'bungalow_building') return false;
      if (gatedSubType === 'FLAT' && p.formType !== 'flat') return false;
      if (gatedCommunityName !== 'ALL' && getCleanProjectName(p) !== gatedCommunityName) return false;
    }

    if (viewKey === 'flats' && flatSubType !== 'ALL') {
      const ft = (p.flatType || '').toLowerCase();
      if (flatSubType === 'BUILDER' && !ft.includes('builder') && !p.builderFloor) return false;
      if (flatSubType === 'AMENITIES' && !ft.includes('amenit') && !p.amenities) return false;
      if (flatSubType === 'GATED' && !ft.includes('gated') && !p.isGatedCommunity) return false;
    }

    if (viewKey === 'beautiful-bungalows' && bhkFilter !== 'ALL') {
      if (!(p.bhk || '').toLowerCase().includes(bhkFilter.toLowerCase())) return false;
    }

    if (viewKey === 'hot-commercial' && hotCommBracket !== 'ALL') {
      const [minP, maxP] = hotCommBracket.split('-').map(Number);
      if (Number(p.priceCr) < minP || Number(p.priceCr) > maxP) return false;
    }

    if (viewKey === 'hot-residential' && hotResBracket !== 'ALL') {
      const [minP, maxP] = hotResBracket.split('-').map(Number);
      if (Number(p.priceCr) < minP || Number(p.priceCr) > maxP) return false;
    }

    return true;
  });

  const directScore = preMandateFiltered.filter(p => (p.mandate || 'Direct') === 'Direct').length;
  const indirectScore = preMandateFiltered.filter(p => p.mandate === 'Indirect').length;

  let filtered = preMandateFiltered.filter(p => {
    if (mandateFilter === 'Direct') return (p.mandate || 'Direct') === 'Direct';
    if (mandateFilter === 'Indirect') return p.mandate === 'Indirect';
    return true;
  });

  // 3. Sort
  filtered = [...filtered].sort((a, b) => {
    if (viewKey === 'office-space' && officeSortMode === 'WORKSTATION') {
      const wa = Number(a.workstations) || 0;
      const wb = Number(b.workstations) || 0;
      return sortOrder === 'ASC' ? wa - wb : wb - wa;
    }
    const pa = Number(a.priceCr) || 0;
    const pb = Number(b.priceCr) || 0;
    return sortOrder === 'ASC' ? pa - pb : pb - pa;
  });

  const activeAreasInView = Array.from(new Set(baseProps.map(p => p.area)));
  const gcNames = Array.from(new Set(baseProps.map(p => getCleanProjectName(p)).filter(Boolean)));
  const usesDropdownArea = ['comm-5-15', 'comm-16-35', 'comm-35-1000', 'comm-10-50', 'comm-51-1000', 'hot-commercial'].includes(viewKey);

  return (
    <div>
      {/* Listing Nav Bar */}
      <nav className="listing-nav-bar" aria-label="Category Navigation">
        <div className="nav-buttons-group">
          <button type="button" className="btn-nav-wireframe" onClick={goBack}>
            ← Back
          </button>
          <button type="button" className="btn-nav-wireframe" onClick={goHome}>
            ⌂ Home
          </button>
        </div>

        <div className="listing-title-wrap">
          <h1 className="listing-active-title">{meta.title}</h1>
          <span className="listing-active-subtitle">{meta.subtitle}</span>
        </div>

        <div className="listing-result-counter">
          {filtered.length} {filtered.length === 1 ? 'Listing' : 'Listings'} Found
        </div>
      </nav>

      {/* Filter Deck */}
      <section className="filter-deck">
        {/* Area Filter Chips */}
        {!usesDropdownArea && (
          <div className="filter-group full-width">
            <span className="filter-label">Area Filter Chips</span>
            <div className="chip-bar">
              <button
                type="button"
                className={`filter-chip ${selectedArea === 'ALL' ? 'active' : ''}`}
                onClick={() => setSelectedArea('ALL')}
              >
                <span>All Areas</span>
                <span className="chip-count-bubble">{baseProps.length}</span>
              </button>
              {activeAreasInView.map(a => {
                const count = baseProps.filter(p => p.area === a).length;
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
        )}

        <div className="filter-row">
          {usesDropdownArea && (
            <div className="filter-group">
              <label className="filter-label">Area-Wise Filter</label>
              <select
                className="area-dropdown-select"
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
              >
                <option value="ALL">All Areas ({baseProps.length} Listings)</option>
                {activeAreasInView.map(a => (
                  <option key={a} value={a}>
                    {a} ({baseProps.filter(p => p.area === a).length})
                  </option>
                ))}
              </select>
            </div>
          )}

          {viewKey === 'commercial' && (
            <div className="filter-group">
              <span className="filter-label">Asset Type</span>
              <div className="chip-bar">
                <button type="button" className={`filter-chip ${commercialSubType === 'ALL' ? 'active' : ''}`} onClick={() => setCommercialSubType('ALL')}>
                  All Commercial ({baseProps.length})
                </button>
                <button type="button" className={`filter-chip ${commercialSubType === 'SITE' ? 'active' : ''}`} onClick={() => setCommercialSubType('SITE')}>
                  Com Site ({baseProps.filter(p => p.formType === 'site').length})
                </button>
                <button type="button" className={`filter-chip ${commercialSubType === 'BUILDING' ? 'active' : ''}`} onClick={() => setCommercialSubType('BUILDING')}>
                  Com Building ({baseProps.filter(p => p.formType !== 'site').length})
                </button>
              </div>
            </div>
          )}

          {viewKey === 'residential' && (
            <div className="filter-group">
              <span className="filter-label">Residential Type</span>
              <div className="chip-bar">
                <button type="button" className={`filter-chip ${residentialSubType === 'ALL' ? 'active' : ''}`} onClick={() => setResidentialSubType('ALL')}>
                  All Residential ({baseProps.length})
                </button>
                <button type="button" className={`filter-chip ${residentialSubType === 'SITE' ? 'active' : ''}`} onClick={() => setResidentialSubType('SITE')}>
                  Sites ({baseProps.filter(p => p.formType === 'site' || p.formType === 'land').length})
                </button>
                <button type="button" className={`filter-chip ${residentialSubType === 'HOME' ? 'active' : ''}`} onClick={() => setResidentialSubType('HOME')}>
                  Home / Bungalow / Flat ({baseProps.filter(p => p.formType === 'bungalow_building' || p.formType === 'flat').length})
                </button>
              </div>
            </div>
          )}

          {viewKey === 'office-space' && (
            <>
              <div className="filter-group">
                <span className="filter-label">Office Transaction Type</span>
                <div className="chip-bar">
                  <button type="button" className={`filter-chip ${officeDealFilter === 'ALL' ? 'active' : ''}`} onClick={() => setOfficeDealFilter('ALL')}>
                    All Offices ({baseProps.length})
                  </button>
                  <button type="button" className={`filter-chip ${officeDealFilter === 'RENT' ? 'active' : ''}`} onClick={() => setOfficeDealFilter('RENT')}>
                    Office Space Rent ({baseProps.filter(p => getCardKind(p) === 'office_rent').length})
                  </button>
                  <button type="button" className={`filter-chip ${officeDealFilter === 'SALE' ? 'active' : ''}`} onClick={() => setOfficeDealFilter('SALE')}>
                    Office Space Sale ({baseProps.filter(p => getCardKind(p) === 'office_sale').length})
                  </button>
                </div>
              </div>

              <div className="filter-group full-width">
                <span className="filter-label">Workstation Capacity</span>
                <div className="chip-bar">
                  <button type="button" className={`filter-chip ${workstationBracket === 'ALL' ? 'active' : ''}`} onClick={() => setWorkstationBracket('ALL')}>
                    All Capacities ({baseProps.length})
                  </button>
                  {[
                    { id: '50-100', label: '50 – 100 WS' },
                    { id: '100-200', label: '100 – 200 WS' },
                    { id: '200-500', label: '200 – 500 WS' },
                    { id: '500-5000', label: '500 – 5000 WS' }
                  ].map(b => {
                    const [minW, maxW] = b.id.split('-').map(Number);
                    const count = baseProps.filter(p => {
                      const w = Number(p.workstations) || 0;
                      return w >= minW && w <= maxW;
                    }).length;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        className={`filter-chip ${workstationBracket === b.id ? 'active' : ''}`}
                        onClick={() => setWorkstationBracket(b.id)}
                      >
                        <span>{b.label}</span>
                        <span className="chip-count-bubble">{count}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {viewKey === 'land' && (
            <div className="filter-group full-width">
              <span className="filter-label">Land Status / Classification</span>
              <div className="chip-bar">
                <button type="button" className={`filter-chip ${landClassification === 'ALL' ? 'active' : ''}`} onClick={() => setLandClassification('ALL')}>
                  All Land Types ({baseProps.length})
                </button>
                {['Agricultural Land', 'Converted Land', 'Industrial Land', 'Within City Land'].map(lt => {
                  const count = baseProps.filter(p => p.landType === lt).length;
                  return (
                    <button
                      key={lt}
                      type="button"
                      className={`filter-chip ${landClassification === lt ? 'active' : ''}`}
                      onClick={() => setLandClassification(lt)}
                    >
                      <span>{lt}</span>
                      <span className="chip-count-bubble">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {viewKey === 'gated-community' && (
            <>
              <div className="filter-group">
                <span className="filter-label">Gated Community Type</span>
                <div className="chip-bar">
                  <button type="button" className={`filter-chip ${gatedSubType === 'ALL' ? 'active' : ''}`} onClick={() => setGatedSubType('ALL')}>
                    All ({baseProps.length})
                  </button>
                  <button type="button" className={`filter-chip ${gatedSubType === 'SITE' ? 'active' : ''}`} onClick={() => setGatedSubType('SITE')}>
                    Site ({baseProps.filter(p => p.formType === 'site').length})
                  </button>
                  <button type="button" className={`filter-chip ${gatedSubType === 'VILLAS' ? 'active' : ''}`} onClick={() => setGatedSubType('VILLAS')}>
                    Bungalow / Villas ({baseProps.filter(p => p.formType === 'bungalow_building').length})
                  </button>
                  <button type="button" className={`filter-chip ${gatedSubType === 'FLAT' ? 'active' : ''}`} onClick={() => setGatedSubType('FLAT')}>
                    Flat ({baseProps.filter(p => p.formType === 'flat').length})
                  </button>
                </div>
              </div>

              {gcNames.length > 0 && (
                <div className="filter-group">
                  <label className="filter-label">Gated Community / Project Name ▾</label>
                  <select className="area-dropdown-select" value={gatedCommunityName} onChange={(e) => setGatedCommunityName(e.target.value)}>
                    <option value="ALL">All Gated Communities</option>
                    {gcNames.map(gc => (
                      <option key={gc} value={gc}>{gc}</option>
                    ))}
                  </select>
                </div>
              )}
            </>
          )}

          {viewKey === 'flats' && (
            <div className="filter-group">
              <span className="filter-label">Flat Category</span>
              <div className="chip-bar">
                <button type="button" className={`filter-chip ${flatSubType === 'ALL' ? 'active' : ''}`} onClick={() => setFlatSubType('ALL')}>
                  All Flats ({baseProps.length})
                </button>
                <button type="button" className={`filter-chip ${flatSubType === 'BUILDER' ? 'active' : ''}`} onClick={() => setFlatSubType('BUILDER')}>
                  Flats Builder Floor
                </button>
                <button type="button" className={`filter-chip ${flatSubType === 'AMENITIES' ? 'active' : ''}`} onClick={() => setFlatSubType('AMENITIES')}>
                  Flats with Amenities
                </button>
                <button type="button" className={`filter-chip ${flatSubType === 'GATED' ? 'active' : ''}`} onClick={() => setFlatSubType('GATED')}>
                  Flats in Gated Community
                </button>
              </div>
            </div>
          )}

          {viewKey === 'beautiful-bungalows' && (
            <div className="filter-group">
              <span className="filter-label">BHK Configuration</span>
              <div className="chip-bar">
                <button type="button" className={`filter-chip ${bhkFilter === 'ALL' ? 'active' : ''}`} onClick={() => setBhkFilter('ALL')}>
                  All BHKs
                </button>
                {['2 BHK', '3 BHK', '4 BHK', '5 BHK', '6'].map(b => (
                  <button key={b} type="button" className={`filter-chip ${bhkFilter === b ? 'active' : ''}`} onClick={() => setBhkFilter(b)}>
                    {b === '6' ? '6+ BHK' : b}
                  </button>
                ))}
              </div>
            </div>
          )}

          {viewKey === 'hot-commercial' && (
            <div className="filter-group full-width">
              <span className="filter-label">Hot Commercial Price Brackets</span>
              <div className="chip-bar">
                <button type="button" className={`filter-chip hot-chip ${hotCommBracket === 'ALL' ? 'active' : ''}`} onClick={() => setHotCommBracket('ALL')}>
                  All Brackets ({baseProps.length})
                </button>
                {[
                  { id: '5-15', label: '5 – 15 Cr' },
                  { id: '16-25', label: '16 – 25 Cr' },
                  { id: '26-50', label: '26 – 50 Cr' },
                  { id: '51-1000', label: '51 – 1000 Cr' }
                ].map(b => {
                  const [minP, maxP] = b.id.split('-').map(Number);
                  const count = baseProps.filter(p => Number(p.priceCr) >= minP && Number(p.priceCr) <= maxP).length;
                  return (
                    <button key={b.id} type="button" className={`filter-chip hot-chip ${hotCommBracket === b.id ? 'active' : ''}`} onClick={() => setHotCommBracket(b.id)}>
                      <span>{b.label}</span>
                      <span className="chip-count-bubble">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {viewKey === 'hot-residential' && (
            <div className="filter-group full-width">
              <span className="filter-label">Hot Residential Price Brackets</span>
              <div className="chip-bar">
                <button type="button" className={`filter-chip hot-chip ${hotResBracket === 'ALL' ? 'active' : ''}`} onClick={() => setHotResBracket('ALL')}>
                  All Brackets ({baseProps.length})
                </button>
                {[
                  { id: '0-10', label: '0 – 10 Cr' },
                  { id: '10-20', label: '10 – 20 Cr' },
                  { id: '20-50', label: '20 – 50 Cr' },
                  { id: '50-1000', label: '50 – 1000 Cr' }
                ].map(b => {
                  const [minP, maxP] = b.id.split('-').map(Number);
                  const count = baseProps.filter(p => Number(p.priceCr) >= minP && Number(p.priceCr) <= maxP).length;
                  return (
                    <button key={b.id} type="button" className={`filter-chip hot-chip ${hotResBracket === b.id ? 'active' : ''}`} onClick={() => setHotResBracket(b.id)}>
                      <span>{b.label}</span>
                      <span className="chip-count-bubble">{count}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {['comm-5-15', 'comm-16-35', 'comm-35-1000', 'comm-10-50', 'comm-51-1000'].includes(viewKey) && (
            <div className="filter-group">
              <span className="filter-label">Configuration</span>
              <div className="chip-bar">
                <button type="button" className={`filter-chip ${scaleSubType === 'ALL' ? 'active' : ''}`} onClick={() => setScaleSubType('ALL')}>
                  All (Site &amp; Building)
                </button>
                <button type="button" className={`filter-chip ${scaleSubType === 'SITE' ? 'active' : ''}`} onClick={() => setScaleSubType('SITE')}>
                  Com Site ({baseProps.filter(p => p.formType === 'site').length})
                </button>
                <button type="button" className={`filter-chip ${scaleSubType === 'BUILDING' ? 'active' : ''}`} onClick={() => setScaleSubType('BUILDING')}>
                  Com Building ({baseProps.filter(p => p.formType !== 'site').length})
                </button>
              </div>
            </div>
          )}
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

        {/* Bottom Sort & 3-Mode View Switcher (LIST PLAIN | LIST | GRID) */}
        <div className="ct-toolbar-bottom">
          <div className="filter-chips-row" style={{ marginBottom: 0 }}>
            {viewKey === 'office-space' && (
              <>
                <button type="button" className={`sort-pill ${officeSortMode === 'WORKSTATION' ? 'active' : ''}`} onClick={() => setOfficeSortMode('WORKSTATION')}>
                  By Seats
                </button>
                <button type="button" className={`sort-pill ${officeSortMode === 'PRICE' ? 'active' : ''}`} onClick={() => setOfficeSortMode('PRICE')}>
                  By Price
                </button>
              </>
            )}
            <button type="button" className={`sort-pill ${sortOrder === 'DESC' ? 'active' : ''}`} onClick={() => setSortOrder('DESC')}>
              ↓ HIGH TO LOW (H-L)
            </button>
            <button type="button" className={`sort-pill ${sortOrder === 'ASC' ? 'active' : ''}`} onClick={() => setSortOrder('ASC')}>
              ↑ LOW TO HIGH (L-H)
            </button>
          </div>

          <div className="layout-toggle-group" role="tablist" aria-label="View Mode">
            <button type="button" className={`layout-toggle-btn ${viewMode === 'list' ? 'active' : ''}`} onClick={() => setViewMode('list')}>
              ☰ LIST
            </button>
            <button type="button" className={`layout-toggle-btn ${viewMode === 'grid' ? 'active' : ''}`} onClick={() => setViewMode('grid')}>
              ⊞ GRID
            </button>
          </div>
        </div>
      </section>

      {/* Property List Container */}
      <section
        className={`property-list-container ${viewMode === 'grid' ? 'grid-2-col' : ''}`}
        aria-label="List of Properties"
      >
        {filtered.length > 0 ? (
          filtered.map(p => (
            <PropertyCard key={p.id} prop={p} onEnquire={onEnquire} viewMode={viewMode} />
          ))
        ) : (
          <div className="empty-results-notice">
            <h3 className="empty-results-title">No Matching Properties Found</h3>
            <p className="empty-results-sub">
              Try resetting your active filters to see all {baseProps.length} properties in this segment.
            </p>
            <button
              type="button"
              className="btn-nav-wireframe"
              onClick={() => {
                setSelectedArea('ALL');
                setMandateFilter('ALL');
                setCommercialSubType('ALL');
                setResidentialSubType('ALL');
                setScaleSubType('ALL');
                setWorkstationBracket('ALL');
                setOfficeDealFilter('ALL');
                setLandClassification('ALL');
                setGatedSubType('ALL');
                setGatedCommunityName('ALL');
                setFlatSubType('ALL');
                setBhkFilter('ALL');
                setHotCommBracket('ALL');
                setHotResBracket('ALL');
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
