import React, { useState } from 'react';
import { formatPriceWithWords } from '../utils/numberToWords';

export default function PropertyCard({ prop, onEnquire, mode = 'grid' }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const isHot = prop.hotCommercial || prop.hotResidential;
  const priceInfo = formatPriceWithWords(prop.priceCr);
  const isIndirect = (prop.mandate || 'Direct').toLowerCase() === 'indirect';
  const mandateClass = isIndirect ? 'indirect' : 'direct';

  const subAreaDisplay = prop.subArea && prop.subArea.trim() ? prop.subArea.trim() : 'nil';
  const projectNameDisplay = prop.projectName && prop.projectName.trim() ? prop.projectName.trim() : 'nil';

  const whatsappMessage = encodeURIComponent(
    `Hello Manjunath (Call Tiger), I am interested in Property [${prop.id}] — "${prop.title}" (${prop.area}) listed at ${priceInfo.short} (${prop.mandate || 'Direct'} Listing). Please share further details.`
  );
  const whatsappUrl = `https://wa.me/919740402975?text=${whatsappMessage}`;
  const callUrl = 'tel:+919740402975';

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
    return map[prop.subCategory] || (prop.formType ? prop.formType.replace(/_/g, ' ').toUpperCase() : prop.primaryGroup);
  };

  // =========================================================================
  // 1. LIST PLAIN MODE (from project details-2.docx & project details.docx)
  // =========================================================================
  if (mode === 'plain') {
    const mainMetric = prop.plotArea
      ? `Plot Area ${prop.plotArea.toLocaleString('en-IN')} sft`
      : prop.plotSize
      ? `Plot Area ${prop.plotSize.toLocaleString('en-IN')} sft`
      : prop.coveredArea
      ? `Covered Area ${prop.coveredArea.toLocaleString('en-IN')} sft`
      : prop.builtUpArea
      ? `Built-up ${prop.builtUpArea.toLocaleString('en-IN')} sft`
      : prop.acres
      ? `Extent ${prop.acres} Acres`
      : '';

    return (
      <article className={`prop-card-plain ${isHot ? 'is-hot-deal' : ''}`}>
        <div className="plain-row-header">
          <div className="plain-title-section">
            <div className="plain-badges-row">
              <span className={`mandate-badge ${mandateClass}`}>
                {isIndirect ? 'INDIRECT LISTING' : 'DIRECT LISTING'}
              </span>
              {isHot && <span className="hot-deal-badge">HOT DEAL</span>}
              <span className="plain-id-code">[{prop.id}]</span>
            </div>
            <h3 className="plain-item-title">{prop.title}</h3>
            <div className="plain-submeta">
              <span>📍 {prop.area}</span>
              <span className="plain-meta-separator">•</span>
              <span>Sub Area: <strong>{subAreaDisplay}</strong></span>
              <span className="plain-meta-separator">•</span>
              <span>Project: <strong>{projectNameDisplay}</strong></span>
            </div>
          </div>

          <div className="plain-price-section">
            <span className="plain-metric-text">{mainMetric}</span>
            <span className="plain-price-text">{priceInfo.short}</span>
            <button
              type="button"
              className="btn-plain-view-details"
              onClick={() => setIsExpanded(!isExpanded)}
              aria-expanded={isExpanded}
            >
              {isExpanded ? 'Hide Details ▲' : 'View Details ▼'}
            </button>
          </div>
        </div>

        {/* Expandable Body */}
        {isExpanded && (
          <div className="plain-expanded-body">
            {prop.imageUrl && (
              <div className="plain-image-container">
                <img src={prop.imageUrl} alt={prop.title} loading="lazy" />
              </div>
            )}

            <div className="plain-details-table">
              {prop.bhk && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">BHK</span>
                  <span className="plain-spec-v">{prop.bhk}</span>
                </div>
              )}
              {prop.plotArea && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Plot Area</span>
                  <span className="plain-spec-v">{prop.plotArea.toLocaleString('en-IN')} sft</span>
                </div>
              )}
              {prop.plotSize && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Plot Area</span>
                  <span className="plain-spec-v">{Number(prop.plotSize).toLocaleString('en-IN')} sft</span>
                </div>
              )}
              {prop.builtUpArea && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Built-up Area</span>
                  <span className="plain-spec-v">{prop.builtUpArea.toLocaleString('en-IN')} sft</span>
                </div>
              )}
              {prop.coveredArea && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Covered Area</span>
                  <span className="plain-spec-v">{prop.coveredArea.toLocaleString('en-IN')} sft</span>
                </div>
              )}
              {prop.dimensions && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Dimension</span>
                  <span className="plain-spec-v">{prop.dimensions}</span>
                </div>
              )}
              {prop.facing && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Facing</span>
                  <span className="plain-spec-v">{prop.facing}</span>
                </div>
              )}
              {prop.roadWidth && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Road Width</span>
                  <span className="plain-spec-v">{prop.roadWidth}</span>
                </div>
              )}
              {prop.rentalIncome && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Monthly Rent</span>
                  <span className="plain-spec-v">{prop.rentalIncome}</span>
                </div>
              )}
              {prop.monthlyRent && !prop.rentalIncome && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Monthly Rent</span>
                  <span className="plain-spec-v">{prop.monthlyRent}</span>
                </div>
              )}
              {prop.workstations && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Workstations</span>
                  <span className="plain-spec-v">{prop.workstations} Seats</span>
                </div>
              )}
              {prop.cabins && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Cabins</span>
                  <span className="plain-spec-v">{prop.cabins}</span>
                </div>
              )}
              {prop.carPark && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Car Park</span>
                  <span className="plain-spec-v">{prop.carPark} Cars</span>
                </div>
              )}
              {prop.floor && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Floor</span>
                  <span className="plain-spec-v">{prop.floor}</span>
                </div>
              )}
              {prop.acres && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Extent</span>
                  <span className="plain-spec-v">{prop.acres} Acres</span>
                </div>
              )}
              {prop.frontage && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Frontage</span>
                  <span className="plain-spec-v">{prop.frontage}</span>
                </div>
              )}
              {prop.surveyNo && (
                <div className="plain-spec-item">
                  <span className="plain-spec-k">Survey No</span>
                  <span className="plain-spec-v">{prop.surveyNo}</span>
                </div>
              )}
              <div className="plain-spec-item">
                <span className="plain-spec-k">Sale Price</span>
                <span className="plain-spec-v font-bold">{priceInfo.short}</span>
              </div>
            </div>

            {prop.details && (
              <div className="plain-description-block">
                <strong>Property details:</strong> {prop.details}
              </div>
            )}

            {prop.googleLocation && (
              <div className="plain-location-block">
                <strong>Location Pin:</strong>{' '}
                <a href={prop.googleLocation} target="_blank" rel="noopener noreferrer" className="plain-map-link">
                  Open Google Maps ↗
                </a>
              </div>
            )}

            <div className="plain-actions-footer">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-plain-action whatsapp">
                💬 WhatsApp Agent (9740402975)
              </a>
              <a href={callUrl} className="btn-plain-action call">
                📞 Call 9740402975
              </a>
              <button type="button" className="btn-plain-action save" onClick={() => onEnquire(prop)}>
                🔖 Save / Enquire
              </button>
            </div>
          </div>
        )}
      </article>
    );
  }

  // =========================================================================
  // 2. LIST MODE (Exact Page 1 Specification Layout)
  // =========================================================================
  if (mode === 'list') {
    return (
      <article className={`prop-card-list-mode ${isHot ? 'is-hot-deal' : ''}`}>
        {/* Top Identification Row */}
        <div className="list-mode-top-row">
          <div className="list-mode-id-group">
            <span className="list-mode-id">[{prop.id}]</span>
            <span className="list-mode-cat-badge">{getSubCategoryTag()}</span>
          </div>
          <div className="list-mode-badges-group">
            <span className={`mandate-badge ${mandateClass}`}>
              {isIndirect ? 'INDIRECT LISTING' : 'DIRECT LISTING'}
            </span>
            {isHot && (
              <span className="hot-deal-badge">
                {prop.primaryGroup === 'Commercial' ? 'HOT - COM' : 'HOT - RESI'}
              </span>
            )}
          </div>
        </div>

        {/* Title & Hierarchy Line */}
        <h3 className="list-mode-title">{prop.title}</h3>
        <div className="list-mode-area-row">
          <span className="area-label">AREA – {prop.area.toUpperCase()}</span>
          <span className="subarea-label">SUB AREA : {subAreaDisplay}</span>
          <span className="project-label">PROJECT NAME : {projectNameDisplay}</span>
        </div>

        {/* Precise Spec Grid per Document Page 1 */}
        <div className="list-mode-spec-table">
          {prop.bhk && (
            <div className="list-table-col">
              <span className="list-th">BHK</span>
              <span className="list-td">{prop.bhk}</span>
            </div>
          )}
          {(prop.plotArea || prop.plotSize) && (
            <div className="list-table-col">
              <span className="list-th">PLOT SIZE</span>
              <span className="list-td">{(prop.plotArea || prop.plotSize).toLocaleString('en-IN')} SFT</span>
            </div>
          )}
          {prop.dimensions && (
            <div className="list-table-col">
              <span className="list-th">DIMENSION</span>
              <span className="list-td">{prop.dimensions}</span>
            </div>
          )}
          {prop.builtUpArea && (
            <div className="list-table-col">
              <span className="list-th">BUILT UP</span>
              <span className="list-td">{prop.builtUpArea.toLocaleString('en-IN')} SFT</span>
            </div>
          )}
          {prop.coveredArea && (
            <div className="list-table-col">
              <span className="list-th">COVERED AREA</span>
              <span className="list-td">{prop.coveredArea.toLocaleString('en-IN')} SFT</span>
            </div>
          )}
          {prop.workstations && (
            <div className="list-table-col">
              <span className="list-th">WORKSTATION</span>
              <span className="list-td">{prop.workstations} SEATS</span>
            </div>
          )}
          {prop.cabins && (
            <div className="list-table-col">
              <span className="list-th">CABIN</span>
              <span className="list-td">{prop.cabins}</span>
            </div>
          )}
          {prop.carPark && (
            <div className="list-table-col">
              <span className="list-th">CAR PARK</span>
              <span className="list-td">{prop.carPark}</span>
            </div>
          )}
          {prop.rentalIncome && (
            <div className="list-table-col">
              <span className="list-th">MONTHLY RENT</span>
              <span className="list-td">{prop.rentalIncome}</span>
            </div>
          )}
          {prop.roadWidth && (
            <div className="list-table-col">
              <span className="list-th">ROAD WIDTH</span>
              <span className="list-td">{prop.roadWidth}</span>
            </div>
          )}
          {prop.facing && (
            <div className="list-table-col">
              <span className="list-th">FACING</span>
              <span className="list-td">{prop.facing}</span>
            </div>
          )}
          {prop.acres && (
            <div className="list-table-col">
              <span className="list-th">EXTENT</span>
              <span className="list-td">{prop.acres} ACRES</span>
            </div>
          )}
          {prop.frontage && (
            <div className="list-table-col">
              <span className="list-th">FRONTAGE</span>
              <span className="list-td">{prop.frontage}</span>
            </div>
          )}
          {prop.surveyNo && (
            <div className="list-table-col">
              <span className="list-th">SURVEY NO</span>
              <span className="list-td">{prop.surveyNo}</span>
            </div>
          )}
          {prop.floor && (
            <div className="list-table-col">
              <span className="list-th">FLOOR</span>
              <span className="list-td">{prop.floor}</span>
            </div>
          )}
          <div className="list-table-col price-col">
            <span className="list-th">SALE PRICE</span>
            <span className="list-td price-val">{priceInfo.short}</span>
          </div>
        </div>

        {/* Description Row */}
        <div className="list-mode-details">
          <strong>DESCRIPTION:</strong> {prop.details}
        </div>

        {/* Location & Contact Bar */}
        <div className="list-mode-bottom-bar">
          <div className="list-mode-loc">
            <strong>LOCATION :</strong>{' '}
            {prop.googleLocation ? (
              <a href={prop.googleLocation} target="_blank" rel="noopener noreferrer">
                Open Map Pin ↗
              </a>
            ) : (
              <span>{prop.area}</span>
            )}
          </div>
          <div className="list-mode-actions">
            <a href={callUrl} className="btn-prop-action call-tiger">
              📞 CALL 9740402975
            </a>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn-prop-action whatsapp">
              💬 WHATSAPP 9740402975
            </a>
            <button type="button" className="btn-prop-action save" onClick={() => onEnquire(prop)}>
              🔖 ENQUIRE
            </button>
          </div>
        </div>
      </article>
    );
  }

  // =========================================================================
  // 3. GRID MODE (Enhanced 2-Column Card)
  // =========================================================================
  return (
    <article className={`property-card ${isHot ? 'is-hot-deal' : ''}`}>
      <div>
        {prop.imageUrl && (
          <div className="prop-uploaded-image-wrap">
            <img src={prop.imageUrl} alt={prop.title} loading="lazy" />
          </div>
        )}

        {/* Top Header: Badges & ID Code */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
            {isHot && <span className="hot-deal-badge">HOT DEAL</span>}
            <span className={`mandate-badge ${mandateClass}`}>
              {isIndirect ? 'Indirect' : 'Direct'}
            </span>
            <span className="prop-category-tag">{getSubCategoryTag()}</span>
          </div>
          <span style={{ color: '#2563EB', fontWeight: 700, fontSize: '0.78rem', fontFamily: 'var(--font-mono)' }}>
            {prop.id}
          </span>
        </div>

        {/* Headline Row: Title & Locality + Sub Area / Project Name */}
        <div style={{ marginBottom: '0.65rem' }}>
          <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#0F172A', margin: '0 0 0.25rem 0', lineHeight: 1.25 }}>
            {prop.title}
          </h2>
          <div style={{ fontSize: '0.82rem', color: '#64748B', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.35rem' }}>
            <span>📍 {prop.area}</span>
            <span>•</span>
            <span>Sub Area: <strong>{subAreaDisplay}</strong></span>
            <span>•</span>
            <span>Project: <strong>{projectNameDisplay}</strong></span>
          </div>
        </div>

        {/* Valuation: Bold Royal Blue Price */}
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

        {/* Specs Grid */}
        <div className="prop-spec-grid">
          {prop.bhk && (
            <div className="spec-cell">
              <span className="spec-key">Configuration</span>
              <span className="spec-val">{prop.bhk}</span>
            </div>
          )}
          {(prop.plotArea || prop.plotSize) && (
            <div className="spec-cell">
              <span className="spec-key">Plot Area</span>
              <span className="spec-val">{(prop.plotArea || prop.plotSize).toLocaleString('en-IN')} sq.ft</span>
            </div>
          )}
          {prop.builtUpArea && (
            <div className="spec-cell">
              <span className="spec-key">Built-up</span>
              <span className="spec-val">{prop.builtUpArea.toLocaleString('en-IN')} sq.ft</span>
            </div>
          )}
          {prop.coveredArea && (
            <div className="spec-cell">
              <span className="spec-key">Covered Area</span>
              <span className="spec-val">{prop.coveredArea.toLocaleString('en-IN')} sq.ft</span>
            </div>
          )}
          {prop.dimensions && (
            <div className="spec-cell">
              <span className="spec-key">Dimensions</span>
              <span className="spec-val">{prop.dimensions}</span>
            </div>
          )}
          {prop.facing && (
            <div className="spec-cell">
              <span className="spec-key">Facing</span>
              <span className="spec-val">{prop.facing}</span>
            </div>
          )}
          {prop.roadWidth && (
            <div className="spec-cell">
              <span className="spec-key">Road Width</span>
              <span className="spec-val">{prop.roadWidth}</span>
            </div>
          )}
          {prop.rentalIncome && (
            <div className="spec-cell">
              <span className="spec-key">Monthly Rent</span>
              <span className="spec-val">{prop.rentalIncome}</span>
            </div>
          )}
          {prop.workstations && (
            <div className="spec-cell">
              <span className="spec-key">Workstations</span>
              <span className="spec-val">{prop.workstations} Seats</span>
            </div>
          )}
          {prop.carPark && (
            <div className="spec-cell">
              <span className="spec-key">Car Park</span>
              <span className="spec-val">{prop.carPark} Cars</span>
            </div>
          )}
          {prop.acres && (
            <div className="spec-cell">
              <span className="spec-key">Extent</span>
              <span className="spec-val">{prop.acres} Acres</span>
            </div>
          )}
          {prop.floor && (
            <div className="spec-cell">
              <span className="spec-key">Floor</span>
              <span className="spec-val">{prop.floor}</span>
            </div>
          )}
        </div>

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
          {isIndirect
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
