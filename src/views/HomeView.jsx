/**
 * PAGE 10 WIREFRAME: CLIENT MAIN HOME PAGE
 * Features:
 * - Logo & Letter (provided by me)
 * - [ Premium Area ] & [ All Area of Bangalore ] Top Buttons
 * - 12 Category Launchpads with Live Count Badges:
 *    Com, Resi, Off Space, Land, Gated Community, Beautiful Bungalow,
 *    Site Above 4000 sq.ft, Sites below 4000 sq.ft, Hot Commercial,
 *    Hot Residential, Com 10-50 Cr, Com 51-1000 Cr
 * - PDF / Word Format Download Banner (Page 10 & 21)
 * - Lead / Requirement Capture Box connected to WhatsApp 9740402975 & Dashboard
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import FoundersLetter from '../components/FoundersLetter';
import RequirementBox from '../components/RequirementBox';
import PropertyCard from '../components/PropertyCard';
import { BANGALORE_ZONES, PREMIUM_AREA_NAMES } from '../data/bangaloreAreas';

export default function HomeView({
  onOpenEditLetter,
  onOpenCollaborate,
  onOpenExport,
  onOpenBrokerListing,
  onOpenOwnerListing,
  onEnquire
}) {
  const { properties, navigateTo } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [hotTab, setHotTab] = useState('ALL');

  // Count helper for any view
  const getCountFor = (viewKey) => {
    switch (viewKey) {
      case 'calltiger-direct':
        return properties.filter(p => (p.mandate || 'Direct').toLowerCase() !== 'indirect').length;
      case 'commercial':
        return properties.filter(p => p.primaryGroup === 'Commercial').length;
      case 'residential':
        return properties.filter(p => p.primaryGroup === 'Residential').length;
      case 'office-space':
        return properties.filter(p => p.formType === 'office_space' || p.subCategory === 'office_space').length;
      case 'land':
        return properties.filter(p => p.formType === 'land' || p.subCategory === 'land_parcel').length;
      case 'gated-community':
        return properties.filter(p => p.subCategory === 'gated_community_site' || p.subCategory === 'gated_community_building' || p.isGatedCommunity).length;
      case 'beautiful-bungalows':
        return properties.filter(p => p.subCategory === 'beautiful_bungalow' || p.formType === 'bungalow_building').length;
      case 'site-above-4000':
        return properties.filter(p => p.formType === 'site' && Number(p.plotSize) >= 4000).length;
      case 'site-below-4000':
        return properties.filter(p => p.formType === 'site' && Number(p.plotSize) > 0 && Number(p.plotSize) < 4000).length;
      case 'hot-commercial':
        return properties.filter(p => Boolean(p.hotCommercial)).length;
      case 'hot-residential':
        return properties.filter(p => Boolean(p.hotResidential)).length;
      case 'comm-10-50':
        return properties.filter(p => p.primaryGroup === 'Commercial' && p.priceCr >= 10 && p.priceCr <= 50).length;
      case 'comm-51-1000':
        return properties.filter(p => p.primaryGroup === 'Commercial' && p.priceCr > 50 && p.priceCr <= 1000).length;
      default:
        return 0;
    }
  };

  const segments = [
    { key: 'calltiger-direct', title: 'Call Tiger Direct', subtitle: '100% Direct Owner Mandates (Verified)', icon: '🐅', isHot: true },
    { key: 'commercial', title: 'Commercial', subtitle: 'Yield Buildings, Showrooms, Offices & Plots', icon: '🏢', isHot: false },
    { key: 'residential', title: 'Residential', subtitle: 'Independent Homes, Luxury Villas & Sites', icon: '🏡', isHot: false },
    { key: 'office-space', title: 'Office Space', subtitle: '50 to 5,000 Plug & Play Workstations', icon: '💼', isHot: false },
    { key: 'land', title: 'Land', subtitle: 'Agri, Converted, Industrial & Within City', icon: '🌾', isHot: false },
    { key: 'gated-community', title: 'Gated Community', subtitle: 'Secure Enclave Plots, Villas & Luxury Flats', icon: '🛡️', isHot: false },
    { key: 'beautiful-bungalows', title: 'Beautiful Bungalow', subtitle: 'Independent Luxury Mansions & Residences', icon: '🏰', isHot: false },
    { key: 'site-above-4000', title: 'Site Above 4000 sq.ft', subtitle: 'Large Format Estate Plots ≥ 4,000 sq.ft', icon: '📐', isHot: false },
    { key: 'site-below-4000', title: 'Sites below 4000 sq.ft', subtitle: 'Prime BDA & Gated Plots < 4,000 sq.ft', icon: '📏', isHot: false },
    { key: 'hot-commercial', title: 'Hot Commercial', subtitle: 'Priority Commercial Deals (5 to 100+ Cr)', icon: '🔥', isHot: true },
    { key: 'hot-residential', title: 'Hot Residential', subtitle: 'Priority Residential Deals (0 to 100+ Cr)', icon: '🔥', isHot: true },
    { key: 'comm-10-50', title: 'Com 10 – 50 Cr', subtitle: 'Mid-Scale Commercial Sites & Yield Buildings', icon: '📈', isHot: false },
    { key: 'comm-51-1000', title: 'Com 51 – 1000 Cr', subtitle: 'Institutional Towers, SEZ Parks & Tech Campuses', icon: '🏛️', isHot: false }
  ];

  // 9 Bangalore Zones per Screenshot 3 Look & Feel
  const bangaloreZones = [
    {
      key: 'zone-b-central',
      title: 'B-Central',
      count: properties.filter(p => BANGALORE_ZONES[0].areas.includes(p.area) || BANGALORE_ZONES[0].areas.some(a => a.toLowerCase().includes(p.area.toLowerCase()))).length
    },
    {
      key: 'zone-b-east',
      title: 'B-East',
      count: properties.filter(p => BANGALORE_ZONES[1].areas.includes(p.area) || BANGALORE_ZONES[1].areas.some(a => a.toLowerCase().includes(p.area.toLowerCase()))).length
    },
    {
      key: 'zone-b-north',
      title: 'B-North',
      count: properties.filter(p => BANGALORE_ZONES[2].areas.includes(p.area) || BANGALORE_ZONES[2].areas.some(a => a.toLowerCase().includes(p.area.toLowerCase()))).length
    },
    {
      key: 'zone-b-south',
      title: 'B-South',
      count: properties.filter(p => BANGALORE_ZONES[3].areas.includes(p.area) || BANGALORE_ZONES[3].areas.some(a => a.toLowerCase().includes(p.area.toLowerCase()))).length
    },
    {
      key: 'zone-b-west',
      title: 'B-West',
      count: properties.filter(p => BANGALORE_ZONES[4].areas.includes(p.area) || BANGALORE_ZONES[4].areas.some(a => a.toLowerCase().includes(p.area.toLowerCase()))).length
    },
    {
      key: 'hot-commercial',
      title: 'Hot Properties',
      count: properties.filter(p => p.hotCommercial || p.hotResidential).length
    },
    {
      key: 'land',
      title: 'Land Properties',
      count: properties.filter(p => p.formType === 'land' || p.subCategory === 'land_parcel').length
    },
    {
      key: 'premium-areas',
      title: 'B-Premium',
      count: properties.filter(p => p.isPremiumArea || PREMIUM_AREA_NAMES.includes(p.area)).length
    },
    {
      key: 'all-areas',
      title: 'All Areas',
      count: properties.length
    }
  ];

  // Quick search filter
  const q = searchQuery.trim().toLowerCase();
  const searchResults = q
    ? properties.filter(
        p =>
          p.id.toLowerCase().includes(q) ||
          p.title.toLowerCase().includes(q) ||
          p.area.toLowerCase().includes(q) ||
          (p.details && p.details.toLowerCase().includes(q))
      )
    : [];

  // Hot deals for preview
  let featuredHot = properties.filter(p => p.hotCommercial || p.hotResidential);
  if (hotTab === 'COMMERCIAL') featuredHot = featuredHot.filter(p => p.hotCommercial);
  if (hotTab === 'RESIDENTIAL') featuredHot = featuredHot.filter(p => p.hotResidential);

  return (
    <div>
      {/* 1. Founder's Letterhead */}
      <FoundersLetter
        onOpenEditLetter={onOpenEditLetter}
        onOpenCollaborate={onOpenCollaborate}
        onOpenBrokerListing={onOpenBrokerListing}
        onOpenOwnerListing={onOpenOwnerListing}
      />

      {/* 2. Top Navigation Hub (Page 10 Wireframe: [ Premium Area ], [ All Area of Bangalore ], & [ Call Tiger Direct Listing ]) */}
      <div style={{ margin: '2rem 0 1.5rem 0' }}>
        <div className="section-eyebrow">
          <span>PAGE 10 WIREFRAME HUB • SELECT AREA DISCOVERY MODE</span>
          <span>CURATED VS. FULL BANGALORE REGISTRY VS. DIRECT MANDATES</span>
        </div>

        <div className="area-hub-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
          <button
            type="button"
            className="primary-category-btn"
            style={{ borderLeftColor: 'var(--accent-gold)' }}
            onClick={() => navigateTo('premium-areas')}
          >
            <div className="cat-icon-circle" style={{ background: 'var(--accent-gold-soft)', color: 'var(--accent-gold)' }}>
              💎
            </div>
            <div className="cat-btn-body">
              <span className="cat-btn-title">Premium Area</span>
              <span className="cat-btn-sub">Only High-Value Prime Localities Listed Here</span>
              <div className="cat-btn-tags">
                <span className="cat-mini-tag">Sadashivanagar</span>
                <span className="cat-mini-tag">Indiranagar</span>
                <span className="cat-mini-tag">Defence Colony</span>
                <span className="cat-mini-tag">Lavelle Road</span>
              </div>
            </div>
            <div className="cat-btn-right">
              <span className="cat-btn-arrow">&rarr;</span>
            </div>
          </button>

          <button
            type="button"
            className="primary-category-btn"
            style={{ borderLeftColor: '#2563EB' }}
            onClick={() => navigateTo('calltiger-direct')}
          >
            <div className="cat-icon-circle" style={{ background: '#EFF6FF', color: '#2563EB' }}>
              🐅
            </div>
            <div className="cat-btn-body">
              <span className="cat-btn-title">Call Tiger Direct Listing</span>
              <span className="cat-btn-sub">Direct Owner Mandates in All Areas</span>
              <div className="cat-btn-tags">
                <span className="cat-mini-tag" style={{ background: '#DBEAFE', color: '#1E40AF', fontWeight: 700 }}>
                  {getCountFor('calltiger-direct')} Direct Properties
                </span>
                <span className="cat-mini-tag">1-Click PDF / Word</span>
              </div>
            </div>
            <div className="cat-btn-right">
              <span className="cat-btn-arrow">&rarr;</span>
            </div>
          </button>

          <button
            type="button"
            className="primary-category-btn"
            style={{ borderLeftColor: '#2EB872' }}
            onClick={() => navigateTo('all-areas')}
          >
            <div className="cat-icon-circle" style={{ background: 'rgba(46, 184, 114, 0.1)', color: '#2EB872' }}>
              📍
            </div>
            <div className="cat-btn-body">
              <span className="cat-btn-title">All Area of Bangalore</span>
              <span className="cat-btn-sub">Where We Have Verified Properties Listed</span>
              <div className="cat-btn-tags">
                <span className="cat-mini-tag">Complete Directory</span>
                <span className="cat-mini-tag">100+ Localities</span>
                <span className="cat-mini-tag">Live Property Counts</span>
              </div>
            </div>
            <div className="cat-btn-right">
              <span className="cat-btn-arrow">&rarr;</span>
            </div>
          </button>
        </div>
      </div>

      {/* Commercial 30 Cr to 1000 Cr 1-Click Dossier Banner (From project details.docx lines 38-43) */}
      <div style={{
        background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
        borderRadius: '16px',
        padding: '1.25rem 1.5rem',
        margin: '1.5rem 0',
        color: '#FFFFFF',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '1rem',
        border: '1px solid rgba(255,255,255,0.1)'
      }}>
        <div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: '#60A5FA', textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
            ⚡ ONLY COMMERCIAL ALL OVER BANGALORE
          </div>
          <div style={{ fontSize: '1.25rem', fontWeight: 800, margin: '4px 0', color: '#F8FAFC' }}>
            Executive Dossier of All Properties Above ₹30 Cr to ₹1,000 Cr
          </div>
          <div style={{ fontSize: '0.85rem', color: '#94A3B8' }}>
            Download complete formatted property briefs to your MOBILE or DESKTOP with 1-click.
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenExport}
          style={{
            background: '#2563EB',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '9999px',
            padding: '0.65rem 1.4rem',
            fontWeight: 700,
            fontSize: '0.86rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)',
            transition: 'all 0.15s ease'
          }}
        >
          Download in PDF or Word 📥
        </button>
      </div>

      {/* 3. Instant Search Bar (Screenshot 3 Look & Feel) */}
      <div className="home-search-bar-wrap">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563EB" strokeWidth="2.2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="search"
          className="home-search-input"
          placeholder="Search area, property or location"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        <div className="search-filter-icon" aria-hidden="true" title="Filter Properties">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
        </div>
      </div>

      {/* Instant Search Results Container */}
      {searchQuery && (
        <div style={{ marginBottom: '2.5rem' }}>
          <div className="section-header-bar">
            <div>
              <span className="section-eyebrow">INSTANT SEARCH RESULTS</span>
              <h2 className="section-main-heading">
                Found {searchResults.length} Properties Matching "{searchQuery}"
              </h2>
            </div>
          </div>
          <div className="property-list-container grid-2-col">
            {searchResults.length > 0 ? (
              searchResults.map(p => (
                <PropertyCard key={p.id} prop={p} onEnquire={onEnquire} />
              ))
            ) : (
              <div className="empty-results-notice">
                <h3 className="empty-results-title">No Listings Match "{searchQuery}"</h3>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Bangalore Zones (Screenshot 3 Look & Feel: 9 Zones Grid) */}
      <div className="section-header-bar" style={{ marginTop: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#0F172A', margin: 0 }}>
          BANGALORE ZONES
        </h2>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748B' }}>
          9 Zones
        </span>
      </div>

      <section className="segment-launch-grid" aria-label="Bangalore 9 Zones">
        {bangaloreZones.map((z) => (
          <button
            key={z.key}
            type="button"
            className="segment-card"
            onClick={() => navigateTo(z.key)}
          >
            <div className="segment-card-left">
              <span className="segment-name">{z.title}</span>
              <span className="segment-desc">{z.count} Props</span>
            </div>

            <div className="segment-card-right">
              <div className="segment-chevron-bubble" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              </div>
            </div>
          </button>
        ))}
      </section>

      {/* 5. Bangalore Real Estate Categories & Segments */}
      <div className="section-header-bar" style={{ marginTop: '2.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: '1.15rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#0F172A', margin: 0 }}>
          CATEGORIES &amp; SCALE SEGMENTS
        </h2>
        <span style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748B' }}>
          {segments.length} Segments
        </span>
      </div>

      <section className="segment-launch-grid" aria-label="Bangalore Real Estate Segments">
        {segments.map((seg) => {
          const count = getCountFor(seg.key);
          return (
            <button
              key={seg.key}
              type="button"
              className={`segment-card ${seg.isHot ? 'segment-hot' : ''}`}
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

      {/* 5. PDF / Word Format Download Banner (Page 10 & 21 Wireframes) */}
      <section className="download-cta-banner">
        <div className="download-cta-left">
          <div className="download-cta-icon">📥</div>
          <div>
            <h3 className="download-cta-title">
              PDF Format or Word Format of All Properties
            </h3>
            <p className="download-cta-sub">
              Download complete formatted property briefs to your mobile or desktop with 1-click.
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-primary-submit download-cta-btn"
          onClick={onOpenExport}
        >
          📄 Choose Download Format &rarr;
        </button>
      </section>

      {/* 6. Lead & Requirement Capture Box (Page 10 Wireframe: WhatsApp 9740402975 & Dashboard) */}
      <RequirementBox />

      {/* 7. Featured Hot Deals Showcase */}
      <div className="section-header-bar" style={{ marginTop: '3.5rem' }}>
        <div>
          <span className="section-eyebrow" style={{ color: 'var(--accent-hot)' }}>
            🔥 PRIORITY MANDATE FEED
          </span>
          <h2 className="section-main-heading">Featured Hot Commercial &amp; Hot Residential Listings</h2>
        </div>
        <div className="chip-bar">
          <button
            type="button"
            className={`filter-chip hot-chip ${hotTab === 'ALL' ? 'active' : ''}`}
            onClick={() => setHotTab('ALL')}
          >
            All Hot Deals ({properties.filter(p => p.hotCommercial || p.hotResidential).length})
          </button>
          <button
            type="button"
            className={`filter-chip hot-chip ${hotTab === 'COMMERCIAL' ? 'active' : ''}`}
            onClick={() => setHotTab('COMMERCIAL')}
          >
            Hot Commercial ({getCountFor('hot-commercial')})
          </button>
          <button
            type="button"
            className={`filter-chip hot-chip ${hotTab === 'RESIDENTIAL' ? 'active' : ''}`}
            onClick={() => setHotTab('RESIDENTIAL')}
          >
            Hot Residential ({getCountFor('hot-residential')})
          </button>
        </div>
      </div>

      <section className="property-list-container grid-2-col" aria-label="Featured Hot Deals">
        {featuredHot.slice(0, 6).map(p => (
          <PropertyCard key={p.id} prop={p} onEnquire={onEnquire} />
        ))}
      </section>
    </div>
  );
}
