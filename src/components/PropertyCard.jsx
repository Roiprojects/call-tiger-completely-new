import React, { useState } from 'react';
import {
  CALL_TIGER_PHONE,
  CALL_TIGER_WHATSAPP,
  getCleanSubArea,
  getCleanProjectName,
  getTemplateHeaderLabel,
  getHotBadgeLabel,
  getStrictSpecs,
  getPropertyImageUrl,
  formatCrShort
} from '../utils/propertyHelpers';

export default function PropertyCard({ prop, onEnquire, viewMode = 'grid' }) {
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  const isHot = Boolean(prop.hotCommercial || prop.hotResidential);
  const mandateType = (prop.mandate || 'Direct').toLowerCase() === 'indirect' ? 'Indirect' : 'Direct';
  const mandateClass = mandateType === 'Indirect' ? 'indirect' : 'direct';

  const subArea = getCleanSubArea(prop);
  const projectName = getCleanProjectName(prop);
  const headerLabel = getTemplateHeaderLabel(prop);
  const hotLabel = getHotBadgeLabel(prop);
  const specs = getStrictSpecs(prop);
  const displayImageUrl = getPropertyImageUrl(prop);
  const hasCustomImage = Boolean(prop.imageUrl && String(prop.imageUrl).trim());

  const whatsappMessage = encodeURIComponent(
    `Hello Manjunath (Call Tiger), I am interested in Property [${prop.id}] — ${headerLabel} in ${prop.area}${subArea ? ` (${subArea})` : ''} listed at ${formatCrShort(prop.priceCr)} (${mandateType} Listing). Please share details.`
  );
  const whatsappUrl = `https://wa.me/${CALL_TIGER_WHATSAPP}?text=${whatsappMessage}`;

  const privacyNotice =
    mandateType === 'Indirect'
      ? 'Indirect listing — agent number not displayed here. If any buyer or agent shows interest, Call Tiger will help connect the concerned agent.'
      : 'Direct listing — owner number not displayed here. If any buyer or agent shows interest, Call Tiger will help connect the concerned owner.';

  return (
    <>
      <article className={`property-card ct-strict-card ${viewMode === 'list' ? 'ct-list-mode' : 'ct-grid-mode'} ${isHot ? 'is-hot-deal' : ''}`}>
        <div className="ct-card-body-layout">
          {/* Property Image Showcase (Uploaded Photo first, curated architectural image fallback) */}
          <div
            className="ct-card-media-wrap"
            onClick={() => setIsLightboxOpen(true)}
            role="button"
            tabIndex={0}
            aria-label={`View full photo for ${prop.title || headerLabel}`}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsLightboxOpen(true);
              }
            }}
          >
            <img
              src={displayImageUrl}
              alt={prop.title || headerLabel}
              loading="lazy"
              className="ct-card-media-img"
            />
            <div className="ct-card-media-badges">
              <span className="prop-id-pill ct-media-id-pill">{prop.id}</span>
              <span className={`mandate-badge ${mandateClass} ct-media-mandate-pill`}>
                {mandateType === 'Indirect' ? 'INDIRECT' : 'DIRECT'}
              </span>
            </div>
            <span className="ct-media-zoom-chip">
              {hasCustomImage ? '📷 Actual Photo • Zoom' : '🔍 View Photo'}
            </span>
          </div>

          <div className="ct-card-content-col">
            {/* Row 1: Property ID | Exact Property Type | Direct / Indirect Listing */}
            <div className="ct-card-row1">
              <div className="ct-card-row1-left">
                <span className="prop-id-pill">{prop.id}</span>
                <span className="ct-type-label">{headerLabel}</span>
              </div>
              <span className={`mandate-badge ${mandateClass}`}>
                {mandateType === 'Indirect' ? 'INDIRECT LISTING' : 'DIRECT LISTING'}
              </span>
            </div>

            {/* Row 2: AREA | SUB AREA (only if present) | PROJECT NAME (only if present) | HOT TAG */}
            <div className="ct-card-row2">
              <div className="ct-location-meta">
                <span className="ct-area-chip">
                  <strong>AREA:</strong> {prop.area}
                </span>
                {subArea && (
                  <span className="ct-subarea-chip">
                    <strong>SUB AREA:</strong> {subArea}
                  </span>
                )}
                {projectName && (
                  <span className="ct-project-chip">
                    <strong>PROJECT:</strong> {projectName}
                  </span>
                )}
              </div>
              {hotLabel && <span className="hot-deal-badge">{hotLabel}</span>}
            </div>

            {/* Row 3: Strict Spec Columns (Exact fields per property type, zero clutter) */}
            <div className="ct-strict-spec-strip" style={{ '--spec-cols': Math.min(specs.length, 6) }}>
              {specs.map((s, idx) => (
                <div key={idx} className={`ct-spec-col ${s.isPrice ? 'ct-spec-price' : ''}`}>
                  <span className="spec-key">{s.label}</span>
                  <span className="spec-val">{s.value}</span>
                </div>
              ))}
            </div>

            {/* Row 4: Description */}
            {prop.details && (
              <div className="ct-description-block">
                <span className="ct-desc-heading">DESCRIPTION: </span>
                <span className="ct-desc-body">{prop.details}</span>
              </div>
            )}
          </div>
        </div>

        {/* Row 5: Privacy Notice + Location / Call 9740402975 / WhatsApp */}
        <div className="ct-card-footer">
          <div className="ct-privacy-line">{privacyNotice}</div>

          <div className="ct-footer-controls">
            {prop.googleLocation ? (
              <a
                href={prop.googleLocation}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-location-pin"
              >
                📍 LOCATION ↗
              </a>
            ) : (
              <span className="ct-location-fallback">📍 {prop.area}</span>
            )}

            <div className="ct-footer-btns">
              <a
                href={`tel:+91${CALL_TIGER_PHONE}`}
                className="btn-prop-action call-direct"
              >
                📞 CALL {CALL_TIGER_PHONE}
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-prop-action whatsapp"
              >
                💬 WHATSAPP
              </a>
              <button
                type="button"
                className="btn-prop-action call-tiger"
                onClick={() => onEnquire(prop)}
              >
                Save / Enq
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Full-Size Property Image Lightbox */}
      {isLightboxOpen && (
        <div
          className="modal-backdrop open ct-photo-lightbox-backdrop"
          onClick={() => setIsLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Photo preview for ${prop.title || headerLabel}`}
        >
          <div className="ct-photo-lightbox-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setIsLightboxOpen(false)}
              aria-label="Close photo preview"
            >
              ✕
            </button>
            <img
              src={displayImageUrl}
              alt={prop.title || headerLabel}
              className="ct-photo-lightbox-img"
            />
            <div className="ct-photo-lightbox-caption">
              <strong>[{prop.id}] {headerLabel}</strong> — {prop.area}{subArea ? ` (${subArea})` : ''} • {formatCrShort(prop.priceCr)}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
