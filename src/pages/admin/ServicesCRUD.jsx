import { useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { FiPlus, FiEdit, FiTrash2, FiSave, FiX, FiEye, FiEyeOff, FiUpload, FiFolder } from 'react-icons/fi';
import { Shield } from 'lucide-react';
import { useConfig } from '../../config/AppContext';
import { SERVICE_LINES, makeServiceId, serviceImage } from '../../config/serviceLines';
import { serviceIcons } from '../../components/serviceIcons';
import { cropAndResizeImage, validateImageFile } from '../../utils/imageProcessor';
import MediaLibrary from './MediaLibrary';

const toLines = (text) => (text || '').split('\n').map(s => s.trim()).filter(Boolean);
const errorStyle = { color: '#ef4444', fontSize: '0.75rem' };

export default function ServicesCRUD() {
  const { agentConfig, saveServices, addMediaItem } = useConfig();
  const services = agentConfig?.services || [];

  const [line, setLine] = useState('commercial');
  const [view, setView] = useState('list'); // 'list', 'create', 'edit'
  const [activeId, setActiveId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState({}); // { image, imageId } of the service being edited
  const [uploading, setUploading] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);
  const fileInputRef = useRef(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const visibleRows = services.filter(s => s.line === line);

  const save = async (nextServices) => {
    setSaving(true);
    try {
      await saveServices(nextServices);
      return true;
    } catch (err) {
      alert(`Could not save: ${err.message}`);
      return false;
    } finally {
      setSaving(false);
    }
  };

  const openForm = (service) => {
    setActiveId(service?.id || null);
    reset({
      line: service?.line || line,
      title: service?.title || '',
      icon: service?.icon || 'Shield',
      tagline: service?.tagline || '',
      description: service?.description || '',
      benefits: (service?.benefits || []).join('\n'),
      idealFor: service?.idealFor || '',
      eligibility: (service?.eligibility || []).join('\n'),
      documents: (service?.documents || []).join('\n'),
      overview: service?.overview || '',
      faqs: service?.faqs || '',
      hidden: service?.hidden || false
    });
    setImage({ image: service?.image || '', imageId: service?.imageId || '' });
    setView(service ? 'edit' : 'create');
  };

  // Resized to 1200x675 WebP, then stored in the Media Library like other site images
  const handleUpload = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      alert(check.error);
      return;
    }
    setUploading(true);
    const source = URL.createObjectURL(file);
    try {
      const resized = await (await fetch(await cropAndResizeImage(source, {}))).blob();
      const name = file.name.replace(/\.\w+$/, '') + '.webp';
      const item = await addMediaItem(new File([resized], name, { type: resized.type }));
      setImage({ image: '', imageId: item.id });
    } catch (err) {
      alert(`Upload failed: ${err.message}`);
    } finally {
      URL.revokeObjectURL(source);
      setUploading(false);
    }
  };

  const handleDelete = (service) => {
    if (window.confirm(`Delete "${service.title}"? To take it off the website but keep its details, hide it instead.`)) {
      save(services.filter(s => s.id !== service.id));
    }
  };

  const handleToggleHide = (service) => {
    save(services.map(s => s.id === service.id ? { ...s, hidden: !s.hidden } : s));
  };

  const onSubmit = async (data) => {
    const payload = {
      ...data,
      ...image,
      title: data.title.trim(),
      benefits: toLines(data.benefits),
      eligibility: toLines(data.eligibility),
      documents: toLines(data.documents),
      hidden: Boolean(data.hidden)
    };
    const nextServices = view === 'create'
      ? [...services, { ...payload, id: makeServiceId(payload.title, services) }]
      : services.map(s => s.id === activeId ? { ...payload, id: activeId } : s);

    if (await save(nextServices)) {
      setLine(payload.line);
      setView('list');
    }
  };

  const previewUrl = serviceImage(image, agentConfig?.media);

  return (
    <div className="admin-card">
      {showLibrary && (
        <div className="media-modal-backdrop" onClick={() => setShowLibrary(false)}>
          <div className="media-modal-content glass-panel" onClick={e => e.stopPropagation()} style={{ width: '90%', maxWidth: '1000px', maxHeight: '85vh', overflowY: 'auto' }}>
            <MediaLibrary
              onSelectImage={(item) => { setImage({ image: '', imageId: item.id }); setShowLibrary(false); }}
              onClose={() => setShowLibrary(false)}
            />
          </div>
        </div>
      )}
      <div className="admin-card-header">
        <div>
          <h2 className="admin-card-title" style={{ marginBottom: '4px', borderBottom: 'none', paddingBottom: 0 }}>
            Commercial Insurance & Loans
          </h2>
          {view === 'list' && (
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
              Add, edit or hide the services shown on the website and in the quote form.
            </p>
          )}
        </div>
        {view === 'list' && (
          <button onClick={() => openForm(null)} className="admin-btn admin-btn-primary">
            <FiPlus /> Add New Service
          </button>
        )}
      </div>

      {view === 'list' ? (
        <>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
            {Object.values(SERVICE_LINES).map((info) => (
              <button
                key={info.id}
                type="button"
                aria-pressed={line === info.id}
                onClick={() => setLine(info.id)}
                className={`admin-btn ${line === info.id ? 'admin-btn-primary' : 'admin-btn-secondary'}`}
              >
                {info.label}
              </button>
            ))}
          </div>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Service</th>
                  <th>Short line</th>
                  <th>Visibility</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {visibleRows.length === 0 && (
                  <tr><td colSpan="5">No services here yet. Use "Add New Service" to create one.</td></tr>
                )}
                {visibleRows.map((service) => {
                  const Icon = serviceIcons[service.icon] || Shield;
                  const rowImage = serviceImage(service, agentConfig?.media);
                  return (
                    <tr key={service.id}>
                      <td>
                        {rowImage
                          ? <img src={rowImage} alt="" loading="lazy" style={{ width: '80px', height: '45px', objectFit: 'cover', borderRadius: '4px', display: 'block' }} />
                          : <Icon size={20} color="var(--primary-gold)" />}
                      </td>
                      <td><strong>{service.title}</strong></td>
                      <td>{service.tagline}</td>
                      <td>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleToggleHide(service)}
                          className="admin-btn"
                          style={{ background: 'none', border: 'none', color: service.hidden ? 'var(--text-muted)' : '#10b981', padding: '4px' }}
                          aria-label={service.hidden ? `Show ${service.title}` : `Hide ${service.title}`}
                          title={service.hidden ? 'Hidden (Click to Show)' : 'Visible (Click to Hide)'}
                        >
                          {service.hidden ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                        </button>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'inline-flex', gap: '8px' }}>
                          <button
                            onClick={() => openForm(service)}
                            disabled={saving}
                            className="admin-btn admin-btn-secondary"
                            style={{ padding: '8px 12px' }}
                            aria-label={`Edit ${service.title}`}
                          >
                            <FiEdit />
                          </button>
                          <button
                            onClick={() => handleDelete(service)}
                            disabled={saving}
                            className="admin-btn admin-btn-danger"
                            style={{ padding: '8px 12px' }}
                            aria-label={`Delete ${service.title}`}
                          >
                            <FiTrash2 />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="service-title">Service Name</label>
              <input
                id="service-title"
                type="text"
                className="admin-input"
                placeholder="e.g. Cyber Insurance"
                {...register('title', { validate: v => v.trim() !== '' || 'Service name is required' })}
              />
              {errors.title && <span style={errorStyle}>{errors.title.message}</span>}
            </div>
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="service-line">Section</label>
              <select id="service-line" className="admin-select" {...register('line')}>
                {Object.values(SERVICE_LINES).map((info) => (
                  <option key={info.id} value={info.id}>{info.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="service-tagline">Short Line</label>
              <input
                id="service-tagline"
                type="text"
                className="admin-input"
                placeholder="One short line shown on the card"
                {...register('tagline')}
              />
            </div>
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="service-icon">Icon</label>
              <select id="service-icon" className="admin-select" {...register('icon')}>
                {Object.keys(serviceIcons).map((name) => (
                  <option key={name} value={name}>{name.replace(/([a-z])([A-Z0-9])/g, '$1 $2')}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="admin-form-group">
            <span className="admin-label">Service Image</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
              {previewUrl
                ? <img src={previewUrl} alt="Current service" style={{ width: '208px', aspectRatio: '16 / 9', objectFit: 'cover', borderRadius: '8px', border: '1px solid var(--border-gold)' }} />
                : <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No image yet</span>}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                <button type="button" className="admin-btn admin-btn-secondary" disabled={uploading} onClick={() => fileInputRef.current.click()}>
                  <FiUpload /> <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
                </button>
                <button type="button" className="admin-btn admin-btn-secondary" disabled={uploading} onClick={() => setShowLibrary(true)}>
                  <FiFolder /> <span>Choose from Library</span>
                </button>
                {previewUrl && (
                  <button type="button" className="admin-btn admin-btn-secondary" disabled={uploading} onClick={() => setImage({ image: '', imageId: '' })}>
                    <FiX /> <span>Remove Image</span>
                  </button>
                )}
              </div>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Upload service image" onChange={handleUpload} style={{ display: 'none' }} />
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem', marginTop: '8px' }}>
              JPG, PNG or WebP up to 5 MB. It is cropped to a wide 16:9 shape. Save the service to publish the new image.
            </p>
          </div>

          <div className="admin-form-group">
            <label className="admin-label" htmlFor="service-description">Description</label>
            <textarea
              id="service-description"
              className="admin-input"
              style={{ minHeight: '90px' }}
              {...register('description', { validate: v => v.trim() !== '' || 'Description is required' })}
            />
            {errors.description && <span style={errorStyle}>{errors.description.message}</span>}
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="service-benefits">Key Points (one per line)</label>
              <textarea id="service-benefits" className="admin-input" style={{ minHeight: '130px' }} {...register('benefits')} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="service-documents">Documents Needed (one per line)</label>
              <textarea id="service-documents" className="admin-input" style={{ minHeight: '130px' }} {...register('documents')} />
            </div>
          </div>

          <div className="admin-form-row">
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="service-eligibility">Eligibility (one per line)</label>
              <textarea id="service-eligibility" className="admin-input" style={{ minHeight: '110px' }} {...register('eligibility')} />
            </div>
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="service-ideal">Best Suited To</label>
              <textarea id="service-ideal" className="admin-input" style={{ minHeight: '110px' }} {...register('idealFor')} />
            </div>
          </div>

          <div className="admin-form-group">
            <label className="admin-label" htmlFor="service-overview">About This Service (leave an empty line between paragraphs)</label>
            <textarea id="service-overview" className="admin-input" style={{ minHeight: '160px' }} {...register('overview')} />
          </div>

          <div className="admin-form-group">
            <label className="admin-label" htmlFor="service-faqs">Common Questions (question on one line, answer on the next, then an empty line)</label>
            <textarea id="service-faqs" className="admin-input" style={{ minHeight: '160px' }} {...register('faqs')} />
          </div>

          <div className="admin-form-group" style={{ display: 'flex', alignItems: 'center', gap: '8px', flexDirection: 'row' }}>
            <input
              type="checkbox"
              id="service-hidden"
              {...register('hidden')}
              style={{ width: '18px', height: '18px', accentColor: 'var(--primary-gold)', cursor: 'pointer' }}
            />
            <label htmlFor="service-hidden" className="admin-label" style={{ margin: 0, cursor: 'pointer' }}>
              Hide from website
            </label>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" disabled={saving || uploading} className="admin-btn admin-btn-primary">
              <FiSave /> <span>{saving ? 'Saving...' : 'Save Service'}</span>
            </button>
            <button type="button" onClick={() => setView('list')} className="admin-btn admin-btn-secondary">
              <FiX /> <span>Cancel</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
