/**
 * PDF & WORD FORMAT DOSSIER EXPORT MODAL (project details-2.docx)
 * Two dedicated export modes:
 * 1. Area-Specific Export: Choose Area / Locality + [✓] Commercial + [✓] Residential
 * 2. All-Area Specialty Export: All Area / Locality + [✓] Land + [✓] Gated + [✓] Office Rent + [✓] Office Sale
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { generateDocxDossier } from '../utils/docxGenerator';
import { generatePdfDossier } from '../utils/pdfGenerator';
import { getCardKind, matchesLocality } from '../utils/propertyHelpers';

export default function ExportModal({ isOpen, onClose }) {
  const { properties, areas, showToast } = useApp();

  const [exportMode, setExportMode] = useState('area'); // 'area' | 'specialty'

  // Section 1: Area-Specific (Multi-Area selection)
  const [selectAllAreas, setSelectAllAreas] = useState(true);
  const [selectedAreas, setSelectedAreas] = useState([]);
  const [areaSearch, setAreaSearch] = useState('');
  const [includeCommercial, setIncludeCommercial] = useState(true);
  const [includeResidential, setIncludeResidential] = useState(true);

  // Section 2: All Area Specialty (Land, Gated, Office Rent, Office Sale)
  const [specArea, setSpecArea] = useState('ALL');
  const [includeLand, setIncludeLand] = useState(true);
  const [includeGated, setIncludeGated] = useState(true);
  const [includeOfficeRent, setIncludeOfficeRent] = useState(true);
  const [includeOfficeSale, setIncludeOfficeSale] = useState(true);

  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  // Toggle a single area in multi-select mode
  const handleToggleArea = (areaName) => {
    if (selectAllAreas) {
      setSelectAllAreas(false);
      setSelectedAreas([areaName]);
      return;
    }
    setSelectedAreas(prev =>
      prev.includes(areaName)
        ? prev.filter(a => a !== areaName)
        : [...prev, areaName]
    );
  };

  // Precompute counts per area and sort areas with listings first
  const areasWithCounts = areas
    .map(a => ({
      name: a,
      count: properties.filter(p => matchesLocality(p, a)).length
    }))
    .sort((a, b) => {
      if (b.count > 0 && a.count === 0) return 1;
      if (a.count > 0 && b.count === 0) return -1;
      if (b.count !== a.count) return b.count - a.count;
      return a.name.localeCompare(b.name);
    });

  const filteredAreaOptions = areaSearch.trim()
    ? areasWithCounts.filter(item =>
        item.name.toLowerCase().includes(areaSearch.trim().toLowerCase())
      )
    : areasWithCounts;

  // Filtered list for Mode 1 (Area-specific — supports multiple selected areas)
  const areaProps = properties.filter(p => {
    const matchesA = selectAllAreas
      ? true
      : selectedAreas.length > 0 && selectedAreas.some(a => matchesLocality(p, a));
    if (!matchesA) return false;
    if (!includeCommercial && p.primaryGroup === 'Commercial') return false;
    if (!includeResidential && p.primaryGroup === 'Residential') return false;
    return true;
  });

  // Filtered list for Mode 2 (All Area Specialty)
  const specialtyProps = properties.filter(p => {
    const matchesA = specArea === 'ALL' || matchesLocality(p, specArea);
    if (!matchesA) return false;
    const kind = getCardKind(p);
    if (kind === 'land') return includeLand;
    if (kind === 'gated_site' || kind === 'gated_building' || p.isGatedCommunity) return includeGated;
    if (kind === 'office_rent') return includeOfficeRent;
    if (kind === 'office_sale') return includeOfficeSale;
    return false;
  });

  const targetProps = exportMode === 'area' ? areaProps : specialtyProps;

  const getDivisionLabel = () => {
    if (exportMode === 'area') {
      return includeCommercial && includeResidential
        ? 'Commercial & Residential'
        : includeCommercial
          ? 'Commercial Properties'
          : 'Residential Properties';
    }
    return [
      includeLand && 'Land',
      includeGated && 'Gated Community',
      includeOfficeRent && 'Office Space Rent',
      includeOfficeSale && 'Office Space Sale'
    ].filter(Boolean).join(', ') || 'Selected Categories';
  };

  const activeAreaLabel = exportMode === 'area'
    ? (selectAllAreas
        ? 'All Areas'
        : selectedAreas.length === 0
          ? 'No Area Selected'
          : selectedAreas.length <= 3
            ? selectedAreas.join(', ')
            : `${selectedAreas.slice(0, 2).join(', ')} +${selectedAreas.length - 2} Areas`)
    : (specArea === 'ALL' ? 'All Bangalore Areas' : specArea);

  const handleDownloadPdf = async () => {
    if (targetProps.length === 0) {
      showToast('No properties found matching your export filter.');
      return;
    }
    setIsExporting(true);
    try {
      await generatePdfDossier({
        properties: targetProps,
        area: activeAreaLabel,
        division: getDivisionLabel()
      });
      showToast(`PDF Property List (${targetProps.length} listings) downloaded!`);
      onClose();
    } catch (err) {
      console.error(err);
      showToast('Failed to generate PDF.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadWord = async () => {
    if (targetProps.length === 0) {
      showToast('No properties found matching your export filter.');
      return;
    }
    setIsExporting(true);
    try {
      await generateDocxDossier({
        properties: targetProps,
        area: activeAreaLabel,
        division: getDivisionLabel()
      });
      showToast(`Word Document (${targetProps.length} listings) downloaded!`);
      onClose();
    } catch (err) {
      console.error(err);
      showToast('Failed to generate Word document.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-dialog" style={{ maxWidth: '640px' }}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">✕</button>

        <span className="letter-badge">1-CLICK PORTFOLIO EXPORT (MOBILE &amp; COMPUTER)</span>
        <h2 className="admin-panel-title" style={{ marginTop: '0.45rem' }}>
          Download Properties in PDF or Word Format
        </h2>
        <p className="admin-panel-subtitle">
          Export verified properties in PDF format or Microsoft Word documents for client presentations.
        </p>

        {/* Mode Switcher Tabs: Area Specific vs All Area Specialty */}
        <div className="ct-role-switch-bar" style={{ marginBottom: '1rem' }}>
          <button
            type="button"
            className={`ct-role-tab ${exportMode === 'area' ? 'active' : ''}`}
            onClick={() => setExportMode('area')}
          >
            📍 Area Specific (Com / Resi)
          </button>
          <button
            type="button"
            className={`ct-role-tab ${exportMode === 'specialty' ? 'active' : ''}`}
            onClick={() => setExportMode('specialty')}
          >
            🏢 All Area (Land / Gated / Office)
          </button>
        </div>

        {exportMode === 'area' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="ct-multi-area-box">
              <div className="ct-multi-area-header">
                <label className="ct-multi-area-label">
                  Choose Areas / Localities (Select Multiple)
                </label>
                <div className="ct-multi-area-actions">
                  <button
                    type="button"
                    className={`ct-mini-pill-btn ${selectAllAreas ? 'active' : ''}`}
                    onClick={() => {
                      setSelectAllAreas(true);
                      setSelectedAreas([]);
                    }}
                  >
                    All Areas ({properties.length})
                  </button>
                  {(!selectAllAreas && selectedAreas.length > 0) && (
                    <button
                      type="button"
                      className="ct-mini-pill-btn"
                      onClick={() => {
                        setSelectAllAreas(false);
                        setSelectedAreas([]);
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* Selected Area Chips */}
              {!selectAllAreas && selectedAreas.length > 0 && (
                <div className="ct-selected-chips-row">
                  {selectedAreas.map(areaName => (
                    <span key={areaName} className="ct-selected-area-chip">
                      <span>{areaName}</span>
                      <button
                        type="button"
                        onClick={() => handleToggleArea(areaName)}
                        aria-label={`Remove ${areaName}`}
                      >
                        ✕
                      </button>
                    </span>
                  ))}
                </div>
              )}

              {/* Search Input */}
              <input
                type="search"
                className="admin-input ct-multi-area-search"
                placeholder="Search locality (e.g. Indiranagar, Koramangala, Sadashivanagar)..."
                value={areaSearch}
                onChange={(e) => setAreaSearch(e.target.value)}
              />

              {/* Scrollable Multi-Checkbox Area List */}
              <div className="ct-multi-area-list" role="group" aria-label="Select Bangalore areas">
                {filteredAreaOptions.length > 0 ? (
                  filteredAreaOptions.map(({ name, count }) => {
                    const isChecked = !selectAllAreas && selectedAreas.includes(name);
                    return (
                      <label
                        key={name}
                        className={`ct-multi-area-item ${isChecked ? 'checked' : ''} ${count === 0 ? 'is-empty' : ''}`}
                      >
                        <span className="ct-multi-area-item-left">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleArea(name)}
                          />
                          <span className="ct-multi-area-name">{name}</span>
                        </span>
                        <span className="ct-multi-area-count">{count}</span>
                      </label>
                    );
                  })
                ) : (
                  <div className="ct-multi-area-empty">
                    No localities matching &ldquo;{areaSearch}&rdquo;
                  </div>
                )}
              </div>
            </div>

            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-sm)', padding: '0.9rem 1.15rem' }}>
              <span style={{ display: 'block', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.55rem', textTransform: 'uppercase' }}>
                Area-Specific Property Types
              </span>
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <label className="checkbox-label">
                  <input type="checkbox" checked={includeCommercial} onChange={(e) => setIncludeCommercial(e.target.checked)} />
                  <span>[✓] Commercial Properties</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={includeResidential} onChange={(e) => setIncludeResidential(e.target.checked)} />
                  <span>[✓] Residential Properties</span>
                </label>
              </div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.74rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
                All Area / Locality ▾
              </label>
              <select className="admin-select" value={specArea} onChange={(e) => setSpecArea(e.target.value)}>
                <option value="ALL">All Bangalore Areas</option>
                {areas.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-sm)', padding: '0.9rem 1.15rem' }}>
              <span style={{ display: 'block', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.55rem', textTransform: 'uppercase' }}>
                Select Specialty Categories
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.65rem' }}>
                <label className="checkbox-label">
                  <input type="checkbox" checked={includeLand} onChange={(e) => setIncludeLand(e.target.checked)} />
                  <span>[✓] Land Properties</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={includeGated} onChange={(e) => setIncludeGated(e.target.checked)} />
                  <span>[✓] Gated Properties</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={includeOfficeRent} onChange={(e) => setIncludeOfficeRent(e.target.checked)} />
                  <span>[✓] Office Space Rent</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={includeOfficeSale} onChange={(e) => setIncludeOfficeSale(e.target.checked)} />
                  <span>[✓] Office Space Sale (Standalone / Tech Park)</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Matching Summary */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', marginTop: '1.1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
          <span>Filtered Properties:</span>
          <span style={{ fontWeight: 700, color: 'var(--accent-gold)' }}>{targetProps.length} Listings Selected</span>
        </div>

        {/* Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.85rem', marginTop: '1rem' }}>
          <button
            type="button"
            className="btn-primary-submit"
            disabled={isExporting || targetProps.length === 0}
            onClick={handleDownloadPdf}
            style={{ textAlign: 'center' }}
          >
            📄 Choose PDF Format
          </button>

          <button
            type="button"
            className="btn-primary-submit"
            disabled={isExporting || targetProps.length === 0}
            onClick={handleDownloadWord}
            style={{ textAlign: 'center', background: 'linear-gradient(135deg, #1C2331 0%, #2A364E 100%)' }}
          >
            📝 Choose Word Format
          </button>
        </div>
      </div>
    </div>
  );
}
