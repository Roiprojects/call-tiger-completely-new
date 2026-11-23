import React from 'react';
import { formatPriceWithWords } from '../utils/numberToWords';

export default function PropertyCard({ prop, onEnquire }) {
  const isHot = prop.hotCommercial || prop.hotResidential;
  const priceInfo = formatPriceWithWords(prop.priceCr);
  const mandateClass = (prop.mandate || 'Direct').toLowerCase() === 'indirect' ? 'indirect' : 'direct';

  const whatsappMessage = encodeURIComponent(
    `Hello Manjunath (Call Tiger), I am interested in Property [${prop.id}] — "${prop.title}" (${prop.area}) listed at ${priceInfo.short} (${prop.mandate} Listing). Please share further details.`
  );
  const whatsappUrl = `https://wa.me/919845000000?text=${whatsappMessage}`;

  const renderSpecs = () => {
    const cells = [];

    if (prop.formType === 'bungalow_building') {
      if (prop.bhk) cells.push({ k: 'Configuration', v: prop.bhk });
      if (prop.plotArea) cells.push({ k: 'Plot Area', v: `${prop.plotArea.toLocaleString('en-IN')} sq.ft` });
      if (prop.builtUpArea) cells.push({ k: 'Built-up', v: `${prop.builtUpArea.toLocaleString('en-IN')} sq.ft` });
      if (prop.dimensions) cells.push({ k: 'Dimensions', v: prop.dimensions });
      if (prop.facing) cells.push({ k: 'Facing', v: prop.facing });
      cells.push({ k: 'Position', v: prop.isCorner ? 'Corner Plot' : 'Intermediate Plot' });
    } else if (prop.formType === 'flat') {
      if (prop.coveredArea) cells.push({ k: 'Covered Area', v: `${prop.coveredArea.toLocaleString('en-IN')} sq.ft` });
      if (prop.builtUpArea) cells.push({ k: 'Built-up', v: `${prop.builtUpArea.toLocaleString('en-IN')} sq.ft` });
      if (prop.facing) cells.push({ k: 'Facing', v: prop.facing });
      if (prop.builderFloor) cells.push({ k: 'Floor Type', v: prop.builderFloor });
      if (prop.gatedCommunityName) cells.push({ k: 'Gated Enclave', v: prop.gatedCommunityName });
      if (prop.amenities) cells.push({ k: 'Key Amenities', v: prop.amenities });
    } else if (prop.formType === 'site') {
      const plotSqft = Number(prop.plotSize) || 0;
      cells.push({ k: 'Plot Size', v: `${plotSqft.toLocaleString('en-IN')} sq.ft` });
      if (prop.dimensions) cells.push({ k: 'Dimensions', v: prop.dimensions });
      if (prop.facing) cells.push({ k: 'Facing', v: prop.facing });
      cells.push({ k: 'Position', v: prop.isCorner ? 'Corner Site' : 'Intermediate Site' });
      if (plotSqft > 0 && prop.priceCr) {
        const ratePerSqft = Math.round((Number(prop.priceCr) * 10000000) / plotSqft);
        cells.push({ k: 'Approx. Rate', v: `₹ ${ratePerSqft.toLocaleString('en-IN')} / sq.ft` });
      }
    } else if (prop.formType === 'commercial_building') {
      if (prop.builtUpArea) cells.push({ k: 'Built-up Area', v: `${prop.builtUpArea.toLocaleString('en-IN')} sq.ft` });
      if (prop.plotArea) cells.push({ k: 'Plot Area', v: `${prop.plotArea.toLocaleString('en-IN')} sq.ft` });
      if (prop.rentalIncome) cells.push({ k: 'Monthly Rent', v: prop.rentalIncome });
      if (prop.facing) cells.push({ k: 'Road Facing', v: prop.facing });
      cells.push({ k: 'Position', v: prop.isCorner ? 'Corner Commercial' : 'Intermediate' });
    } else if (prop.formType === 'office_space') {
      if (prop.workstations) cells.push({ k: 'Workstations', v: `${prop.workstations} Seats` });
      if (prop.cabins) cells.push({ k: 'Cabins', v: `${prop.cabins} Executive Suites` });
      if (prop.coveredArea) cells.push({ k: 'Covered Area', v: `${prop.coveredArea.toLocaleString('en-IN')} sq.ft` });
      if (prop.buildingName) cells.push({ k: 'Building', v: prop.buildingName });
    } else if (prop.formType === 'land') {
      if (prop.landType) cells.push({ k: 'Classification', v: prop.landType });
      cells.push({
        k: 'Extent',
        v: `${prop.acres || 0} Acres ${prop.guntas ? prop.guntas + ' Guntas' : ''} (${(prop.sqFeet || 0).toLocaleString('en-IN')} sq.ft)`
      });
      if (prop.roadWidth) cells.push({ k: 'Road Width', v: prop.roadWidth });
      if (prop.frontage) cells.push({ k: 'Frontage / Rate', v: prop.frontage });
      if (prop.surveyNo) cells.push({ k: 'Cadastre', v: prop.surveyNo });
    }

    return (
      <div className="prop-spec-grid">
        {cells.map((c, i) => (
          <div key={i} className="spec-cell">
            <span className="spec-key">{c.k}</span>
            <span className="spec-val">{c.v}</span>
          </div>
        ))}
      </div>
    );
  };

  const getSubCategoryTag = () => {
    const map = {
      'beautiful_bungalow': 'Beautiful Bungalow',
      'residential_building': 'Residential Building',
      'gated_community_building': 'Gated Community Villa',
      'luxury_flat': 'Luxury Flat / Apt',
      'residential_site': 'Residential Site',
      'gated_community_site': 'Gated Villa Plot',
      'commercial_site': 'Commercial Site',
      'commercial_building': 'Commercial Building',
      'office_space': 'Office Space',
      'land_parcel': 'Land Parcel'
    };
    return map[prop.subCategory] || prop.primaryGroup;
  };

  return (
    <article className={`property-card ${isHot ? 'is-hot-deal' : ''}`}>
      <div>
        {prop.imageUrl && (
          <div className="prop-uploaded-image-wrap">
            <img src={prop.imageUrl} alt={prop.title} loading="lazy" />
          </div>
        )}

        {/* Top Header: HOT DEAL tag (Left) & ID Code (Right) (Screenshot 1) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            {isHot && <span className="hot-deal-badge">HOT DEAL</span>}
            <span className={`mandate-badge ${mandateClass}`}>
              {prop.mandate === 'Indirect' ? 'Indirect' : 'Direct'}
            </span>
            <span className="prop-category-tag">{getSubCategoryTag()}</span>
          </div>
          <span style={{ color: '#2563EB', fontWeight: 700, fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
            {prop.id}
          </span>
        </div>

        {/* Headline Row (Screenshot 1: Title & Locality) */}
        <div style={{ marginBottom: '0.65rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0F172A', margin: '0 0 0.25rem 0', lineHeight: 1.25 }}>
            {prop.title}
          </h2>
          <span style={{ fontSize: '0.84rem', color: '#64748B', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            📍 {prop.area}
          </span>
        </div>

        {/* Valuation (Screenshot 1: Bold Royal Blue Price) */}
        <div style={{ marginBottom: '0.85rem' }}>
          <span className="prop-valuation-amount" style={{ color: '#2563EB', fontSize: '1.45rem', fontWeight: 800, display: 'block' }}>
            {priceInfo.short}
          </span>
          {priceInfo.words && (
            <span style={{ display: 'block', fontSize: '0.72rem', color: '#64748B', marginTop: '2px' }}>
              {priceInfo.words}
            </span>
          )}
        </div>

        {renderSpecs()}

        {prop.rentalIncomeWords && prop.formType === 'commercial_building' && (
          <div style={{ fontSize: '0.78rem', color: '#2563EB', marginBottom: '0.85rem', fontWeight: 600 }}>
            Yield In Words: {prop.rentalIncomeWords}
          </div>
        )}

        <p className="prop-details-text">{prop.details}</p>

        {prop.googleLocation && (
          <div style={{ marginBottom: '1rem' }}>
            <a
              href={prop.googleLocation}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-nav-wireframe"
              style={{ fontSize: '0.76rem', padding: '0.35rem 0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}
            >
              📍 Open Google Maps Location Pin ↗
            </a>
          </div>
        )}
      </div>

      <div className="prop-card-actions">
        <span className="prop-confidential-note">
          {prop.mandate === 'Indirect'
            ? 'SHARED BY PARTNER CONSULTANT • CALL TIGER VERIFIED'
            : 'DIRECT OWNER MANDATE • CALL TIGER VERIFIED'}
        </span>
        <div className="prop-action-buttons">
          <button
            type="button"
            className="btn-prop-action call-tiger"
            onClick={() => onEnquire(prop)}
          >
            📞 Call / Enquire
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-prop-action whatsapp"
          >
            💬 WhatsApp Manjunath
          </a>
        </div>
      </div>
    </article>
  );
}
