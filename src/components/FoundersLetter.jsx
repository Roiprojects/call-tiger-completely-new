import React from 'react';
import { useApp } from '../context/AppContext';

export default function FoundersLetter({ onOpenEditLetter, onOpenBrokerListing, onOpenOwnerListing }) {
  const { founderLetter } = useApp();

  return (
    <section className="founders-letter-box" aria-label="Founder's Letter">
      <div>
        <div className="letter-top-bar">
          <span className="letter-badge">✉ {founderLetter.badge}</span>
          <button
            type="button"
            className="btn-edit-letter-inline"
            onClick={onOpenEditLetter}
          >
            ✎ Edit Letter
          </button>
        </div>

        <h1 className="letter-title">{founderLetter.title}</h1>
        <p className="letter-salutation">{founderLetter.salutation}</p>
        <div className="letter-body">{founderLetter.body}</div>
      </div>

      <div className="letter-footer">
        <div>
          <div className="letter-signature-closing">{founderLetter.signoffClosing || 'Best regards,'}</div>
          <div className="letter-signature-name">{founderLetter.signoffName}</div>
          <div className="letter-signature-role">{founderLetter.signoffTitle}</div>
        </div>
      </div>

      {/* Dedicated Broker & Owner CTAs (From project details.docx & project details-2.docx) */}
      <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', borderTop: '1px solid var(--border-subtle)', paddingTop: '1.25rem' }}>
        {/* Brokers CTA Card */}
        <div style={{
          background: '#EFF6FF',
          border: '1.5px solid #93C5FD',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#1E3A8A' }}>
              🤝 Brokers — Please list your direct properties only here “CALLTIGER” will market it.
            </div>
            <div style={{ fontSize: '0.78rem', color: '#3B82F6', marginTop: '2px' }}>
              We market it across Bangalore with 100% privacy protection • You close the deal directly
            </div>
          </div>
          <button
            type="button"
            className="btn-nav-wireframe"
            onClick={onOpenBrokerListing}
            style={{
              background: '#2563EB',
              color: '#FFFFFF',
              borderColor: '#2563EB',
              fontWeight: 700,
              padding: '0.55rem 1.2rem',
              borderRadius: '9999px',
              cursor: 'pointer'
            }}
          >
            Click Here →
          </button>
        </div>

        {/* Owner CTA Card */}
        <div style={{
          background: '#F0FDF4',
          border: '1.5px solid #86EFAC',
          borderRadius: '12px',
          padding: '1rem 1.25rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#14532D' }}>
              🏡 Owner – Please list your properties here for sale for free.
            </div>
            <div style={{ fontSize: '0.78rem', color: '#16A34A', marginTop: '2px' }}>
              All Bangalore agents will connect via Call Tiger to bring verified buyers
            </div>
          </div>
          <button
            type="button"
            className="btn-nav-wireframe"
            onClick={onOpenOwnerListing}
            style={{
              background: '#16A34A',
              color: '#FFFFFF',
              borderColor: '#16A34A',
              fontWeight: 700,
              padding: '0.55rem 1.2rem',
              borderRadius: '9999px',
              cursor: 'pointer'
            }}
          >
            Click Here →
          </button>
        </div>
      </div>
    </section>
  );
}
