/**
 * CALL TIGER EXECUTIVE ADMIN PORTAL
 * Fully updated per project details-2.docx:
 * - 15 Live Portfolio Metrics
 * - Pending Broker & Owner Approvals Queue (Private Phone Numbers Visible to Admin ONLY)
 * - Safe Area Deletion (Separate Dropdown Filter + One-Time Confirmation Prompt)
 * - Universal Sub Area & Project Name inputs across ALL Form Tabs (blank/nil hidden everywhere)
 * - Editable BHK (1-6 + custom typing) & Editable Floor (GF/1-5 + custom typing)
 * - Office Space Rent/Sale + Car Park + Building Type (Standalone / Tech Park / Custom)
 * - Commercial Site Road Width + Gated Community Site/Bungalow tab
 */
import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { numberToIndianWords } from '../utils/numberToWords';
import { getCleanSubArea, getCleanProjectName, hasValidValue } from '../utils/propertyHelpers';

const FORM_TABS = [
  { id: 'bungalow_building', label: 'Residential Bungalow / House' },
  { id: 'residential_site', label: 'Residential Site' },
  { id: 'commercial_building', label: 'Commercial Building' },
  { id: 'commercial_site', label: 'Commercial Site' },
  { id: 'gated_community', label: 'Gated Community (Site / Bungalow)' },
  { id: 'office_space', label: 'Office Space (Rent / Sale)' },
  { id: 'flat', label: 'Flats / Apartment' },
  { id: 'land', label: 'Land' }
];

function AdminLoginScreen({ onLogin, onReturnHome }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = onLogin(username, password);
    if (!ok) {
      setErrorMsg('Invalid admin username or password. Please try again.');
    } else {
      setErrorMsg('');
    }
  };

  return (
    <div className="ct-admin-login-wrap">
      <div className="ct-admin-login-card">
        <div className="ct-admin-login-crest" aria-hidden="true">🔒</div>
        <span className="letter-badge">RESTRICTED ACCESS • /ADMIN</span>
        <h1 className="ct-admin-login-title">Call Tiger Admin Login</h1>
        <p className="ct-admin-login-sub">
          Sign in to manage listings, approve broker &amp; owner submissions, edit areas, and view private enquiry leads.
        </p>

        {errorMsg && (
          <div className="ct-admin-login-error" role="alert">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="ct-admin-login-form">
          <div className="form-field">
            <label htmlFor="ct-admin-username">Admin Username</label>
            <input
              id="ct-admin-username"
              type="text"
              className="admin-input"
              placeholder="Enter admin username"
              autoComplete="username"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (errorMsg) setErrorMsg('');
              }}
              required
              autoFocus
            />
          </div>

          <div className="form-field">
            <label htmlFor="ct-admin-password">Password</label>
            <div className="ct-password-input-wrap">
              <input
                id="ct-admin-password"
                type={showPassword ? 'text' : 'password'}
                className="admin-input"
                placeholder="Enter admin password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                required
              />
              <button
                type="button"
                className="ct-password-toggle"
                onClick={() => setShowPassword(prev => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <button type="submit" className="btn-primary-submit ct-admin-login-submit">
            Sign In to Admin Portal →
          </button>
        </form>

        <button
          type="button"
          className="btn-header ct-admin-login-back"
          onClick={onReturnHome}
        >
          ← Return to Client Portal
        </button>
      </div>
    </div>
  );
}

export default function AdminPortal({ onOpenEditLetter }) {
  const { isAdminAuthenticated, adminLogin, goHome } = useApp();

  if (!isAdminAuthenticated) {
    return <AdminLoginScreen onLogin={adminLogin} onReturnHome={goHome} />;
  }

  return <AdminPortalDashboard onOpenEditLetter={onOpenEditLetter} />;
}

function AdminPortalDashboard({ onOpenEditLetter }) {
  const {
    properties,
    pendingSubmissions,
    areas,
    enquiries,
    addProperty,
    updateProperty,
    deleteProperty,
    approvePendingSubmission,
    rejectPendingSubmission,
    addArea,
    removeArea,
    resetToDefaults,
    adminLogout,
    dbStatus,
    dbError,
    refreshFromDatabase,
    goHome
  } = useApp();

  const [activeTab, setActiveTab] = useState('bungalow_building');
  const [editingId, setEditingId] = useState(null);
  const [editingPendingId, setEditingPendingId] = useState(null);

  // Area Management state (Safe Delete with confirmation modal)
  const [newAreaInput, setNewAreaInput] = useState('');
  const [areaToDelete, setAreaToDelete] = useState('');
  const [confirmDeleteArea, setConfirmDeleteArea] = useState(null);

  // Table Filters
  const [searchTableQuery, setSearchTableQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Universal Form Fields (Every Tab has Area, Sub Area, Project Name)
  const [title, setTitle] = useState('');
  const [area, setArea] = useState(areas[0] || 'Indiranagar');
  const [subArea, setSubArea] = useState('');
  const [projectName, setProjectName] = useState('');
  const [priceCr, setPriceCr] = useState('');
  const [hotCommercial, setHotCommercial] = useState(false);
  const [hotResidential, setHotResidential] = useState(false);
  const [mandate, setMandate] = useState('Direct');
  const [googleLocation, setGoogleLocation] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [details, setDetails] = useState('');

  // Private submitter fields (preserved if editing a pending submission)
  const [submitterName, setSubmitterName] = useState('');
  const [submitterPhone, setSubmitterPhone] = useState('');
  const [submitterRole, setSubmitterRole] = useState('');

  // Category-Specific Fields
  const [gatedAssetKind, setGatedAssetKind] = useState('gated_community_building'); // 'gated_community_building' | 'gated_community_site'
  const [bhk, setBhk] = useState('4 BHK');
  const [plotArea, setPlotArea] = useState('');
  const [builtUpArea, setBuiltUpArea] = useState('');
  const [dimensions, setDimensions] = useState('');
  const [facing, setFacing] = useState('North');
  const [isCorner, setIsCorner] = useState(false);

  // Flat Fields
  const [flatType, setFlatType] = useState('Flats Builder Floor');
  const [superBuiltUpArea, setSuperBuiltUpArea] = useState('');
  const [floor, setFloor] = useState('2nd Floor');
  const [amenities, setAmenities] = useState('');

  // Land Fields
  const [surveyNo, setSurveyNo] = useState('');
  const [acres, setAcres] = useState('');
  const [guntas, setGuntas] = useState('');
  const [sqFeet, setSqFeet] = useState('');
  const [landType, setLandType] = useState('Agricultural Land');
  const [frontage, setFrontage] = useState('');
  const [roadWidth, setRoadWidth] = useState('');

  // Office Space Fields
  const [officeDealType, setOfficeDealType] = useState('Rent'); // 'Rent' | 'Sale'
  const [buildingType, setBuildingType] = useState('Stand alone');
  const [coveredArea, setCoveredArea] = useState('');
  const [workstations, setWorkstations] = useState('');
  const [cabins, setCabins] = useState('');
  const [carPark, setCarPark] = useState('');

  // Rental & Price Words Converter
  const [rawRentalIncome, setRawRentalIncome] = useState('');
  const [rentalIncomeWords, setRentalIncomeWords] = useState('');
  const [rawSalePrice, setRawSalePrice] = useState('');
  const [salePriceWords, setSalePriceWords] = useState('');

  // Auto calculate Sqft from Acres & Guntas
  const handleAcresChange = (newAcres, newGuntas = guntas) => {
    setAcres(newAcres);
    const a = parseFloat(newAcres) || 0;
    const g = parseFloat(newGuntas) || 0;
    const total = Math.round((a * 43560) + (g * 1089));
    setSqFeet(total > 0 ? String(total) : '');
  };

  const handleGuntasChange = (newGuntas, currentAcres = acres) => {
    setGuntas(newGuntas);
    const a = parseFloat(currentAcres) || 0;
    const g = parseFloat(newGuntas) || 0;
    const total = Math.round((a * 43560) + (g * 1089));
    setSqFeet(total > 0 ? String(total) : '');
  };

  const handleRentalIncomeChange = (val) => {
    setRawRentalIncome(val);
    const num = Number(val);
    if (!isNaN(num) && num > 0) {
      setRentalIncomeWords(numberToIndianWords(num));
    } else {
      setRentalIncomeWords('');
    }
  };

  const handleSalePriceChange = (val) => {
    setRawSalePrice(val);
    const num = Number(val);
    if (!isNaN(num) && num > 0) {
      setSalePriceWords(numberToIndianWords(num));
      const inCr = (num / 10000000).toFixed(2).replace(/\.00$/, '');
      setPriceCr(inCr);
    } else {
      setSalePriceWords('');
    }
  };

  const handleImageFile = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => setImageUrl(evt.target.result);
    reader.readAsDataURL(file);
  };

  const handleAddArea = (e) => {
    e.preventDefault();
    if (!newAreaInput.trim()) return;
    addArea(newAreaInput.trim());
    setNewAreaInput('');
  };

  const handleRequestDeleteArea = () => {
    if (!areaToDelete) return;
    setConfirmDeleteArea(areaToDelete);
  };

  const handleConfirmDeleteArea = () => {
    if (!confirmDeleteArea) return;
    removeArea(confirmDeleteArea);
    setConfirmDeleteArea(null);
    setAreaToDelete('');
  };

  const clearForm = () => {
    setTitle('');
    setSubArea('');
    setProjectName('');
    setPriceCr('');
    setHotCommercial(false);
    setHotResidential(false);
    setMandate('Direct');
    setGoogleLocation('');
    setImageUrl('');
    setDetails('');
    setSubmitterName('');
    setSubmitterPhone('');
    setSubmitterRole('');
    setPlotArea('');
    setBuiltUpArea('');
    setDimensions('');
    setIsCorner(false);
    setSuperBuiltUpArea('');
    setFloor('2nd Floor');
    setAmenities('');
    setSurveyNo('');
    setAcres('');
    setGuntas('');
    setSqFeet('');
    setFrontage('');
    setRoadWidth('');
    setBuildingType('Stand alone');
    setCoveredArea('');
    setWorkstations('');
    setCabins('');
    setCarPark('');
    setRawRentalIncome('');
    setRentalIncomeWords('');
    setRawSalePrice('');
    setSalePriceWords('');
  };

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setEditingId(null);
    setEditingPendingId(null);
    clearForm();
  };

  const resolveTabFromProp = (p) => {
    if (p.formType === 'land') return 'land';
    if (p.formType === 'office_space') return 'office_space';
    if (p.formType === 'commercial_building') return 'commercial_building';
    if (p.formType === 'flat') return 'flat';
    if (p.subCategory === 'gated_community_site' || p.subCategory === 'gated_community_building' || p.isGatedCommunity) {
      return 'gated_community';
    }
    if (p.formType === 'site') {
      return p.subCategory === 'commercial_site' || p.primaryGroup === 'Commercial' ? 'commercial_site' : 'residential_site';
    }
    return 'bungalow_building';
  };

  const populateFormFromProp = (p, isPending = false) => {
    const targetTab = resolveTabFromProp(p);
    setActiveTab(targetTab);
    if (isPending) {
      setEditingPendingId(p.id);
      setEditingId(null);
    } else {
      setEditingId(p.id);
      setEditingPendingId(null);
    }

    setTitle(p.title || '');
    setArea(p.area || areas[0]);
    setSubArea(getCleanSubArea(p));
    setProjectName(getCleanProjectName(p));
    setPriceCr(p.priceCr ? String(p.priceCr) : '');
    setHotCommercial(Boolean(p.hotCommercial));
    setHotResidential(Boolean(p.hotResidential));
    setMandate(p.mandate || 'Direct');
    setGoogleLocation(p.googleLocation || '');
    setImageUrl(p.imageUrl || '');
    setDetails(p.details || '');
    setSubmitterName(p.submitterName || '');
    setSubmitterPhone(p.submitterPhone || '');
    setSubmitterRole(p.submitterRole || '');

    setGatedAssetKind(p.formType === 'site' || p.subCategory === 'gated_community_site' ? 'gated_community_site' : 'gated_community_building');
    setBhk(p.bhk || '4 BHK');
    setPlotArea(String(p.plotArea || p.plotSize || ''));
    setBuiltUpArea(String(p.builtUpArea || ''));
    setDimensions(p.dimensions || '');
    setFacing(p.facing || 'North');
    setIsCorner(Boolean(p.isCorner));

    setFlatType(p.flatType || 'Flats Builder Floor');
    setSuperBuiltUpArea(String(p.superBuiltUpArea || p.builtUpArea || p.coveredArea || ''));
    setFloor(p.floor || p.builderFloor || '');
    setAmenities(p.amenities || '');

    setSurveyNo(p.surveyNo || '');
    setAcres(String(p.acres || ''));
    setGuntas(String(p.guntas || ''));
    setSqFeet(String(p.sqFeet || ''));
    setLandType(p.landType || 'Agricultural Land');
    setFrontage(p.frontage || '');
    setRoadWidth(p.roadWidth || '');

    setOfficeDealType(p.officeDealType || (p.id?.toLowerCase().includes('rent') ? 'Rent' : 'Sale'));
    setBuildingType(p.buildingType || p.buildingName || 'Stand alone');
    setCoveredArea(String(p.coveredArea || ''));
    setWorkstations(String(p.workstations || ''));
    setCabins(String(p.cabins || ''));
    setCarPark(String(p.carPark || ''));

    setRawRentalIncome(p.monthlyRent || p.rentalIncome || '');
    setRentalIncomeWords(p.rentalIncomeWords || '');

    const anchor = document.getElementById('admin-form-anchor');
    if (anchor) anchor.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitProperty = (e) => {
    e.preventDefault();

    // Determine canonical formType, subCategory, primaryGroup, prefix
    let formType = 'bungalow_building';
    let subCategory = 'beautiful_bungalow';
    let primaryGroup = 'Residential';
    let prefix = 'CT-RESI';

    if (activeTab === 'bungalow_building') {
      formType = 'bungalow_building';
      subCategory = 'beautiful_bungalow';
      primaryGroup = 'Residential';
      prefix = 'CT-RESI';
    } else if (activeTab === 'residential_site') {
      formType = 'site';
      subCategory = 'residential_site';
      primaryGroup = 'Residential';
      prefix = 'CT-RSITE';
    } else if (activeTab === 'commercial_building') {
      formType = 'commercial_building';
      subCategory = 'commercial_building';
      primaryGroup = 'Commercial';
      prefix = 'CT-COM';
    } else if (activeTab === 'commercial_site') {
      formType = 'site';
      subCategory = 'commercial_site';
      primaryGroup = 'Commercial';
      prefix = 'CT-CSITE';
    } else if (activeTab === 'gated_community') {
      formType = gatedAssetKind === 'gated_community_site' ? 'site' : 'bungalow_building';
      subCategory = gatedAssetKind;
      primaryGroup = 'Residential';
      prefix = 'CT-GATED';
    } else if (activeTab === 'office_space') {
      formType = 'office_space';
      subCategory = 'office_space';
      primaryGroup = 'Commercial';
      prefix = officeDealType === 'Rent' ? 'CT-OFF-RENT' : 'CT-OFF-SALE';
    } else if (activeTab === 'flat') {
      formType = 'flat';
      subCategory = 'luxury_flat';
      primaryGroup = 'Residential';
      prefix = 'CT-FLAT';
    } else if (activeTab === 'land') {
      formType = 'land';
      subCategory = 'land_parcel';
      primaryGroup = 'Residential';
      prefix = 'CT-LAND';
    }

    const propId = editingId || editingPendingId || `${prefix}-${Math.floor(100 + Math.random() * 899)}`;
    const cleanSub = hasValidValue(subArea) ? subArea.trim() : '';
    const cleanProj = hasValidValue(projectName) ? projectName.trim() : '';

    const propData = {
      id: propId,
      formType,
      primaryGroup,
      subCategory,
      title: title.trim() || `${FORM_TABS.find(t => t.id === activeTab)?.label || 'Property'} — ${area}`,
      area,
      subArea: cleanSub,
      projectName: cleanProj,
      priceCr: parseFloat(priceCr) || 0,
      hotCommercial,
      hotResidential,
      mandate,
      googleLocation: googleLocation.trim(),
      imageUrl,
      details: details.trim(),
      createdAt: new Date().toISOString()
    };

    // Preserve private submitter details in backend only
    if (submitterPhone) {
      propData.submitterName = submitterName;
      propData.submitterPhone = submitterPhone;
      propData.submitterRole = submitterRole;
    }

    if (activeTab === 'bungalow_building' || (activeTab === 'gated_community' && gatedAssetKind === 'gated_community_building')) {
      propData.bhk = bhk.trim();
      propData.plotArea = parseFloat(plotArea) || 0;
      propData.builtUpArea = parseFloat(builtUpArea) || 0;
      propData.dimensions = dimensions.trim();
      propData.facing = facing;
      propData.isCorner = isCorner;
      if (activeTab === 'gated_community') {
        propData.isGatedCommunity = true;
        propData.gatedCommunityName = cleanProj;
      }
    } else if (activeTab === 'residential_site' || activeTab === 'commercial_site' || (activeTab === 'gated_community' && gatedAssetKind === 'gated_community_site')) {
      propData.plotSize = parseFloat(plotArea) || 0;
      propData.plotArea = parseFloat(plotArea) || 0;
      propData.dimensions = dimensions.trim();
      propData.facing = facing;
      propData.isCorner = isCorner;
      if (activeTab === 'commercial_site') {
        propData.roadWidth = roadWidth.trim();
      }
      if (activeTab === 'gated_community') {
        propData.isGatedCommunity = true;
        propData.gatedCommunityName = cleanProj;
      }
    } else if (activeTab === 'commercial_building') {
      propData.plotArea = parseFloat(plotArea) || 0;
      propData.builtUpArea = parseFloat(builtUpArea) || 0;
      const rentFormatted = rawRentalIncome
        ? (/^\d+$/.test(String(rawRentalIncome).trim())
            ? `₹ ${Number(rawRentalIncome).toLocaleString('en-IN')} / month`
            : String(rawRentalIncome).trim())
        : '';
      propData.rentalIncome = rentFormatted;
      propData.monthlyRent = rentFormatted;
      propData.rentalIncomeWords = rentalIncomeWords;
      propData.roadWidth = roadWidth.trim();
      propData.carPark = parseInt(carPark, 10) || 0;
      propData.facing = facing;
      propData.isCorner = isCorner;
    } else if (activeTab === 'office_space') {
      propData.officeDealType = officeDealType;
      propData.buildingType = buildingType.trim();
      propData.buildingName = cleanProj || buildingType.trim();
      propData.workstations = parseInt(workstations, 10) || 0;
      propData.cabins = parseInt(cabins, 10) || 0;
      propData.coveredArea = parseFloat(coveredArea) || 0;
      propData.carPark = parseInt(carPark, 10) || 0;
      propData.monthlyRent = rawRentalIncome.trim();
      propData.rentalIncome = rawRentalIncome.trim();
    } else if (activeTab === 'flat') {
      propData.bhk = bhk.trim();
      propData.flatType = flatType;
      propData.superBuiltUpArea = parseFloat(superBuiltUpArea) || 0;
      propData.coveredArea = parseFloat(superBuiltUpArea) || 0;
      propData.builtUpArea = parseFloat(superBuiltUpArea) || 0;
      propData.floor = floor.trim();
      propData.builderFloor = floor.trim();
      propData.facing = facing;
      propData.amenities = amenities.trim();
      propData.isGatedCommunity = flatType === 'Flats in Gated Community';
      propData.gatedCommunityName = cleanProj;
    } else if (activeTab === 'land') {
      propData.surveyNo = surveyNo.trim();
      propData.acres = parseFloat(acres) || 0;
      propData.guntas = parseFloat(guntas) || 0;
      propData.sqFeet = parseFloat(sqFeet) || 0;
      propData.landType = landType;
      propData.frontage = frontage.trim();
      propData.roadWidth = roadWidth.trim();
    }

    if (editingPendingId) {
      approvePendingSubmission(editingPendingId, propData);
      setEditingPendingId(null);
    } else if (editingId) {
      updateProperty(propData);
      setEditingId(null);
    } else {
      addProperty(propData);
    }
    clearForm();
  };

  // =========================================================================
  // 15 LIVE METRICS FROM project details-2.docx
  // =========================================================================
  const commCount = properties.filter(p => p.primaryGroup === 'Commercial').length;
  const resCount = properties.filter(p => p.primaryGroup === 'Residential').length;
  const hotCount = properties.filter(p => p.hotCommercial || p.hotResidential).length;
  const directCount = properties.filter(p => (p.mandate || 'Direct') === 'Direct').length;
  const indirectCount = properties.length - directCount;

  const metricCards = [
    { label: 'Total Active Mandates', value: properties.length, accent: 'var(--text-primary)' },
    { label: 'Commercial / Residential', value: `${commCount} / ${resCount}`, accent: '#2563EB' },
    { label: 'Hot Deals (Total)', value: hotCount, accent: 'var(--accent-hot)' },
    { label: 'Direct / Indirect', value: `${directCount} : ${indirectCount}`, accent: 'var(--accent-direct)' },
    { label: 'Gated Community', value: properties.filter(p => p.subCategory === 'gated_community_site' || p.subCategory === 'gated_community_building' || p.isGatedCommunity).length },
    { label: 'Office Space', value: properties.filter(p => p.formType === 'office_space').length },
    { label: 'Land', value: properties.filter(p => p.formType === 'land').length },
    { label: 'Beautiful Bungalow', value: properties.filter(p => p.subCategory === 'beautiful_bungalow' || p.formType === 'bungalow_building').length },
    { label: 'Site Above 4000 sft', value: properties.filter(p => p.formType === 'site' && Number(p.plotSize || p.plotArea) >= 4000).length },
    { label: 'Site Below 4000 sft', value: properties.filter(p => p.formType === 'site' && Number(p.plotSize || p.plotArea) > 0 && Number(p.plotSize || p.plotArea) < 4000).length },
    { label: 'Hot Commercial', value: properties.filter(p => Boolean(p.hotCommercial)).length, accent: 'var(--accent-hot)' },
    { label: 'Hot Residential', value: properties.filter(p => Boolean(p.hotResidential)).length, accent: 'var(--accent-hot)' },
    { label: 'Com 51 – 1000 Cr', value: properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) >= 51 && Number(p.priceCr) <= 1000).length, accent: 'var(--accent-gold)' },
    { label: 'Com 16 – 50 Cr', value: properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) >= 16 && Number(p.priceCr) <= 50).length, accent: 'var(--accent-gold)' },
    { label: 'Com 5 – 15 Cr', value: properties.filter(p => p.primaryGroup === 'Commercial' && Number(p.priceCr) >= 5 && Number(p.priceCr) <= 15).length, accent: 'var(--accent-gold)' }
  ];

  // Table Filter
  const filteredTable = properties.filter(p => {
    const q = searchTableQuery.trim().toLowerCase();
    const matchesQ =
      !q ||
      (p.id || '').toLowerCase().includes(q) ||
      (p.title || '').toLowerCase().includes(q) ||
      (p.area || '').toLowerCase().includes(q) ||
      getCleanSubArea(p).toLowerCase().includes(q) ||
      getCleanProjectName(p).toLowerCase().includes(q);
    const matchesCat = categoryFilter === 'ALL' || p.formType === categoryFilter;
    return matchesQ && matchesCat;
  });

  return (
    <div>
      {/* Header */}
      <div className="admin-portal-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <span className="letter-badge">ADMINISTRATION &amp; MANDATE APPROVAL ENGINE</span>
            <button
              type="button"
              onClick={refreshFromDatabase}
              title={dbError ? `PostgreSQL Status: ${dbError}` : 'Click to refresh from PostgreSQL'}
              style={{
                padding: '0.24rem 0.65rem',
                borderRadius: '999px',
                fontSize: '0.7rem',
                fontFamily: 'var(--font-mono)',
                fontWeight: 700,
                cursor: 'pointer',
                border: dbStatus === 'connected' ? '1px solid rgba(21,128,61,0.35)' : '1px solid rgba(180,83,9,0.35)',
                background: dbStatus === 'connected' ? 'rgba(220,252,231,0.7)' : 'rgba(254,243,199,0.8)',
                color: dbStatus === 'connected' ? '#15803D' : '#92400E'
              }}
            >
              {dbStatus === 'connected'
                ? '● PostgreSQL Connected (callt67)'
                : dbStatus === 'connecting'
                  ? '◌ Connecting PostgreSQL...'
                  : '⚠ DB Port 5432 Blocked — Local Cache Active (Retry)'}
            </button>
          </div>
          <h1 className="listing-active-title" style={{ marginTop: '0.35rem' }}>
            Call Tiger Executive Admin Portal
          </h1>
        </div>
        <div className="header-actions">
          <button type="button" className="btn-header" onClick={onOpenEditLetter}>
            ✎ Edit Founder&apos;s Letter
          </button>
          <button type="button" className="btn-header" onClick={resetToDefaults}>
            ↺ Reset Demo Inventory
          </button>
          <button type="button" className="btn-header btn-concierge" onClick={goHome}>
            ← Return to Client Portal
          </button>
          <button
            type="button"
            className="btn-header"
            onClick={adminLogout}
            title="Sign out of Admin Portal"
          >
            🔒 Sign Out
          </button>
        </div>
      </div>

      {/* 1. 15 Live Metrics Grid (project details-2.docx) */}
      <section className="ct-admin-15-grid" aria-label="Portfolio Statistics">
        {metricCards.map((m, idx) => (
          <div key={idx} className="ct-admin-metric-tile">
            <span className="ct-metric-label">{m.label}</span>
            <span className="ct-metric-val" style={m.accent ? { color: m.accent } : undefined}>
              {m.value}
            </span>
          </div>
        ))}
      </section>

      {/* 2. Pending Broker & Owner Approvals Queue (Admin-Only Private Numbers!) */}
      <section className="admin-panel-card ct-pending-panel" style={{ marginTop: '1.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
          <div>
            <span className="letter-badge" style={{ background: 'rgba(201, 42, 42, 0.1)', color: 'var(--accent-hot)', borderColor: 'var(--accent-hot-border)' }}>
              🔒 ADMIN APPROVAL QUEUE ({pendingSubmissions.length} PENDING)
            </span>
            <h2 className="admin-panel-title" style={{ marginTop: '0.35rem' }}>
              Broker &amp; Owner Submitted Listings (Pending Your Approval)
            </h2>
            <p className="admin-panel-subtitle" style={{ marginBottom: 0 }}>
              Submitted mobile numbers below are visible <strong>ONLY to you in Admin Portal</strong>. Once approved, Call Tiger&apos;s number (+91 97404 02975) is displayed on the public website.
            </p>
          </div>
        </div>

        {pendingSubmissions.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Role / Listing</th>
                  <th>Private Contact (Admin Only)</th>
                  <th>Property &amp; Area</th>
                  <th>Price / Rent</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingSubmissions.map(sub => (
                  <tr key={sub.id}>
                    <td>
                      <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.78rem' }}>{sub.id}</div>
                      <span className={`mandate-badge ${sub.mandate === 'Indirect' ? 'indirect' : 'direct'}`}>
                        {sub.submitterRole || sub.mandate} ({sub.mandate})
                      </span>
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>{sub.submitterName || '—'}</div>
                      <a
                        href={`tel:${sub.submitterPhone}`}
                        style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-hot)', textDecoration: 'none' }}
                      >
                        🔒 {sub.submitterPhone || '—'}
                      </a>
                    </td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{sub.title}</div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                        📍 {sub.area} • {sub.subCategory}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        {sub.details}
                      </div>
                    </td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-gold)' }}>
                      {sub.priceCr ? `₹ ${sub.priceCr} Cr` : '—'}
                      {sub.monthlyRent && <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>Rent: {sub.monthlyRent}</div>}
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        className="table-action-btn approve"
                        onClick={() => approvePendingSubmission(sub.id)}
                      >
                        ✓ Approve Live
                      </button>
                      <button
                        type="button"
                        className="table-action-btn"
                        onClick={() => populateFormFromProp(sub, true)}
                      >
                        Edit &amp; Approve
                      </button>
                      <button
                        type="button"
                        className="table-action-btn delete"
                        onClick={() => rejectPendingSubmission(sub.id)}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ padding: '1.15rem', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-sm)', fontSize: '0.86rem', color: 'var(--text-muted)', textAlign: 'center' }}>
            No pending broker or owner submissions awaiting approval right now.
          </div>
        )}
      </section>

      {/* Main Grid: Safe Area Database + Property Ingestion Engine */}
      <div className="admin-main-grid" id="admin-form-anchor" style={{ marginTop: '1.75rem' }}>
        {/* 3. Area Database (Simple Add + Safe Separate Dropdown Delete with Confirmation Prompt) */}
        <aside className="admin-panel-card">
          <h2 className="admin-panel-title">Area Database ({areas.length})</h2>
          <p className="admin-panel-subtitle">
            Add new areas anytime to instantly generate live filter buttons on the website.
          </p>

          <form onSubmit={handleAddArea} className="area-add-form">
            <input
              type="text"
              className="admin-input"
              placeholder="Type new area name..."
              value={newAreaInput}
              onChange={(e) => setNewAreaInput(e.target.value)}
              required
            />
            <button type="submit" className="btn-primary-submit" style={{ padding: '0.6rem 1rem', whiteSpace: 'nowrap' }}>
              + Add
            </button>
          </form>

          {/* Read-only scrollable area directory (No accidental X buttons!) */}
          <div className="area-list-scroll">
            {areas.map(a => {
              const count = properties.filter(p => p.area === a).length;
              return (
                <div key={a} className="area-list-item">
                  <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    📍 {a} {count > 0 && <strong style={{ color: 'var(--accent-gold)' }}>({count})</strong>}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Separate Safe Delete Area Filter + Prompt (from project details-2.docx) */}
          <div className="ct-safe-delete-box">
            <label className="filter-label" style={{ color: 'var(--accent-hot)' }}>
              🗑 Delete an Area (Protected)
            </label>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
              Select an area from the filter below and press Delete. You will be asked to confirm once before deletion.
            </p>
            <select
              className="admin-select"
              value={areaToDelete}
              onChange={(e) => setAreaToDelete(e.target.value)}
              style={{ marginBottom: '0.6rem' }}
            >
              <option value="">-- Select Area to Delete --</option>
              {areas.map(a => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn-safe-delete-area"
              disabled={!areaToDelete}
              onClick={handleRequestDeleteArea}
            >
              🗑 Delete Selected Area
            </button>
          </div>
        </aside>

        {/* 4. Property Ingestion Form (ALL Tabs have Sub Area & Project Name) */}
        <section className="admin-panel-card">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
            <h2 className="admin-panel-title">
              {editingPendingId
                ? `Review & Approve Submission: ${editingPendingId}`
                : editingId
                  ? `Edit Mandate: ${editingId}`
                  : 'Add Property Mandate'}
            </h2>
            {(editingId || editingPendingId) && (
              <button
                type="button"
                className="btn-nav-wireframe"
                onClick={() => {
                  setEditingId(null);
                  setEditingPendingId(null);
                  clearForm();
                }}
              >
                Cancel Edit
              </button>
            )}
          </div>
          <p className="admin-panel-subtitle">
            Every tab includes <strong>Sub Area</strong> and <strong>Project Name</strong> (leave blank if none — blank fields are never displayed on cards).
          </p>

          {/* 8 Dedicated Form Tabs */}
          <div className="form-type-tabs ct-8-tabs">
            {FORM_TABS.map(tab => (
              <button
                key={tab.id}
                type="button"
                className={`form-type-tab ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => handleSelectTab(tab.id)}
              >
                <div>{tab.label}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmitProperty}>
            <div className="admin-form-grid">
              {/* Universal Row: Headline */}
              <div className="form-field span-2">
                <label>Property Headline / Title *</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="e.g. 4 BHK Independent Bungalow in Defence Colony"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              {/* Universal Row: Area + Sub Area + Project Name (ALL TABS!) */}
              <div className="form-field">
                <label>Area *</label>
                <select className="admin-select" value={area} onChange={(e) => setArea(e.target.value)} required>
                  {areas.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label>Sub Area (Optional — hidden if left blank)</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="e.g. Defence Colony, CMH Road, 12th Main..."
                  value={subArea}
                  onChange={(e) => setSubArea(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>Project Name (Optional — hidden if left blank)</label>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="e.g. Epsilon, Prestige Aura, Embassy Tech Park..."
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label>
                  {activeTab === 'office_space' && officeDealType === 'Rent'
                    ? 'Price Reference (₹ Cr, optional for Rent)'
                    : 'Sale Price (in ₹ Crores) *'}
                </label>
                <input
                  type="number"
                  step="0.01"
                  className="admin-input"
                  placeholder="e.g. 12.5"
                  value={priceCr}
                  onChange={(e) => setPriceCr(e.target.value)}
                  required={!(activeTab === 'office_space' && officeDealType === 'Rent')}
                />
              </div>

              {/* TAB 1: Residential Bungalow / House (Editable BHK 1-6 + Type!) */}
              {activeTab === 'bungalow_building' && (
                <>
                  <div className="form-field">
                    <label>BHK (Pick 1–6 or Type Custom)</label>
                    <input
                      type="text"
                      list="ct-bhk-options"
                      className="admin-input"
                      placeholder="Select 1-6 BHK or type custom..."
                      value={bhk}
                      onChange={(e) => setBhk(e.target.value)}
                    />
                    <datalist id="ct-bhk-options">
                      <option value="1 BHK" />
                      <option value="2 BHK" />
                      <option value="3 BHK" />
                      <option value="4 BHK" />
                      <option value="5 BHK" />
                      <option value="6 BHK" />
                    </datalist>
                    <div className="ct-quick-num-pills">
                      {['1', '2', '3', '4', '5', '6'].map(n => (
                        <button
                          key={n}
                          type="button"
                          className={`ct-num-pill ${bhk === `${n} BHK` ? 'active' : ''}`}
                          onClick={() => setBhk(`${n} BHK`)}
                        >
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Facing</label>
                    <select className="admin-select" value={facing} onChange={(e) => setFacing(e.target.value)}>
                      {['North', 'East', 'South', 'West', 'North-East', 'North-West', 'South-East', 'South-West'].map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label>Plot Size (sq.ft) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 2400" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Built-up Area (sq.ft) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 5000" value={builtUpArea} onChange={(e) => setBuiltUpArea(e.target.value)} required />
                  </div>
                </>
              )}

              {/* TAB 2: Residential Site */}
              {activeTab === 'residential_site' && (
                <>
                  <div className="form-field">
                    <label>Plot Size (sq.ft) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 2400 or 4000" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Dimension *</label>
                    <input type="text" className="admin-input" placeholder="e.g. 40*60 or 50*80" value={dimensions} onChange={(e) => setDimensions(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Facing</label>
                    <select className="admin-select" value={facing} onChange={(e) => setFacing(e.target.value)}>
                      {['North', 'East', 'South', 'West', 'North-East', 'North-West', 'South-East', 'South-West'].map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* TAB 3: Commercial Building */}
              {activeTab === 'commercial_building' && (
                <>
                  <div className="form-field">
                    <label>Plot Size (sq.ft) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 4000" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Built-up Area (sq.ft) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 15000" value={builtUpArea} onChange={(e) => setBuiltUpArea(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Monthly Rent (e.g. 15 Lakhs or 1500000)</label>
                    <input type="text" className="admin-input" placeholder="e.g. 15 Lakhs" value={rawRentalIncome} onChange={(e) => handleRentalIncomeChange(e.target.value)} />
                    {rentalIncomeWords && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', marginTop: '3px', display: 'block', fontWeight: 600 }}>
                        {rentalIncomeWords}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label>Road Width / Car Park</label>
                    <input type="text" className="admin-input" placeholder="e.g. 100 ft Road" value={roadWidth} onChange={(e) => setRoadWidth(e.target.value)} />
                  </div>

                  <div className="form-field span-2">
                    <label>Sale Price in Raw Rupees (Optional Auto-Converter to Cr &amp; Words)</label>
                    <input type="number" className="admin-input" placeholder="e.g. 200000000 -> auto fills 20 Cr" value={rawSalePrice} onChange={(e) => handleSalePriceChange(e.target.value)} />
                    {salePriceWords && (
                      <span style={{ fontSize: '0.75rem', color: 'var(--accent-gold)', marginTop: '3px', display: 'block', fontWeight: 600 }}>
                        In Words: {salePriceWords} (₹ {priceCr} Cr)
                      </span>
                    )}
                  </div>
                </>
              )}

              {/* TAB 4: Commercial Site */}
              {activeTab === 'commercial_site' && (
                <>
                  <div className="form-field">
                    <label>Plot Size (sq.ft) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 4000" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Dimension *</label>
                    <input type="text" className="admin-input" placeholder="e.g. 50*80" value={dimensions} onChange={(e) => setDimensions(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Facing</label>
                    <select className="admin-select" value={facing} onChange={(e) => setFacing(e.target.value)}>
                      {['North', 'East', 'South', 'West', 'North-East', 'North-West', 'South-East', 'South-West'].map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>

                  <div className="form-field">
                    <label>Road Width *</label>
                    <input type="text" className="admin-input" placeholder="e.g. 100 feet" value={roadWidth} onChange={(e) => setRoadWidth(e.target.value)} required />
                  </div>
                </>
              )}

              {/* TAB 5: Gated Community (Site / Bungalow) */}
              {activeTab === 'gated_community' && (
                <>
                  <div className="form-field span-2">
                    <label>Gated Community Asset Type</label>
                    <div className="chip-bar">
                      <button
                        type="button"
                        className={`filter-chip ${gatedAssetKind === 'gated_community_building' ? 'active' : ''}`}
                        onClick={() => setGatedAssetKind('gated_community_building')}
                      >
                        Gated Community Building / Bungalow
                      </button>
                      <button
                        type="button"
                        className={`filter-chip ${gatedAssetKind === 'gated_community_site' ? 'active' : ''}`}
                        onClick={() => setGatedAssetKind('gated_community_site')}
                      >
                        Gated Community Site
                      </button>
                    </div>
                  </div>

                  {gatedAssetKind === 'gated_community_building' ? (
                    <>
                      <div className="form-field">
                        <label>BHK (Pick 1–6 or Type Custom)</label>
                        <input
                          type="text"
                          list="ct-bhk-options"
                          className="admin-input"
                          value={bhk}
                          onChange={(e) => setBhk(e.target.value)}
                        />
                        <div className="ct-quick-num-pills">
                          {['1', '2', '3', '4', '5', '6'].map(n => (
                            <button key={n} type="button" className={`ct-num-pill ${bhk === `${n} BHK` ? 'active' : ''}`} onClick={() => setBhk(`${n} BHK`)}>
                              {n}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="form-field">
                        <label>Facing</label>
                        <select className="admin-select" value={facing} onChange={(e) => setFacing(e.target.value)}>
                          {['North', 'East', 'South', 'West', 'North-East', 'North-West', 'South-East', 'South-West'].map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                      <div className="form-field">
                        <label>Plot Size (sq.ft) *</label>
                        <input type="number" className="admin-input" placeholder="e.g. 5000" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} required />
                      </div>
                      <div className="form-field">
                        <label>Built-up Area (sq.ft) *</label>
                        <input type="number" className="admin-input" placeholder="e.g. 7000" value={builtUpArea} onChange={(e) => setBuiltUpArea(e.target.value)} required />
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="form-field">
                        <label>Plot Size (sq.ft) *</label>
                        <input type="number" className="admin-input" placeholder="e.g. 4000" value={plotArea} onChange={(e) => setPlotArea(e.target.value)} required />
                      </div>
                      <div className="form-field">
                        <label>Dimension *</label>
                        <input type="text" className="admin-input" placeholder="e.g. 60*40 or 50*80" value={dimensions} onChange={(e) => setDimensions(e.target.value)} required />
                      </div>
                      <div className="form-field">
                        <label>Facing</label>
                        <select className="admin-select" value={facing} onChange={(e) => setFacing(e.target.value)}>
                          {['North', 'East', 'South', 'West', 'North-East', 'North-West', 'South-East', 'South-West'].map(f => (
                            <option key={f} value={f}>{f}</option>
                          ))}
                        </select>
                      </div>
                    </>
                  )}
                </>
              )}

              {/* TAB 6: Office Space (Rent / Sale) */}
              {activeTab === 'office_space' && (
                <>
                  <div className="form-field span-2">
                    <label>Office Transaction Type</label>
                    <div className="chip-bar">
                      <button type="button" className={`filter-chip ${officeDealType === 'Rent' ? 'active' : ''}`} onClick={() => setOfficeDealType('Rent')}>
                        Office Space Rent
                      </button>
                      <button type="button" className={`filter-chip ${officeDealType === 'Sale' ? 'active' : ''}`} onClick={() => setOfficeDealType('Sale')}>
                        Office Space Sale
                      </button>
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Workstations (Seats) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 400" value={workstations} onChange={(e) => setWorkstations(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Covered Area (sq.ft) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 20000" value={coveredArea} onChange={(e) => setCoveredArea(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Car Park Count</label>
                    <input type="number" className="admin-input" placeholder="e.g. 40" value={carPark} onChange={(e) => setCarPark(e.target.value)} />
                  </div>

                  <div className="form-field">
                    <label>Monthly Rent (e.g. 10 Lakhs) *</label>
                    <input type="text" className="admin-input" placeholder="e.g. 10 Lakhs" value={rawRentalIncome} onChange={(e) => setRawRentalIncome(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Building Type (Stand alone / Tech park / Custom)</label>
                    <input
                      type="text"
                      list="ct-office-bldg-types"
                      className="admin-input"
                      placeholder="Stand alone, Tech Park, or type custom..."
                      value={buildingType}
                      onChange={(e) => setBuildingType(e.target.value)}
                    />
                    <datalist id="ct-office-bldg-types">
                      <option value="Stand alone" />
                      <option value="Tech Park" />
                      <option value="SEZ Campus" />
                      <option value="Commercial Tower" />
                    </datalist>
                  </div>

                  <div className="form-field">
                    <label>Cabins (Optional)</label>
                    <input type="number" className="admin-input" placeholder="e.g. 5" value={cabins} onChange={(e) => setCabins(e.target.value)} />
                  </div>
                </>
              )}

              {/* TAB 7: Flats / Apartment (3 Sub-types + Editable BHK & Editable Floor) */}
              {activeTab === 'flat' && (
                <>
                  <div className="form-field span-2">
                    <label>Flat Category</label>
                    <div className="chip-bar">
                      {['Flats Builder Floor', 'Flats with Amenities', 'Flats in Gated Community'].map(ft => (
                        <button key={ft} type="button" className={`filter-chip ${flatType === ft ? 'active' : ''}`} onClick={() => setFlatType(ft)}>
                          {ft}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label>BHK (Pick 1–6 or Type Custom)</label>
                    <input type="text" list="ct-bhk-options" className="admin-input" value={bhk} onChange={(e) => setBhk(e.target.value)} />
                    <div className="ct-quick-num-pills">
                      {['1', '2', '3', '4', '5', '6'].map(n => (
                        <button key={n} type="button" className={`ct-num-pill ${bhk === `${n} BHK` ? 'active' : ''}`} onClick={() => setBhk(`${n} BHK`)}>
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Super Built-up Area (sq.ft) *</label>
                    <input type="number" className="admin-input" placeholder="e.g. 2300" value={superBuiltUpArea} onChange={(e) => setSuperBuiltUpArea(e.target.value)} required />
                  </div>

                  <div className="form-field">
                    <label>Floor (GF / 1 / 2 / 3 / 4 / 5 or Type Custom)</label>
                    <input
                      type="text"
                      list="ct-floor-options"
                      className="admin-input"
                      placeholder="Select GF/1-5 or type e.g. 30th Floor"
                      value={floor}
                      onChange={(e) => setFloor(e.target.value)}
                    />
                    <datalist id="ct-floor-options">
                      <option value="GF" />
                      <option value="1st Floor" />
                      <option value="2nd Floor" />
                      <option value="3rd Floor" />
                      <option value="4th Floor" />
                      <option value="5th Floor" />
                    </datalist>
                    <div className="ct-quick-num-pills">
                      {['GF', '1', '2', '3', '4', '5'].map(fl => (
                        <button
                          key={fl}
                          type="button"
                          className={`ct-num-pill ${floor === (fl === 'GF' ? 'GF' : `${fl}${fl === '1' ? 'st' : fl === '2' ? 'nd' : fl === '3' ? 'rd' : 'th'} Floor`) ? 'active' : ''}`}
                          onClick={() => setFloor(fl === 'GF' ? 'GF' : `${fl}${fl === '1' ? 'st' : fl === '2' ? 'nd' : fl === '3' ? 'rd' : 'th'} Floor`)}
                        >
                          {fl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label>Facing</label>
                    <select className="admin-select" value={facing} onChange={(e) => setFacing(e.target.value)}>
                      {['North', 'East', 'South', 'West', 'North-East', 'North-West', 'South-East', 'South-West'].map(f => (
                        <option key={f} value={f}>{f}</option>
                      ))}
                    </select>
                  </div>
                </>
              )}

              {/* TAB 8: Land */}
              {activeTab === 'land' && (
                <>
                  <div className="form-field">
                    <label>Land Classification / Status *</label>
                    <select className="admin-select" value={landType} onChange={(e) => setLandType(e.target.value)}>
                      <option value="Agricultural Land">Agriculture</option>
                      <option value="Converted Land">Converted</option>
                      <option value="Industrial Land">Industrial</option>
                      <option value="Within City Land">Within City</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label>Survey No.</label>
                    <input type="text" className="admin-input" placeholder="e.g. 23/1" value={surveyNo} onChange={(e) => setSurveyNo(e.target.value)} />
                  </div>

                  <div className="form-field">
                    <label>Acres</label>
                    <input type="number" step="0.01" className="admin-input" placeholder="e.g. 2.2" value={acres} onChange={(e) => handleAcresChange(e.target.value)} />
                  </div>

                  <div className="form-field">
                    <label>Guntas (1 Acre = 40 Guntas)</label>
                    <input type="number" className="admin-input" placeholder="e.g. 5" value={guntas} onChange={(e) => handleGuntasChange(e.target.value)} />
                  </div>

                  <div className="form-field">
                    <label>Total Sq.Feet (Auto-calculated or Manual)</label>
                    <input type="number" className="admin-input" placeholder="e.g. 30000" value={sqFeet} onChange={(e) => setSqFeet(e.target.value)} />
                  </div>

                  <div className="form-field">
                    <label>Road Width</label>
                    <input type="text" className="admin-input" placeholder="e.g. 100 ft Road" value={roadWidth} onChange={(e) => setRoadWidth(e.target.value)} />
                  </div>

                  <div className="form-field span-2">
                    <label>Frontage</label>
                    <input type="text" className="admin-input" placeholder="e.g. 70 Feet" value={frontage} onChange={(e) => setFrontage(e.target.value)} />
                  </div>
                </>
              )}

              {/* Universal: Location Map Pin + Image Upload + Description */}
              <div className="form-field span-2">
                <label>Google Location Map Pin / URL</label>
                <input
                  type="url"
                  className="admin-input"
                  placeholder="https://maps.google.com/?q=..."
                  value={googleLocation}
                  onChange={(e) => setGoogleLocation(e.target.value)}
                />
              </div>

              <div className="form-field span-2">
                <label>Photo Upload (Optional)</label>
                <div className="image-upload-dropzone">
                  <input type="file" accept="image/*" onChange={handleImageFile} />
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Upload photo or leave empty for clean text card
                  </span>
                </div>
              </div>

              <div className="form-field span-2">
                <label>Description / Property Details *</label>
                <textarea
                  rows={3}
                  className="admin-textarea"
                  placeholder="Enter key details, highlights, approach road, or lease summary..."
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Hot Status & Direct / Indirect Source */}
            <div className="universal-boxes-row">
              <div className="checkbox-group-box">
                <span className="filter-label">Hot Deal Status</span>
                <label className="checkbox-label">
                  <input type="checkbox" checked={hotCommercial} onChange={(e) => setHotCommercial(e.target.checked)} />
                  <span>[✓] Hot Commercial</span>
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={hotResidential} onChange={(e) => setHotResidential(e.target.checked)} />
                  <span>[✓] Hot Residential</span>
                </label>
              </div>

              <div className="checkbox-group-box">
                <span className="filter-label">Mandate Source</span>
                <label className="checkbox-label">
                  <input type="radio" name="mandateSource" value="Direct" checked={mandate === 'Direct'} onChange={() => setMandate('Direct')} />
                  <span>[✓] Direct Listing (Owner)</span>
                </label>
                <label className="checkbox-label">
                  <input type="radio" name="mandateSource" value="Indirect" checked={mandate === 'Indirect'} onChange={() => setMandate('Indirect')} />
                  <span>[✓] Indirect Listing (Broker / Partner)</span>
                </label>
              </div>
            </div>

            <button type="submit" className="btn-primary-submit">
              {editingPendingId
                ? '✓ Approve & Publish Live'
                : editingId
                  ? '✓ Update Live Property Mandate'
                  : '+ Publish Property Mandate Live'}
            </button>
          </form>
        </section>
      </div>

      {/* 5. Active Inventory Table (includes Sub Area, Project Name, and Private Submitter Contact) */}
      <section className="admin-panel-card" style={{ marginTop: '2rem' }}>
        <div className="filter-row" style={{ marginBottom: '1rem' }}>
          <div>
            <h2 className="admin-panel-title">Active Inventory ({filteredTable.length})</h2>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Live directory of all published properties with Sub Area, Project Name, and Admin-only private contact references.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <input
              type="search"
              className="admin-input"
              style={{ width: '220px' }}
              placeholder="Search ID, area, sub area, project..."
              value={searchTableQuery}
              onChange={(e) => setSearchTableQuery(e.target.value)}
            />
            <select className="admin-select" style={{ width: '210px' }} value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="ALL">All Categories</option>
              <option value="bungalow_building">Bungalow &amp; Gated Villa</option>
              <option value="flat">Flats &amp; Apartments</option>
              <option value="site">Sites (Resi / Com / Gated)</option>
              <option value="commercial_building">Commercial Buildings</option>
              <option value="office_space">Office Space</option>
              <option value="land">Land Parcels</option>
            </select>
          </div>
        </div>

        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Title &amp; Category</th>
                <th>Area</th>
                <th>Sub Area</th>
                <th>Project Name</th>
                <th>Price</th>
                <th>Source / Private Contact</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTable.map(p => (
                <tr key={p.id}>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '0.78rem' }}>{p.id}</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{p.title}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                      {p.subCategory || p.formType} • {p.primaryGroup}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.82rem', fontWeight: 600 }}>{p.area}</td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{getCleanSubArea(p) || '—'}</td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{getCleanProjectName(p) || '—'}</td>
                  <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--accent-gold)', whiteSpace: 'nowrap' }}>
                    ₹ {p.priceCr} Cr
                  </td>
                  <td>
                    <span className={`mandate-badge ${p.mandate === 'Indirect' ? 'indirect' : 'direct'}`}>
                      {p.mandate || 'Direct'}
                    </span>
                    {p.submitterPhone && (
                      <div style={{ fontSize: '0.72rem', color: 'var(--accent-hot)', fontFamily: 'var(--font-mono)', marginTop: '3px' }}>
                        🔒 {p.submitterName}: {p.submitterPhone}
                      </div>
                    )}
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    <button type="button" className="table-action-btn" onClick={() => populateFormFromProp(p, false)}>
                      Edit
                    </button>
                    <button type="button" className="table-action-btn delete" onClick={() => deleteProperty(p.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. Client Enquiries & Requirement Leads */}
      <section className="admin-panel-card" style={{ marginTop: '2rem' }}>
        <h2 className="admin-panel-title">Client Enquiries &amp; WhatsApp Requirement Leads ({enquiries.length})</h2>
        <p className="admin-panel-subtitle">
          Leads captured from property enquiries, broker/owner submissions, and the Requirement Dashboard.
        </p>

        {enquiries.length > 0 ? (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Lead ID</th>
                  <th>Client / Agent Name</th>
                  <th>Mobile Phone</th>
                  <th>Property / Requirement</th>
                  <th>Source</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.map(enq => (
                  <tr key={enq.id}>
                    <td style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{enq.id}</td>
                    <td style={{ fontWeight: 600 }}>{enq.clientName || 'Direct Lead'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', color: 'var(--accent-gold)' }}>
                      <a href={`tel:${enq.phone}`} style={{ textDecoration: 'none', color: 'inherit' }}>{enq.phone}</a>
                    </td>
                    <td>
                      <div><strong>{enq.propertyId || 'General'}</strong></div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{enq.notes || '—'}</div>
                    </td>
                    <td style={{ fontSize: '0.78rem' }}>{enq.callbackTime || 'Standard'}</td>
                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                      {new Date(enq.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
            No client enquiries or leads logged yet.
          </div>
        )}
      </section>

      {/* One-Time Delete Area Confirmation Modal (project details-2.docx) */}
      {confirmDeleteArea && (
        <div className="modal-backdrop open" onClick={() => setConfirmDeleteArea(null)}>
          <div className="modal-dialog" style={{ maxWidth: '460px' }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close-btn" onClick={() => setConfirmDeleteArea(null)} aria-label="Close">✕</button>
            <span className="letter-badge" style={{ background: 'rgba(201,42,42,0.1)', color: 'var(--accent-hot)', borderColor: 'var(--accent-hot-border)' }}>
              CONFIRM AREA DELETION
            </span>
            <h2 className="admin-panel-title" style={{ marginTop: '0.55rem' }}>
              Are you sure you want to delete this particular area?
            </h2>
            <p className="admin-panel-subtitle" style={{ marginTop: '0.35rem' }}>
              You are about to permanently remove <strong>&ldquo;{confirmDeleteArea}&rdquo;</strong> from the Call Tiger Area Database.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem', marginTop: '1.25rem' }}>
              <button type="button" className="btn-nav-wireframe" onClick={() => setConfirmDeleteArea(null)}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary-submit"
                style={{ background: 'var(--accent-hot)' }}
                onClick={handleConfirmDeleteArea}
              >
                Yes, Delete Area
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
