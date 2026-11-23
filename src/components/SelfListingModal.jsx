/**
 * BROKER & OWNER SELF-LISTING MODAL
 * Wireframe Reference: project details-2.docx (lines 744 to 825)
 * Enables fellow brokers and direct property owners to submit properties.
 *
 * Privacy & Approval Guarantee:
 * - Submissions are queued in Admin Portal (Pending Approvals).
 * - Submitter's phone number is kept STRICTLY confidential in backend.
 * - Frontend always displays Call Tiger's hotline (+91 97404 02975).
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const CATEGORY_OPTIONS = [
  { id: 'gated_community', label: '1) Gated Community (Plot or Villa)', formType: 'bungalow_building', subCategory: 'gated_community_building', primaryGroup: 'Residential' },
  { id: 'land', label: '2) Land (Agri, Converted, Industrial, Within City)', formType: 'land', subCategory: 'land_parcel', primaryGroup: 'Residential' },
  { id: 'residential_plot', label: '3) Residential Plot / Site', formType: 'site', subCategory: 'residential_site', primaryGroup: 'Residential' },
  { id: 'bungalow_house', label: '4) Residential House / Beautiful Bungalow', formType: 'bungalow_building', subCategory: 'beautiful_bungalow', primaryGroup: 'Residential' },
  { id: 'commercial_plot', label: '5) Commercial Plot / Old House (Commercial Location)', formType: 'site', subCategory: 'commercial_site', primaryGroup: 'Commercial' },
  { id: 'commercial_building', label: '6) Commercial Vacant or Rental Earning Building', formType: 'commercial_building', subCategory: 'commercial_building', primaryGroup: 'Commercial' },
  { id: 'office_rent', label: '7) Office Space for Rent', formType: 'office_space', subCategory: 'office_space', primaryGroup: 'Commercial', forRent: true },
  { id: 'office_sale', label: '8) Office Space for Sale', formType: 'office_space', subCategory: 'office_space', primaryGroup: 'Commercial', forRent: false }
];

export default function SelfListingModal({ isOpen, onClose, role = 'broker' }) {
  const { areas, addPendingSubmission } = useApp();

  const isBroker = role === 'broker';

  // Form State
  const [submitterName, setSubmitterName] = useState('');
  const [submitterPhone, setSubmitterPhone] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(CATEGORY_OPTIONS[0].id);
  const [area, setArea] = useState(areas[0] || 'Sadashivanagar');
  const [subArea, setSubArea] = useState('');
  const [projectName, setProjectName] = useState('');
  const [priceCr, setPriceCr] = useState('');
  const [askingRent, setAskingRent] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    const catObj = CATEGORY_OPTIONS.find(c => c.id === selectedCategory) || CATEGORY_OPTIONS[0];

    const submissionData = {
      submitterRole: isBroker ? 'broker' : 'owner',
      submitterName: submitterName.trim(),
      submitterPhone: submitterPhone.trim(),
      category: selectedCategory,
      formType: catObj.formType,
      subCategory: catObj.subCategory,
      primaryGroup: catObj.primaryGroup,
      title: title.trim(),
      area,
      subArea: subArea.trim() || 'nil',
      projectName: projectName.trim() || 'nil',
      priceCr: priceCr ? parseFloat(priceCr) : 0,
      askingRent: askingRent.trim(),
      description: description.trim(),
      mandate: isBroker ? 'Indirect' : 'Direct'
    };

    addPendingSubmission(submissionData);

    // Reset Form & Close
    setSubmitterName('');
    setSubmitterPhone('');
    setSubArea('');
    setProjectName('');
    setPriceCr('');
    setAskingRent('');
    setTitle('');
    setDescription('');
    onClose();
  };

  return (
    <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-dialog" style={{ maxWidth: '640px', maxHeight: '90vh', overflowY: 'auto' }}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">✕</button>

        <span className="letter-badge" style={{ background: isBroker ? '#EFF6FF' : '#F0FDF4', color: isBroker ? '#2563EB' : '#16A34A', borderColor: isBroker ? '#93C5FD' : '#86EFAC' }}>
          {isBroker ? '🤝 BROKER MANDATE PORTAL' : '🏡 DIRECT OWNER LISTING PORTAL'}
        </span>

        <h2 className="admin-panel-title" style={{ marginTop: '0.45rem', fontSize: '1.4rem' }}>
          {isBroker
            ? 'Brokers — Please List Your Direct Properties Here'
            : 'Owner — Please List Your Properties Here for Sale for Free'}
        </h2>

        <p className="admin-panel-subtitle" style={{ fontSize: '0.86rem', lineHeight: 1.5 }}>
          {isBroker
            ? '“CALLTIGER” will market your direct property across our high-net-worth network. We respect consultant mandates and divide commissions equally.'
            : 'All Bangalore agents will connect via Call Tiger to bring qualified buyers directly to your property.'}
        </p>

        {/* Explicit Privacy Notice from Document */}
        <div style={{ background: '#FEF3C7', border: '1px solid #FCD34D', borderRadius: '8px', padding: '0.75rem 1rem', marginBottom: '1.15rem', fontSize: '0.8rem', color: '#92400E', lineHeight: 1.5 }}>
          <strong>🔒 Privacy &amp; Approval Protection:</strong> All listings are reviewed and approved by Manjunath T R at the backend before appearing live.
          <strong> Your phone number will be visible to Admin only.</strong> On the public website, Call Tiger’s verified hotline is displayed so your privacy remains 100% protected. When a serious buyer or agent shows interest, Call Tiger connects them directly to you.
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            {/* Name */}
            <div className="form-field">
              <label>Your Name *</label>
              <input
                type="text"
                className="admin-input"
                placeholder={isBroker ? "e.g. Ramesh Kumar (Consultant)" : "e.g. Suresh Reddy (Owner)"}
                value={submitterName}
                onChange={(e) => setSubmitterName(e.target.value)}
                required
              />
            </div>

            {/* Mobile */}
            <div className="form-field">
              <label>Your Mobile No * (Admin Only / Private)</label>
              <input
                type="tel"
                className="admin-input"
                placeholder="+91 98xxx xxxxx"
                value={submitterPhone}
                onChange={(e) => setSubmitterPhone(e.target.value)}
                required
              />
            </div>

            {/* Category */}
            <div className="form-field full-width">
              <label>Property Category *</label>
              <select
                className="admin-select"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                required
              >
                {CATEGORY_OPTIONS.map(c => (
                  <option key={c.id} value={c.id}>{c.label}</option>
                ))}
              </select>
            </div>

            {/* Locality / Area */}
            <div className="form-field">
              <label>Locality / Area *</label>
              <select
                className="admin-select"
                value={area}
                onChange={(e) => setArea(e.target.value)}
                required
              >
                {areas.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            {/* Sub Area */}
            <div className="form-field">
              <label>Sub Area (e.g. Defence Colony, Epsilon, or nil)</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. Defence Colony / nil"
                value={subArea}
                onChange={(e) => setSubArea(e.target.value)}
              />
            </div>

            {/* Project Name */}
            <div className="form-field">
              <label>Project Name (e.g. Embassy Tech Park, Stand alone, or nil)</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. Prestige Bora / Stand alone / nil"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
              />
            </div>

            {/* Sale Price */}
            <div className="form-field">
              <label>Sale Price (₹ in Crore, if for sale)</label>
              <input
                type="number"
                step="0.01"
                className="admin-input"
                placeholder="e.g. 15.5"
                value={priceCr}
                onChange={(e) => setPriceCr(e.target.value)}
              />
            </div>

            {/* Asking Rent */}
            <div className="form-field">
              <label>Asking Rent (if for rent / lease)</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. ₹ 10 Lakhs / month"
                value={askingRent}
                onChange={(e) => setAskingRent(e.target.value)}
              />
            </div>

            {/* Headline / Title */}
            <div className="form-field full-width">
              <label>Property Headline / Title *</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. 4 BHK Luxury Bungalow on 60x40 Plot in Defence Colony"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            {/* Description */}
            <div className="form-field full-width">
              <label>Description of Property *</label>
              <textarea
                className="admin-textarea"
                rows="4"
                placeholder="Detailed specifications: Plot size, built-up, facing, road width, amenities, tenants, parking..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="modal-actions" style={{ marginTop: '1.25rem' }}>
            <button
              type="submit"
              className="btn-admin-submit"
              style={{ background: isBroker ? '#2563EB' : '#16A34A', borderColor: isBroker ? '#2563EB' : '#16A34A', width: '100%' }}
            >
              + Add to Call Tiger Inventory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
