/**
 * CALL TIGER — REACT GLOBAL CONTEXT & STATE MANAGER
 * Syncs live with PostgreSQL via /api/* (Vercel Serverless & Vite Dev Middleware)
 * and keeps localStorage as an instant local cache / fallback.
 */
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_PROPERTIES } from '../data/defaultProperties';
import { DEFAULT_AREA_NAMES, PREMIUM_AREA_NAMES } from '../data/bangaloreAreas';

const STORAGE_KEYS = {
  PROPERTIES: 'call_tiger_react_properties_v5',
  PENDING: 'call_tiger_react_pending_v5',
  AREAS: 'call_tiger_react_areas_v5',
  LETTER: 'call_tiger_react_letter_v5',
  ENQUIRIES: 'call_tiger_react_enquiries_v5',
  THEME: 'call_tiger_react_theme_v5',
  ADMIN_AUTH: 'call_tiger_admin_auth_v1',
  ADMIN_TOKEN: 'call_tiger_admin_token_v1'
};

const ADMIN_CREDENTIALS = {
  username: (import.meta.env.VITE_ADMIN_USER || 'admin').toLowerCase(),
  password: import.meta.env.VITE_ADMIN_PASS || 'calltiger2026'
};

const isAdminPathname = (pathname) => {
  const normalized = (pathname || '').replace(/\/+$/, '').toLowerCase();
  return normalized === '/admin';
};

const DEFAULT_FOUNDER_LETTER = {
  badge: 'CONSULTANT COLLABORATION & MANDATE NETWORK',
  title: "Subject: Let's collaborate and grow our business together",
  salutation: 'Dear fellow real estate consultant,',
  body: `Instead of relying only on Magicbricks and 99acres, let’s team up and share property listings to grow our business.

How it works:
• Listing on Call Tiger: If you share a property with me, I will post it on my website (Call Tiger) as an "Indirect listing." Properties coming straight from an owner will be marked as a "Direct listing."
• Protecting your privacy: I will promote your properties to agents across Bangalore (especially in your target area in and around) using only basic details—no photos and no exact location will be shared.
• Connecting with buyers: If another agent has a serious buyer, I will share your mobile number with them so you can close the deal.

Commission & Requirements:
• 3-way split: The commission will be divided equally between three parties: Call Tiger, the owner's agent, and the buyer's agent.
• Your benefit: We work on your behalf and close it for you.
• 1% minimum: Please only share owners and buyers who agree to pay at least a 1% commission.

With a little trust between us, we can both close many more deals. Let's get started!`,
  signoffClosing: 'Best regards,',
  signoffName: 'Manjunath T R',
  signoffTitle: 'Founder, Call Tiger Real Estate Network',
  conciergePhone: '+91 97404 02975',
  whatsappNumber: '919740402975',
  leadWhatsAppNumber: '919740402975'
};

const AppContext = createContext();

function getStoredAdminToken() {
  try {
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_TOKEN) || '';
  } catch {
    return '';
  }
}

export function AppProvider({ children }) {
  // 1. Live Properties
  const [properties, setProperties] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PROPERTIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading properties:', e);
    }
    return DEFAULT_PROPERTIES;
  });

  // 2. Pending Broker & Owner Submissions (Require Admin Approval — private phone hidden on frontend)
  const [pendingSubmissions, setPendingSubmissions] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PENDING);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Error reading pending submissions:', e);
    }
    return [];
  });

  // 3. Areas (100+ Bangalore areas)
  const [areas, setAreas] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AREAS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading areas:', e);
    }
    return DEFAULT_AREA_NAMES;
  });

  // 4. Founder's Letter
  const [founderLetter, setFounderLetter] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LETTER);
      if (saved) return { ...DEFAULT_FOUNDER_LETTER, ...JSON.parse(saved) };
    } catch (e) {
      console.warn('Error reading letter:', e);
    }
    return DEFAULT_FOUNDER_LETTER;
  });

  // 5. Enquiries & Requirement Submissions
  const [enquiries, setEnquiries] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ENQUIRIES);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return [];
  });

  // 6. Navigation & View Routing (supports direct /admin URL)
  const [currentView, setCurrentView] = useState(() =>
    isAdminPathname(window.location.pathname) ? 'admin' : 'home'
  );
  const [historyStack, setHistoryStack] = useState([]);
  const [activeAreaFilter, setActiveAreaFilter] = useState('ALL');

  // 6b. Admin Authentication (session-based for /admin)
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === 'true';
    } catch {
      return false;
    }
  });

  // 6c. PostgreSQL Connection Status
  const [dbStatus, setDbStatus] = useState('connecting'); // 'connecting' | 'connected' | 'offline'
  const [dbError, setDbError] = useState('');

  // 7. Theme
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(STORAGE_KEYS.THEME) || 'light';
  });

  // 8. Toast Message
  const [toastMessage, setToastMessage] = useState('');

  // Sync local cache
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROPERTIES, JSON.stringify(properties));
  }, [properties]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PENDING, JSON.stringify(pendingSubmissions));
  }, [pendingSubmissions]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AREAS, JSON.stringify(areas));
  }, [areas]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LETTER, JSON.stringify(founderLetter));
  }, [founderLetter]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ENQUIRIES, JSON.stringify(enquiries));
  }, [enquiries]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  // API helper with automatic X-Admin-Auth header when logged in
  const apiFetch = useCallback(async (url, options = {}) => {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {})
    };
    const token = getStoredAdminToken();
    if (token) {
      headers['X-Admin-Auth'] = token;
    }
    const res = await fetch(url, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok, status: res.status, data };
  }, []);

  // Load live data from PostgreSQL backend
  const refreshFromDatabase = useCallback(async () => {
    setDbStatus('connecting');
    try {
      const { ok, data } = await apiFetch('/api/bootstrap', { method: 'GET' });
      if (ok && data && data.connected) {
        if (Array.isArray(data.properties)) setProperties(data.properties);
        if (Array.isArray(data.areas) && data.areas.length > 0) setAreas(data.areas);
        if (data.founderLetter) setFounderLetter(prev => ({ ...prev, ...data.founderLetter }));
        if (Array.isArray(data.pendingSubmissions)) setPendingSubmissions(data.pendingSubmissions);
        if (Array.isArray(data.enquiries)) setEnquiries(data.enquiries);
        setDbStatus('connected');
        setDbError('');
        return true;
      }
      setDbStatus('offline');
      setDbError(data?.error || 'PostgreSQL unreachable');
      return false;
    } catch (err) {
      setDbStatus('offline');
      setDbError(err?.message || 'PostgreSQL API unavailable');
      return false;
    }
  }, [apiFetch]);

  // Initial sync & re-sync whenever Admin logs in
  useEffect(() => {
    refreshFromDatabase();
  }, [isAdminAuthenticated, refreshFromDatabase]);

  // Keep view synchronized with browser Back/Forward for /admin <-> /
  useEffect(() => {
    const handlePopState = () => {
      if (isAdminPathname(window.location.pathname)) {
        setCurrentView('admin');
      } else {
        setCurrentView(prev => (prev === 'admin' ? 'home' : prev));
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 3800);
  };

  const adminLogin = (username, password) => {
    const cleanUser = String(username || '').trim().toLowerCase();
    const cleanPass = String(password || '').trim();
    if (cleanUser === ADMIN_CREDENTIALS.username && cleanPass === ADMIN_CREDENTIALS.password) {
      setIsAdminAuthenticated(true);
      try {
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, 'true');
        sessionStorage.setItem(STORAGE_KEYS.ADMIN_TOKEN, btoa(`${cleanUser}:${cleanPass}`));
      } catch {
        // ignore storage errors
      }
      showToast('Signed in to Call Tiger Admin Portal.');
      return true;
    }
    return false;
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
      sessionStorage.removeItem(STORAGE_KEYS.ADMIN_TOKEN);
    } catch {
      // ignore storage errors
    }
    showToast('Signed out of Admin Portal.');
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  const syncUrlForView = (viewName) => {
    try {
      if (viewName === 'admin' && !isAdminPathname(window.location.pathname)) {
        window.history.pushState({ view: 'admin' }, '', '/admin');
      } else if (viewName !== 'admin' && isAdminPathname(window.location.pathname)) {
        window.history.pushState({ view: viewName }, '', '/');
      }
    } catch {
      // ignore history errors
    }
  };

  const navigateTo = (viewName, preselectedArea = 'ALL') => {
    setHistoryStack(prev => [...prev, currentView]);
    setCurrentView(viewName);
    syncUrlForView(viewName);
    if (preselectedArea) {
      setActiveAreaFilter(preselectedArea);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = () => {
    if (historyStack.length > 0) {
      const prev = historyStack[historyStack.length - 1];
      setHistoryStack(historyStack.slice(0, -1));
      setCurrentView(prev);
      syncUrlForView(prev);
    } else {
      setCurrentView('home');
      setHistoryStack([]);
      syncUrlForView('home');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goHome = () => {
    setCurrentView('home');
    setHistoryStack([]);
    setActiveAreaFilter('ALL');
    syncUrlForView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addProperty = (prop) => {
    const liveProp = { ...prop, status: 'approved' };
    setProperties(prev => [liveProp, ...prev]);
    showToast(`Mandate ${prop.id} published live!`);
    apiFetch('/api/properties', {
      method: 'POST',
      body: JSON.stringify({ mode: 'approved', property: liveProp })
    }).catch(() => {});
  };

  const updateProperty = (updatedProp) => {
    setProperties(prev => prev.map(p => (p.id === updatedProp.id ? updatedProp : p)));
    showToast(`Mandate ${updatedProp.id} updated!`);
    apiFetch('/api/properties', {
      method: 'PUT',
      body: JSON.stringify({ property: updatedProp })
    }).catch(() => {});
  };

  const deleteProperty = (id) => {
    setProperties(prev => prev.filter(p => p.id !== id));
    showToast(`Property ${id} deleted from inventory.`);
    apiFetch(`/api/properties?id=${encodeURIComponent(id)}`, {
      method: 'DELETE'
    }).catch(() => {});
  };

  // Submit Broker/Owner property to Pending Approval Queue (never directly live)
  const submitPendingProperty = (submission) => {
    const pendingItem = { ...submission, status: 'pending' };
    setPendingSubmissions(prev => [pendingItem, ...prev]);
    showToast(`Submitted for Admin approval! Call Tiger will verify & publish.`);
    apiFetch('/api/properties', {
      method: 'POST',
      body: JSON.stringify({ mode: 'pending', property: pendingItem })
    }).catch(() => {});
  };

  // Admin approves a pending submission -> publishes live with submitter phone kept private
  const approvePendingSubmission = (submissionId, overrides = {}) => {
    const target = pendingSubmissions.find(s => s.id === submissionId);
    if (!target) return;
    const approvedProp = {
      ...target,
      ...overrides,
      approvedAt: new Date().toISOString(),
      status: 'approved'
    };
    setProperties(prev => [approvedProp, ...prev]);
    setPendingSubmissions(prev => prev.filter(s => s.id !== submissionId));
    showToast(`Approved & published ${approvedProp.id} (${approvedProp.mandate} Listing)!`);
    apiFetch('/api/properties', {
      method: 'PUT',
      body: JSON.stringify({ approve: true, property: approvedProp })
    }).catch(() => {});
  };

  const rejectPendingSubmission = (submissionId) => {
    setPendingSubmissions(prev => prev.filter(s => s.id !== submissionId));
    showToast(`Submission ${submissionId} rejected and removed.`);
    apiFetch(`/api/properties?id=${encodeURIComponent(submissionId)}`, {
      method: 'DELETE'
    }).catch(() => {});
  };

  const addArea = (areaName) => {
    const trimmed = areaName.trim();
    if (!trimmed) return;
    if (!areas.some(a => a.toLowerCase() === trimmed.toLowerCase())) {
      setAreas(prev => [trimmed, ...prev]);
      showToast(`Area "${trimmed}" added to master database.`);
      apiFetch('/api/areas', {
        method: 'POST',
        body: JSON.stringify({ name: trimmed })
      }).catch(() => {});
    }
  };

  const removeArea = (areaName) => {
    setAreas(prev => prev.filter(a => a !== areaName));
    showToast(`Area "${areaName}" deleted from database.`);
    apiFetch(`/api/areas?name=${encodeURIComponent(areaName)}`, {
      method: 'DELETE'
    }).catch(() => {});
  };

  const updateFounderLetter = (data) => {
    const nextLetter = { ...founderLetter, ...data };
    setFounderLetter(nextLetter);
    showToast("Founder's Letter updated.");
    apiFetch('/api/settings', {
      method: 'PUT',
      body: JSON.stringify({ founderLetter: nextLetter })
    }).catch(() => {});
  };

  const addEnquiry = (enquiryData) => {
    const newEnq = {
      id: 'ENQ-' + Math.floor(1000 + Math.random() * 9000),
      createdAt: new Date().toISOString(),
      ...enquiryData
    };
    setEnquiries(prev => [newEnq, ...prev]);
    showToast("Your requirement has been sent to Manjunath T R!");
    apiFetch('/api/enquiries', {
      method: 'POST',
      body: JSON.stringify(newEnq)
    }).catch(() => {});
    return newEnq;
  };

  const resetToDefaults = () => {
    setProperties(DEFAULT_PROPERTIES);
    setPendingSubmissions([]);
    setAreas(DEFAULT_AREA_NAMES);
    setFounderLetter(DEFAULT_FOUNDER_LETTER);
    showToast("Demo inventory restored to defaults.");
    apiFetch('/api/settings', {
      method: 'POST',
      body: JSON.stringify({ action: 'reset' })
    }).catch(() => {});
  };

  return (
    <AppContext.Provider
      value={{
        properties,
        pendingSubmissions,
        areas,
        premiumAreas: PREMIUM_AREA_NAMES,
        founderLetter,
        enquiries,
        currentView,
        activeAreaFilter,
        setActiveAreaFilter,
        isAdminAuthenticated,
        adminLogin,
        adminLogout,
        dbStatus,
        dbError,
        refreshFromDatabase,
        theme,
        toastMessage,
        showToast,
        toggleTheme,
        navigateTo,
        goBack,
        goHome,
        addProperty,
        updateProperty,
        deleteProperty,
        submitPendingProperty,
        approvePendingSubmission,
        rejectPendingSubmission,
        addArea,
        removeArea,
        updateFounderLetter,
        addEnquiry,
        resetToDefaults
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
