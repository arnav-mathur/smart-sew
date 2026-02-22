import { useState } from 'react'
import { generateId, FABRIC_TYPES } from '../utils/storage'

export default function AddFabricModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    fabricType: '',
    gsm: '',
    width: '',
    colour: '',
    supplier: '',
    lotNumber: '',
    receivedQuantity: '',
    unit: 'kg',
    dateReceived: new Date().toISOString().split('T')[0],
    intendedUse: 'Stock',
    image: null,
  })

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        handleChange('image', reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = () => {
    if (!form.fabricType || !form.receivedQuantity) return

    const fabric = {
      id: generateId(),
      ...form,
      receivedQuantity: parseFloat(form.receivedQuantity),
      remainingQuantity: parseFloat(form.receivedQuantity),
      usedQuantity: 0,
      createdAt: new Date().toISOString(),
    }
    onSave(fabric)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Fabric Roll</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Fabric Roll Image</label>
            <label className="image-upload" style={{ width: '160px', height: '120px' }}>
              {form.image ? (
                <img src={form.image} alt="Fabric" />
              ) : (
                <div className="image-upload-placeholder">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                  Upload Image
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleImageUpload} />
            </label>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Fabric Type *</label>
              <select className="form-select" value={form.fabricType} onChange={e => handleChange('fabricType', e.target.value)}>
                <option value="">Select fabric type...</option>
                {FABRIC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">GSM</label>
              <input className="form-input" value={form.gsm} onChange={e => handleChange('gsm', e.target.value)} placeholder="e.g. 180" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Width</label>
              <input className="form-input" value={form.width} onChange={e => handleChange('width', e.target.value)} placeholder="e.g. 150cm" />
            </div>
            <div className="form-group">
              <label className="form-label">Colour</label>
              <input className="form-input" value={form.colour} onChange={e => handleChange('colour', e.target.value)} placeholder="e.g. Navy Blue" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Supplier</label>
              <input className="form-input" value={form.supplier} onChange={e => handleChange('supplier', e.target.value)} placeholder="Supplier name" />
            </div>
            <div className="form-group">
              <label className="form-label">Lot / Batch Number</label>
              <input className="form-input" value={form.lotNumber} onChange={e => handleChange('lotNumber', e.target.value)} placeholder="e.g. LOT-2024-001" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Received Quantity *</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input className="form-input" type="number" value={form.receivedQuantity} onChange={e => handleChange('receivedQuantity', e.target.value)} placeholder="e.g. 100" style={{ flex: 1 }} />
                <select className="form-select" value={form.unit} onChange={e => handleChange('unit', e.target.value)} style={{ width: '100px' }}>
                  <option value="kg">kg</option>
                  <option value="meters">meters</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Date Received</label>
              <input className="form-input" type="date" value={form.dateReceived} onChange={e => handleChange('dateReceived', e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Intended Use</label>
            <div className="radio-group">
              {['Order-linked', 'Stock', 'Sampling'].map(opt => (
                <label key={opt} className={`radio-option ${form.intendedUse === opt ? 'selected' : ''}`} onClick={() => handleChange('intendedUse', opt)}>
                  <input type="radio" checked={form.intendedUse === opt} readOnly /> {opt}
                </label>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!form.fabricType || !form.receivedQuantity}>
            Add Fabric Roll
          </button>
        </div>
      </div>
    </div>
  )
}
