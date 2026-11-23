/**
 * PAGE 21 WIREFRAME: PDF & WORD FORMAT DOSSIER EXPORT MODAL
 * Enhanced with specifications from project details.docx:
 * - Choose Area
 * - Format: PDF or Word
 * - Multi-category checkboxes: [Com ✓] [Resi ✓] [Land ✓] [Gated Community ✓] [Office Space Rent ✓] [Office Space Sale ✓]
 * - Commercial brackets: 5-15 Cr, 16-50 Cr, 30-1000 Cr, 50-1000 Cr
 * - 1-Click Instant Executive Dossier presets
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { generateDocxDossier } from '../utils/docxGenerator';
import { generatePdfDossier } from '../utils/pdfGenerator';

export default function ExportModal({ isOpen, onClose }) {
  const { properties, areas, showToast } = useApp();

  const [selectedArea, setSelectedArea] = useState('ALL');
  const [includeCommercial, setIncludeCommercial] = useState(true);
  const [includeResidential, setIncludeResidential] = useState(true);
  const [includeLand, setIncludeLand] = useState(true);
  const [includeGated, setIncludeGated] = useState(true);
  const [includeOfficeRent, setIncludeOfficeRent] = useState(true);
  const [includeOfficeSale, setIncludeOfficeSale] = useState(true);
  const [priceBracket, setPriceBracket] = useState('ALL'); // 'ALL' | '5-15' | '16-50' | '30-1000' | '50-1000'
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  // Filter properties according to selections
  let targetProps = properties.filter(p => {
    const matchesArea = selectedArea === 'ALL' || p.area === selectedArea;
    if (!matchesArea) return false;

    // Price bracket check
    const price = Number(p.priceCr) || 0;
    if (priceBracket === '5-15' && (price < 5 || price > 15)) return false;
    if (priceBracket === '16-50' && (price < 16 || price > 50)) return false;
    if (priceBracket === '30-1000' && (price < 30 || price > 1000)) return false;
    if (priceBracket === '50-1000' && (price < 50 || price > 1000)) return false;

    // Category checks
    const isCommercial = p.primaryGroup === 'Commercial' && p.formType !== 'office_space' && p.formType !== 'land';
    const isResidential = p.primaryGroup === 'Residential' && !p.isGatedCommunity && p.subCategory !== 'gated_community_site' && p.subCategory !== 'gated_community_building';
    const isLand = p.formType === 'land' || p.subCategory === 'land_parcel';
    const isGated = p.isGatedCommunity || p.subCategory === 'gated_community_site' || p.subCategory === 'gated_community_building';
    const isOfficeRent = (p.formType === 'office_space' || p.subCategory === 'office_space') && Boolean(p.askingRent);
    const isOfficeSale = (p.formType === 'office_space' || p.subCategory === 'office_space') && !p.askingRent;

    if (!includeCommercial && isCommercial) return false;
    if (!includeResidential && isResidential) return false;
    if (!includeLand && isLand) return false;
    if (!includeGated && isGated) return false;
    if (!includeOfficeRent && isOfficeRent) return false;
    if (!includeOfficeSale && isOfficeSale) return false;

    return true;
  });

  const handleDownloadPdf = () => {
    if (targetProps.length === 0) {
      showToast('No properties found matching your export filter.');
      return;
    }
    setIsExporting(true);
    try {
      generatePdfDossier({
        properties: targetProps,
        area: selectedArea === 'ALL' ? 'All Areas' : selectedArea,
        division: `Selected Portfolio (${targetProps.length} Listings)`
      });
      showToast('PDF Dossier downloaded successfully!');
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
        area: selectedArea === 'ALL' ? 'All Areas' : selectedArea,
        division: `Selected Portfolio (${targetProps.length} Listings)`
      });
      showToast('Word Document (.docx) downloaded successfully!');
      onClose();
    } catch (err) {
      console.error(err);
      showToast('Failed to generate Word document.');
    } finally {
      setIsExporting(false);
    }
  };

  // Quick 1-Click Presets
  const applyCommercial30To1000Preset = () => {
    setSelectedArea('ALL');
    setIncludeCommercial(true);
    setIncludeResidential(false);
    setIncludeLand(false);
    setIncludeGated(false);
    setIncludeOfficeRent(false);
    setIncludeOfficeSale(true);
    setPriceBracket('30-1000');
  };

  const applyDirectMandatesPreset = () => {
    setSelectedArea('ALL');
    setIncludeCommercial(true);
    setIncludeResidential(true);
    setIncludeLand(true);
    setIncludeGated(true);
    setIncludeOfficeRent(true);
    setIncludeOfficeSale(true);
    setPriceBracket('ALL');
  };

  return (
    <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-dialog" style={{ maxWidth: '640px' }}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">✕</button>

        <span className="letter-badge">PAGE 21 WIREFRAME SPECIFICATION</span>
        <h2 className="admin-panel-title" style={{ marginTop: '0.45rem' }}>
          Download Properties in PDF or Word Format
        </h2>
        <p className="admin-panel-subtitle">
          Export verified property briefs into executive PDF or Microsoft Word documents for client presentations.
        </p>

        {/* 1-Click Quick Presets */}
        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', margin: '0.9rem 0' }}>
          <button
            type="button"
            onClick={applyCommercial30To1000Preset}
            style={{
              padding: '0.45rem 0.85rem',
              borderRadius: '9999px',
              border: priceBracket === '30-1000' ? '2px solid #2563EB' : '1px solid #CBD5E1',
              background: priceBracket === '30-1000' ? '#EFF6FF' : '#F8FAFC',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: priceBracket === '30-1000' ? '#2563EB' : '#1E293B',
              cursor: 'pointer'
            }}
          >
            ⚡ Commercial ₹30 Cr – ₹1,000 Cr
          </button>

          <button
            type="button"
            onClick={applyDirectMandatesPreset}
            style={{
              padding: '0.45rem 0.85rem',
              borderRadius: '9999px',
              border: '1px solid #CBD5E1',
              background: '#F8FAFC',
              fontSize: '0.78rem',
              fontWeight: 700,
              color: '#1E293B',
              cursor: 'pointer'
            }}
          >
            🐅 All Direct Mandates
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', margin: '0.85rem 0' }}>
          {/* Choose Area */}
          <div>
            <label style={{ display: 'block', fontSize: '0.74rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
              Choose Area / Locality ▾
            </label>
            <select
              className="admin-select"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
            >
              <option value="ALL">All Bangalore Areas ({properties.length} Properties)</option>
              {areas.map(a => {
                const count = properties.filter(p => p.area === a).length;
                return (
                  <option key={a} value={a}>
                    {a} ({count} listings)
                  </option>
                );
              })}
            </select>
          </div>

          {/* Price Bracket Selection */}
          <div>
            <label style={{ display: 'block', fontSize: '0.74rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
              Price Bracket ▾
            </label>
            <select
              className="admin-select"
              value={priceBracket}
              onChange={(e) => setPriceBracket(e.target.value)}
            >
              <option value="ALL">All Price Brackets</option>
              <option value="5-15">₹5 Cr to ₹15 Cr</option>
              <option value="16-50">₹16 Cr to ₹50 Cr</option>
              <option value="30-1000">₹30 Cr to ₹1,000 Cr (Institutional Commercial)</option>
              <option value="50-1000">₹50 Cr to ₹1,000 Cr</option>
            </select>
          </div>

          {/* Division Checkboxes: [ Com ✓ ] [ Resi ✓ ] [ Land ✓ ] [ Gated ✓ ] [ Office Rent ✓ ] [ Office Sale ✓ ] */}
          <div style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-sm)', padding: '0.85rem 1rem' }}>
            <span style={{ display: 'block', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-muted)', marginBottom: '0.55rem', textTransform: 'uppercase' }}>
              Real Estate Categories (Multi-Select)
            </span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '0.65rem' }}>
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeCommercial}
                  onChange={(e) => setIncludeCommercial(e.target.checked)}
                />
                <span>Commercial [Com]</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeResidential}
                  onChange={(e) => setIncludeResidential(e.target.checked)}
                />
                <span>Residential [Resi]</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeLand}
                  onChange={(e) => setIncludeLand(e.target.checked)}
                />
                <span>Land Parcels</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeGated}
                  onChange={(e) => setIncludeGated(e.target.checked)}
                />
                <span>Gated Community</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeOfficeRent}
                  onChange={(e) => setIncludeOfficeRent(e.target.checked)}
                />
                <span>Office Space Rent</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={includeOfficeSale}
                  onChange={(e) => setIncludeOfficeSale(e.target.checked)}
                />
                <span>Office Space Sale</span>
              </label>
            </div>
          </div>

          {/* Matching Summary */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.75rem 1rem', background: 'var(--bg-primary)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', fontFamily: 'var(--font-mono)', fontSize: '0.82rem' }}>
            <span>Filtered Properties:</span>
            <span style={{ fontWeight: 700, color: '#2563EB' }}>{targetProps.length} Listings Selected</span>
          </div>

          {/* Action Buttons: Choose PDF Format / Choose Word Format */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.85rem' }}>
            <button
              type="button"
              className="btn-primary-submit"
              disabled={isExporting || targetProps.length === 0}
              onClick={handleDownloadPdf}
              style={{ textAlign: 'center', background: '#2563EB', color: '#FFF' }}
            >
              📄 Choose PDF Format
            </button>

            <button
              type="button"
              className="btn-primary-submit"
              disabled={isExporting || targetProps.length === 0}
              onClick={handleDownloadWord}
              style={{ textAlign: 'center', background: 'linear-gradient(135deg, #1C2331 0%, #2A364E 100%)', color: '#FFF' }}
            >
              📝 Choose Word Format
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
