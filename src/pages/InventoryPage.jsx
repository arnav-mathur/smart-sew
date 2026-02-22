import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { getInventory, saveInventory } from '../utils/storage'
import AddFabricModal from '../components/AddFabricModal.jsx'

export default function InventoryPage() {
  const [inventory, setInventory] = useState(getInventory())
  const [showAdd, setShowAdd] = useState(false)
  const [search, setSearch] = useState('')

  const refreshInventory = () => {
    setInventory(getInventory())
  }

  const handleAddFabric = (fabric) => {
    const updated = [...getInventory(), fabric]
    saveInventory(updated)
    refreshInventory()
    setShowAdd(false)
  }

  const filteredInventory = inventory.filter(f => {
    if (!search) return true
    const q = search.toLowerCase()
    return (
      f.fabricType.toLowerCase().includes(q) ||
      f.colour.toLowerCase().includes(q) ||
      (f.supplier && f.supplier.toLowerCase().includes(q)) ||
      (f.lotNumber && f.lotNumber.toLowerCase().includes(q))
    )
  })

  const getUseBadgeClass = (use) => {
    switch (use) {
      case 'Order-linked': return 'order-linked'
      case 'Stock': return 'stock'
      case 'Sampling': return 'sampling'
      default: return 'stock'
    }
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Inventory</h1>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Add Fabric Roll
        </button>
      </div>

      <div className="search-bar">
        <div className="search-input-wrapper">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            className="search-input"
            placeholder="Search by fabric type, colour, supplier..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
      </div>

      {filteredInventory.length === 0 && inventory.length === 0 && (
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"/></svg>
          <h3>No fabric rolls yet</h3>
          <p>Add your first fabric roll to start tracking inventory.</p>
        </div>
      )}

      {filteredInventory.length === 0 && inventory.length > 0 && (
        <div className="empty-state">
          <h3>No results found</h3>
          <p>Try a different search term.</p>
        </div>
      )}

      <div className="inventory-grid">
        {filteredInventory.map(fabric => (
          <div key={fabric.id} className="inventory-card">
            <div className="inventory-card-image">
              {fabric.image ? (
                <img src={fabric.image} alt={fabric.fabricType} />
              ) : (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                  <ellipse cx="12" cy="10" rx="10" ry="5" />
                  <path d="M2 10v4c0 2.76 4.48 5 10 5s10-2.24 10-5v-4" />
                  <ellipse cx="12" cy="14" rx="10" ry="5" opacity="0.3" />
                </svg>
              )}
            </div>
            <div className="inventory-card-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <strong style={{ fontSize: '15px', color: 'var(--navy)' }}>{fabric.fabricType}</strong>
                <span className={`status-badge ${getUseBadgeClass(fabric.intendedUse)}`}>{fabric.intendedUse}</span>
              </div>
              <ul>
                <li>
                  <span>GSM</span>
                  <span>{fabric.gsm || '-'}</span>
                </li>
                <li>
                  <span>Weight / Width</span>
                  <span>{fabric.width || '-'}</span>
                </li>
                <li>
                  <span>{fabric.unit === 'meters' ? 'Meters' : 'KG'} Bought</span>
                  <span>{fabric.receivedQuantity} {fabric.unit}</span>
                </li>
                <li>
                  <span>{fabric.unit === 'meters' ? 'Meters' : 'KG'} Used</span>
                  <span>{fabric.usedQuantity || 0} {fabric.unit}</span>
                </li>
                <li>
                  <span>Remaining</span>
                  <span style={{ color: fabric.remainingQuantity > 0 ? 'var(--success)' : 'var(--danger)' }}>
                    {fabric.remainingQuantity} {fabric.unit}
                  </span>
                </li>
                <li>
                  <span>Fabric Type</span>
                  <span>{fabric.fabricType}</span>
                </li>
                <li>
                  <span>Colour</span>
                  <span>{fabric.colour || '-'}</span>
                </li>
              </ul>
            </div>
            <div className="inventory-card-qr">
              <QRCodeSVG
                value={`SMARTSEW-${fabric.id}-${fabric.lotNumber || 'NOLOT'}`}
                size={48}
                bgColor="transparent"
                fgColor="#FFFFFF"
              />
              <span>{fabric.lotNumber || 'NO LOT#'}</span>
            </div>
          </div>
        ))}
      </div>

      {showAdd && (
        <AddFabricModal
          onClose={() => setShowAdd(false)}
          onSave={handleAddFabric}
        />
      )}
    </div>
  )
}
