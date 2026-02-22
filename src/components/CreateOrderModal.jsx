import { useState } from 'react'
import { getInventory, saveInventory, generateId, FABRIC_TYPES, ORDER_STAGES } from '../utils/storage'

const DEFAULT_FRONT = null
const DEFAULT_BACK = null

export default function CreateOrderModal({ onClose, onSave }) {
  const [form, setForm] = useState({
    clientName: '',
    styleNumber: '',
    styleName: '',
    orderQuantity: '',
    valueAddition: false,
    targetDeliveryDate: '',
    notes: '',
    stage: 'Fabric Inspection',
    frontImage: null,
    backImage: null,
    fabricUsages: [],
  })

  const [showFabricPicker, setShowFabricPicker] = useState(false)
  const [showSpotCreate, setShowSpotCreate] = useState(false)
  const [spotFabric, setSpotFabric] = useState({
    fabricType: '',
    gsm: '',
    width: '',
    colour: '',
    supplier: '',
    lotNumber: '',
    receivedQuantity: '',
    unit: 'kg',
    dateReceived: new Date().toISOString().split('T')[0],
    intendedUse: 'Order-linked',
  })

  const inventory = getInventory()
  const availableFabrics = inventory.filter(f => f.remainingQuantity > 0)

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleImageUpload = (field, e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        handleChange(field, reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const addFabricUsage = (fabricId, quantity) => {
    const fabric = inventory.find(f => f.id === fabricId)
    if (!fabric || quantity <= 0 || quantity > fabric.remainingQuantity) return

    setForm(prev => ({
      ...prev,
      fabricUsages: [...prev.fabricUsages, { fabricId, quantity: parseFloat(quantity), fabricName: `${fabric.fabricType} - ${fabric.colour} (${fabric.lotNumber})` }]
    }))

    // Deduct from inventory
    const updatedInventory = inventory.map(f => {
      if (f.id === fabricId) {
        return { ...f, remainingQuantity: f.remainingQuantity - parseFloat(quantity), usedQuantity: (f.usedQuantity || 0) + parseFloat(quantity) }
      }
      return f
    })
    saveInventory(updatedInventory)
    setShowFabricPicker(false)
  }

  const handleSpotCreate = () => {
    if (!spotFabric.fabricType || !spotFabric.receivedQuantity) return

    const newFabric = {
      id: generateId(),
      ...spotFabric,
      receivedQuantity: parseFloat(spotFabric.receivedQuantity),
      remainingQuantity: parseFloat(spotFabric.receivedQuantity),
      usedQuantity: 0,
      createdAt: new Date().toISOString(),
    }

    const updatedInventory = [...inventory, newFabric]
    saveInventory(updatedInventory)
    setShowSpotCreate(false)
    setSpotFabric({
      fabricType: '',
      gsm: '',
      width: '',
      colour: '',
      supplier: '',
      lotNumber: '',
      receivedQuantity: '',
      unit: 'kg',
      dateReceived: new Date().toISOString().split('T')[0],
      intendedUse: 'Order-linked',
    })
  }

  const removeFabricUsage = (index) => {
    const usage = form.fabricUsages[index]
    // Restore inventory
    const inv = getInventory()
    const updatedInventory = inv.map(f => {
      if (f.id === usage.fabricId) {
        return { ...f, remainingQuantity: f.remainingQuantity + usage.quantity, usedQuantity: (f.usedQuantity || 0) - usage.quantity }
      }
      return f
    })
    saveInventory(updatedInventory)
    setForm(prev => ({ ...prev, fabricUsages: prev.fabricUsages.filter((_, i) => i !== index) }))
  }

  const handleSubmit = () => {
    if (!form.clientName || !form.orderQuantity || !form.targetDeliveryDate) return

    const order = {
      id: generateId(),
      ...form,
      orderQuantity: parseInt(form.orderQuantity),
      createdAt: new Date().toISOString(),
      stageHistory: [{ stage: form.stage, timing: null, timestamp: new Date().toISOString() }],
      qcResults: null,
    }
    onSave(order)
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Create New Order</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          {/* Images */}
          <div className="form-group">
            <label className="form-label">Item Images</label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <label className="image-upload">
                {form.frontImage ? (
                  <img src={form.frontImage} alt="Front" />
                ) : (
                  <div className="image-upload-placeholder">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                    Front
                  </div>
                )}
                <input type="file" accept="image/*" onChange={e => handleImageUpload('frontImage', e)} />
              </label>
              <label className="image-upload">
                {form.backImage ? (
                  <img src={form.backImage} alt="Back" />
                ) : (
                  <div className="image-upload-placeholder">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                    Back
                  </div>
                )}
                <input type="file" accept="image/*" onChange={e => handleImageUpload('backImage', e)} />
              </label>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Client / Brand Name *</label>
              <input className="form-input" value={form.clientName} onChange={e => handleChange('clientName', e.target.value)} placeholder="Enter client name" />
            </div>
            <div className="form-group">
              <label className="form-label">Style Number / Name</label>
              <input className="form-input" value={form.styleNumber} onChange={e => handleChange('styleNumber', e.target.value)} placeholder="e.g. SS-2024-001" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Order Quantity *</label>
              <input className="form-input" type="number" value={form.orderQuantity} onChange={e => handleChange('orderQuantity', e.target.value)} placeholder="e.g. 500" />
            </div>
            <div className="form-group">
              <label className="form-label">Target Delivery Date *</label>
              <input className="form-input" type="date" value={form.targetDeliveryDate} onChange={e => handleChange('targetDeliveryDate', e.target.value)} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Value Addition</label>
              <div className="radio-group">
                <label className={`radio-option ${form.valueAddition ? 'selected' : ''}`} onClick={() => handleChange('valueAddition', true)}>
                  <input type="radio" checked={form.valueAddition} readOnly /> YES
                </label>
                <label className={`radio-option ${!form.valueAddition ? 'selected' : ''}`} onClick={() => handleChange('valueAddition', false)}>
                  <input type="radio" checked={!form.valueAddition} readOnly /> NO
                </label>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Starting Stage</label>
              <select className="form-select" value={form.stage} onChange={e => handleChange('stage', e.target.value)}>
                {ORDER_STAGES.filter(s => s !== 'Shipped').map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea className="form-textarea" value={form.notes} onChange={e => handleChange('notes', e.target.value)} placeholder="Any additional notes..." />
          </div>

          {/* Fabric Roll Selection */}
          <div className="form-group">
            <label className="form-label">Fabric Rolls</label>
            {form.fabricUsages.map((usage, i) => (
              <div key={i} className="fabric-usage-item">
                <div className="fabric-info">
                  <strong>{usage.fabricName}</strong>
                  <br />
                  <small>Using: {usage.quantity} units</small>
                </div>
                <button className="btn btn-sm btn-danger" onClick={() => removeFabricUsage(i)}>Remove</button>
              </div>
            ))}
            <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
              <button className="btn btn-sm btn-outline" onClick={() => setShowFabricPicker(true)}>
                + Select from Inventory
              </button>
              <button className="btn btn-sm btn-outline" onClick={() => setShowSpotCreate(true)}>
                + Create New Fabric Roll
              </button>
            </div>
          </div>

          {/* Fabric Picker */}
          {showFabricPicker && (
            <FabricPicker
              fabrics={getInventory().filter(f => f.remainingQuantity > 0)}
              onSelect={addFabricUsage}
              onClose={() => setShowFabricPicker(false)}
            />
          )}

          {/* Spot Create */}
          {showSpotCreate && (
            <SpotCreateFabric
              form={spotFabric}
              onChange={(field, val) => setSpotFabric(prev => ({ ...prev, [field]: val }))}
              onSave={handleSpotCreate}
              onClose={() => setShowSpotCreate(false)}
            />
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!form.clientName || !form.orderQuantity || !form.targetDeliveryDate}>
            Create Order
          </button>
        </div>
      </div>
    </div>
  )
}

function FabricPicker({ fabrics, onSelect, onClose }) {
  const [selectedFabric, setSelectedFabric] = useState(null)
  const [quantity, setQuantity] = useState('')

  return (
    <div style={{ border: '2px solid var(--mid-gray)', borderRadius: '8px', padding: '16px', marginTop: '8px', background: 'var(--light-gray)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <strong style={{ color: 'var(--navy)', fontSize: '14px' }}>Select Fabric Roll</strong>
        <button className="modal-close" onClick={onClose} style={{ fontSize: '18px' }}>&times;</button>
      </div>
      {fabrics.length === 0 ? (
        <p style={{ fontSize: '13px', color: 'var(--brown)' }}>No fabric rolls available. Create one first.</p>
      ) : (
        <>
          <div style={{ maxHeight: '200px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {fabrics.map(f => (
              <div
                key={f.id}
                onClick={() => setSelectedFabric(f)}
                style={{
                  padding: '10px',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  background: selectedFabric?.id === f.id ? 'var(--navy)' : 'var(--white)',
                  color: selectedFabric?.id === f.id ? 'var(--white)' : 'var(--dark-text)',
                  border: '1px solid var(--mid-gray)',
                  fontSize: '13px',
                }}
              >
                <strong>{f.fabricType} - {f.colour}</strong> | Lot: {f.lotNumber} | Available: {f.remainingQuantity} {f.unit}
              </div>
            ))}
          </div>
          {selectedFabric && (
            <div style={{ display: 'flex', gap: '8px', marginTop: '12px', alignItems: 'center' }}>
              <input
                className="form-input"
                type="number"
                placeholder={`Quantity (max ${selectedFabric.remainingQuantity} ${selectedFabric.unit})`}
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                style={{ flex: 1 }}
                max={selectedFabric.remainingQuantity}
              />
              <button
                className="btn btn-sm btn-success"
                onClick={() => {
                  if (quantity > 0 && quantity <= selectedFabric.remainingQuantity) {
                    onSelect(selectedFabric.id, quantity)
                  }
                }}
              >
                Add
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function SpotCreateFabric({ form, onChange, onSave, onClose }) {
  return (
    <div style={{ border: '2px solid var(--mid-gray)', borderRadius: '8px', padding: '16px', marginTop: '8px', background: 'var(--light-gray)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
        <strong style={{ color: 'var(--navy)', fontSize: '14px' }}>Create New Fabric Roll</strong>
        <button className="modal-close" onClick={onClose} style={{ fontSize: '18px' }}>&times;</button>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Fabric Type *</label>
          <select className="form-select" value={form.fabricType} onChange={e => onChange('fabricType', e.target.value)}>
            <option value="">Select...</option>
            {FABRIC_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">GSM</label>
          <input className="form-input" value={form.gsm} onChange={e => onChange('gsm', e.target.value)} placeholder="e.g. 180" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Width</label>
          <input className="form-input" value={form.width} onChange={e => onChange('width', e.target.value)} placeholder="e.g. 150cm" />
        </div>
        <div className="form-group">
          <label className="form-label">Colour</label>
          <input className="form-input" value={form.colour} onChange={e => onChange('colour', e.target.value)} placeholder="e.g. Navy Blue" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Supplier</label>
          <input className="form-input" value={form.supplier} onChange={e => onChange('supplier', e.target.value)} placeholder="Supplier name" />
        </div>
        <div className="form-group">
          <label className="form-label">Lot / Batch Number</label>
          <input className="form-input" value={form.lotNumber} onChange={e => onChange('lotNumber', e.target.value)} placeholder="e.g. LOT-2024-001" />
        </div>
      </div>
      <div className="form-row">
        <div className="form-group">
          <label className="form-label">Received Quantity *</label>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input className="form-input" type="number" value={form.receivedQuantity} onChange={e => onChange('receivedQuantity', e.target.value)} placeholder="e.g. 100" style={{ flex: 1 }} />
            <select className="form-select" value={form.unit} onChange={e => onChange('unit', e.target.value)} style={{ width: '100px' }}>
              <option value="kg">kg</option>
              <option value="meters">meters</option>
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Date Received</label>
          <input className="form-input" type="date" value={form.dateReceived} onChange={e => onChange('dateReceived', e.target.value)} />
        </div>
      </div>
      <div className="form-group">
        <label className="form-label">Intended Use</label>
        <div className="radio-group">
          {['Order-linked', 'Stock', 'Sampling'].map(opt => (
            <label key={opt} className={`radio-option ${form.intendedUse === opt ? 'selected' : ''}`} onClick={() => onChange('intendedUse', opt)}>
              <input type="radio" checked={form.intendedUse === opt} readOnly /> {opt}
            </label>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
        <button className="btn btn-sm btn-outline" onClick={onClose}>Cancel</button>
        <button className="btn btn-sm btn-success" onClick={onSave} disabled={!form.fabricType || !form.receivedQuantity}>
          Create & Add to Inventory
        </button>
      </div>
    </div>
  )
}
