import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { CALL_TIGER_PHONE_DISPLAY } from '../utils/propertyHelpers';

const CATEGORY_OPTIONS = [
  { id: 'gated_community', label: '1) Gated Community', formType: 'bungalow_building', subCategory: 'gated_community_building', primaryGroup: 'Residential', isGatedCommunity: true, prefix: 'CT-GATED' },
  { id: 'land', label: '2) Land', formType: 'land', subCategory: 'land_parcel', primaryGroup: 'Residential', prefix: 'CT-LAND' },
  { id: 'residential_plot', label: '3) Residential Plot', formType: 'site', subCategory: 'residential_site', primaryGroup: 'Residential', prefix: 'CT-RSITE' },
  { id: 'residential_house', label: '4) Residential House / Bungalow', formType: 'bungalow_building', subCategory: 'beautiful_bungalow', primaryGroup: 'Residential', prefix: 'CT-RESI' },
  { id: 'commercial_plot', label: '5) Commercial Plot / Old House', formType: 'site', subCategory: 'commercial_site', primaryGroup: 'Commercial', prefix: 'CT-CSITE' },
  { id: 'commercial_building', label: '6) Commercial Vacant or Rental Earning Building', formType: 'commercial_building', subCategory: 'commercial_building', primaryGroup: 'Commercial', prefix: 'CT-COM' },
  { id: 'office_rent', label: '7) Office Space Rent', formType: 'office_space', subCategory: 'office_space', primaryGroup: 'Commercial', officeDealType: 'Rent', prefix: 'CT-OFFR' },
  { id: 'office_sale', label: '8) Office Space Sale', formType: 'office_space', subCategory: 'office_space', primaryGroup: 'Commercial', officeDealType: 'Sale', prefix: 'CT-OFFS' }
];

export default function CollaborateModal({ isOpen, onClose, initialMode = 'broker' }) {
  const { areas, submitPendingProperty, addEnquiry } = useApp();

  const [submitterRole, setSubmitterRole] = useState(initialMode); // 'broker' | 'owner'
  const [partnerName, setPartnerName] = useState('');
  const [partnerPhone, setPartnerPhone] = useState('');
  const [categoryKey, setCategoryKey] = useState('residential_house');
  const [area, setArea] = useState(areas[0] || 'Indiranagar');
  const [priceCr, setPriceCr] = useState('');
  const [askingRent, setAskingRent] = useState('');
  const [title, setTitle] = useState('');
  const [details, setDetails] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSubmitterRole(initialMode || 'broker');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const isOwner = submitterRole === 'owner';
  const mandate = isOwner ? 'Direct' : 'Indirect';

  const handleSubmit = (e) => {
    e.preventDefault();

    const cat = CATEGORY_OPTIONS.find(c => c.id === categoryKey) || CATEGORY_OPTIONS[3];
    const randId = `${cat.prefix}-${Math.floor(100 + Math.random() * 899)}`;

    // Submitter phone is kept strictly private for Admin Portal ONLY — never added to public details!
    const submission = {
      id: randId,
      formType: cat.formType,
      primaryGroup: cat.primaryGroup,
      subCategory: cat.subCategory,
      isGatedCommunity: Boolean(cat.isGatedCommunity),
      officeDealType: cat.officeDealType || undefined,
      title: title.trim(),
      area,
      subArea: '',
      projectName: '',
      priceCr: parseFloat(priceCr) || 0,
      monthlyRent: askingRent.trim(),
      rentalIncome: askingRent.trim(),
      hotCommercial: false,
      hotResidential: false,
      mandate,
      details: details.trim(),
      // Private backend-only metadata (never rendered on public cards)
      submitterRole: isOwner ? 'Owner' : 'Broker',
      submitterName: partnerName.trim(),
      submitterPhone: partnerPhone.trim(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    submitPendingProperty(submission);

    addEnquiry({
      propertyId: `${randId} (PENDING APPROVAL)`,
      clientName: `${partnerName.trim()} (${isOwner ? 'Direct Owner' : 'Partner Broker'})`,
      phone: partnerPhone.trim(),
      callbackTime: isOwner ? 'Owner Free Listing Submission' : 'Broker Direct Listing Submission',
      notes: `${cat.label} in ${area} — ${title.trim()}`
    });

    // Reset & close
    setPartnerName('');
    setPartnerPhone('');
    setPriceCr('');
    setAskingRent('');
    setTitle('');
    setDetails('');
    onClose();
  };

  return (
    <div className="modal-backdrop open" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="modal-dialog" style={{ maxWidth: '680px' }}>
        <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close">✕</button>

        {/* Role Switcher Tabs: Broker vs Owner */}
        <div className="ct-role-switch-bar">
          <button
            type="button"
            className={`ct-role-tab ${!isOwner ? 'active' : ''}`}
            onClick={() => setSubmitterRole('broker')}
          >
            🤝 Broker Direct Listing
          </button>
          <button
            type="button"
            className={`ct-role-tab ${isOwner ? 'active' : ''}`}
            onClick={() => setSubmitterRole('owner')}
          >
            🏡 Owner Free Listing
          </button>
        </div>

        <h2 className="admin-panel-title" style={{ marginTop: '0.65rem' }}>
          {isOwner
            ? 'Owner — List Your Property Here for Sale for Free'
            : 'Brokers — List Your Direct Properties Here, Call Tiger Will Market It'}
        </h2>
        <p className="admin-panel-subtitle">
          {isOwner
            ? 'All Bangalore agents will connect through Call Tiger. Marked as a Direct Listing after Admin approval.'
            : 'Share your direct owner inventory with Call Tiger. Marked as an Indirect Listing after Admin approval.'}
        </p>

        {/* Privacy & Admin Approval Banner (from project details-2.docx) */}
        <div className="ct-privacy-callout">
          <strong>🔒 Admin Approval &amp; Number Privacy Guaranteed:</strong>{' '}
          {isOwner
            ? `Your listing will go live only after Call Tiger Admin approves it. Your mobile number is visible ONLY to Admin in the backend — on the public website, Call Tiger's number (${CALL_TIGER_PHONE_DISPLAY}) is displayed. When any buyer or agent shows interest, Call Tiger will connect them with you.`
            : `Your listing will go live only after Call Tiger Admin approves it. Your agent mobile number is visible ONLY to Admin in the backend — on the public website, Call Tiger's number (${CALL_TIGER_PHONE_DISPLAY}) is displayed. When any buyer or agent shows interest, Call Tiger will help connect them with you.`}
        </div>

        <form onSubmit={handleSubmit}>
          <div className="admin-form-grid">
            <div className="form-field">
              <label>Your Name *</label>
              <input
                type="text"
                className="admin-input"
                placeholder={isOwner ? 'e.g. Suresh Rao' : 'e.g. Ramesh Kumar (Agency)'}
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                required
              />
            </div>

            <div className="form-field">
              <label>Your Mobile No * (Private — Admin Only)</label>
              <input
                type="tel"
                className="admin-input"
                placeholder="+91 98xxx xxxxx"
                value={partnerPhone}
                onChange={(e) => setPartnerPhone(e.target.value)}
                required
              />
            </div>

            <div className="form-field span-2">
              <label>Property Category *</label>
              <select
                className="admin-select"
                value={categoryKey}
                onChange={(e) => setCategoryKey(e.target.value)}
              >
                {CATEGORY_OPTIONS.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Locality / Area *</label>
              <select
                className="admin-select"
                value={area}
                onChange={(e) => setArea(e.target.value)}
              >
                {areas.map(a => (
                  <option key={a} value={a}>{a}</option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Sale Price (in ₹ Crores)</label>
              <input
                type="number"
                step="0.01"
                className="admin-input"
                placeholder="e.g. 12.5"
                value={priceCr}
                onChange={(e) => setPriceCr(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Asking Rent (Optional — for Rent / Yielding Assets)</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. 10 Lakhs / month"
                value={askingRent}
                onChange={(e) => setAskingRent(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label>Property Headline / Title *</label>
              <input
                type="text"
                className="admin-input"
                placeholder="e.g. 4 BHK Bungalow in Indiranagar"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-field span-2">
              <label>Description of Property *</label>
              <textarea
                rows={3}
                className="admin-textarea"
                placeholder="Plot size, built-up area, facing, road width, dimensions, workstations, rental yield, or key highlights..."
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '0.75rem' }}>
            <button type="button" className="btn-nav-wireframe" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary-submit">
              + Add to Calltiger Inventory (For Admin Approval)
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
