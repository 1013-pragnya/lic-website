import { useConfig } from '../config/AppContext';

// Shown when an enquiry could not be saved. The form keeps what was typed.
export default function EnquiryError() {
  const { agentConfig } = useConfig();
  const phone = agentConfig?.contact?.phone || '';
  return (
    <p
      role="alert"
      style={{
        margin: '16px 0', padding: '14px 16px', borderRadius: '8px', lineHeight: 1.6, fontSize: '0.92rem',
        color: '#fecaca', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.4)'
      }}
    >
      Sorry, your enquiry was not saved. Please check your connection and try again
      {phone && <>, or call us on <a href={`tel:${phone.replace(/\s/g, '')}`} style={{ color: '#fff', textDecoration: 'underline' }}>{phone}</a></>}.
    </p>
  );
}
