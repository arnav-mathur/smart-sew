import { useState } from 'react'

const SUPPLIERS = [
  'Arvind Limited',
  'Raymond Group',
  'Welspun India',
  'Vardhman Textiles',
  'Indo Count Industries',
  'Trident Group',
  'KPR Mill',
  'Page Industries',
  'Other',
]

const COST_OPTIONS = [500, 400, 350]

export default function CostingPage() {
  const [image, setImage] = useState(null)
  const [quantity, setQuantity] = useState('')
  const [supplier, setSupplier] = useState('')
  const [result, setResult] = useState(null)

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => setImage(reader.result)
      reader.readAsDataURL(file)
    }
  }

  const calculateCost = () => {
    if (!quantity || !supplier) return

    const costPerUnit = COST_OPTIONS[Math.floor(Math.random() * COST_OPTIONS.length)]
    const totalCost = parseInt(quantity) * costPerUnit

    setResult({
      costPerUnit,
      totalCost,
      quantity: parseInt(quantity),
      supplier,
    })
  }

  const resetForm = () => {
    setImage(null)
    setQuantity('')
    setSupplier('')
    setResult(null)
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Costing</h1>
      </div>

      <div className="card" style={{ maxWidth: '600px' }}>
        <div className="card-body">
          <p style={{ fontSize: '14px', color: 'var(--brown)', marginBottom: '20px' }}>
            Upload a picture of the garment, select quantity and supplier to get a quick cost estimate.
          </p>

          <div className="form-group">
            <label className="form-label">Garment Image</label>
            <label className="image-upload" style={{ width: '200px', height: '200px' }}>
              {image ? (
                <img src={image} alt="Garment" />
              ) : (
                <div className="image-upload-placeholder">
                  <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M12 2L4 7v4c0 5.55 3.84 10.74 8 12 4.16-1.26 8-6.45 8-12V7l-8-5z" />
                  </svg>
                  Upload Shirt Image
                </div>
              )}
              <input type="file" accept="image/*" onChange={handleImageUpload} />
            </label>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Quantity *</label>
              <input
                className="form-input"
                type="number"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                placeholder="e.g. 500"
                min="1"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Supplier *</label>
              <select className="form-select" value={supplier} onChange={e => setSupplier(e.target.value)}>
                <option value="">Select supplier...</option>
                {SUPPLIERS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button className="btn btn-primary" onClick={calculateCost} disabled={!quantity || !supplier}>
              Calculate Cost
            </button>
            {result && (
              <button className="btn btn-outline" onClick={resetForm}>
                Reset
              </button>
            )}
          </div>

          {result && (
            <div className="costing-result">
              <p style={{ fontSize: '14px', color: 'var(--brown)', marginBottom: '8px' }}>Estimated Total Cost</p>
              <div className="costing-amount">
                &#8377;{result.totalCost.toLocaleString('en-IN')}
              </div>
              <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'center', gap: '24px', fontSize: '14px', color: 'var(--navy)' }}>
                <div>
                  <strong>Qty:</strong> {result.quantity}
                </div>
                <div>
                  <strong>Cost/Unit:</strong> &#8377;{result.costPerUnit}
                </div>
                <div>
                  <strong>Supplier:</strong> {result.supplier}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
