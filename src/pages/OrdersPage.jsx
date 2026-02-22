import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { getOrders, saveOrders, ORDER_STAGES, getNextStage } from '../utils/storage'
import CreateOrderModal from '../components/CreateOrderModal.jsx'
import StageTransitionModal from '../components/StageTransitionModal.jsx'

export default function OrdersPage() {
  const [orders, setOrders] = useState(getOrders())
  const [showCreate, setShowCreate] = useState(false)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [viewMode, setViewMode] = useState('kanban') // 'kanban' or 'cards'
  const [transitionOrder, setTransitionOrder] = useState(null)
  const [transitionNextStage, setTransitionNextStage] = useState(null)
  const navigate = useNavigate()

  const refreshOrders = () => {
    setOrders(getOrders())
  }

  const handleCreateOrder = (order) => {
    const updated = [...getOrders(), order]
    saveOrders(updated)
    refreshOrders()
    setShowCreate(false)
  }

  const handleMoveStage = (order) => {
    const next = getNextStage(order.stage, order.valueAddition)
    if (!next) return
    setTransitionOrder(order)
    setTransitionNextStage(next)
  }

  const handleConfirmTransition = (data) => {
    const allOrders = getOrders()
    const updated = allOrders.map(o => {
      if (o.id === transitionOrder.id) {
        const newStageHistory = [
          ...o.stageHistory,
          { stage: transitionNextStage, timing: data.timing, timestamp: new Date().toISOString() }
        ]
        return {
          ...o,
          stage: transitionNextStage,
          currentTiming: data.timing,
          stageHistory: newStageHistory,
          qcResults: data.qcResults || o.qcResults,
        }
      }
      return o
    })
    saveOrders(updated)
    refreshOrders()
    setTransitionOrder(null)
    setTransitionNextStage(null)
  }

  // Filter and sort
  const activeOrders = useMemo(() => {
    let filtered = orders.filter(o => o.stage !== 'Shipped')

    if (search) {
      const q = search.toLowerCase()
      filtered = filtered.filter(o =>
        o.clientName.toLowerCase().includes(q) ||
        (o.styleNumber && o.styleNumber.toLowerCase().includes(q)) ||
        (o.styleName && o.styleName.toLowerCase().includes(q))
      )
    }

    return filtered
  }, [orders, search])

  const completedOrders = useMemo(() => {
    let filtered = orders.filter(o => o.stage === 'Shipped')

    if (search) {
      const q = search.toLowerCase()
      filtered = filtered.filter(o =>
        o.clientName.toLowerCase().includes(q) ||
        (o.styleNumber && o.styleNumber.toLowerCase().includes(q))
      )
    }

    // Sort completed
    filtered.sort((a, b) => {
      const aTime = new Date(a.stageHistory[a.stageHistory.length - 1]?.timestamp || a.createdAt)
      const bTime = new Date(b.stageHistory[b.stageHistory.length - 1]?.timestamp || b.createdAt)
      return bTime - aTime
    })

    return filtered
  }, [orders, search])

  // Kanban columns (exclude Shipped - those go to completed section)
  const stages = ORDER_STAGES.filter(s => s !== 'Shipped')

  const getColumnOrders = (stage) => {
    let stageOrders = activeOrders.filter(o => o.stage === stage)

    switch (sortBy) {
      case 'date':
        stageOrders.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        break
      case 'delivery':
        stageOrders.sort((a, b) => new Date(a.targetDeliveryDate) - new Date(b.targetDeliveryDate))
        break
      case 'late':
        stageOrders.sort((a, b) => {
          const aLate = a.currentTiming === 'Late' ? 0 : 1
          const bLate = b.currentTiming === 'Late' ? 0 : 1
          return aLate - bLate
        })
        break
      case 'early':
        stageOrders.sort((a, b) => {
          const aEarly = a.currentTiming === 'Early' ? 0 : 1
          const bEarly = b.currentTiming === 'Early' ? 0 : 1
          return aEarly - bEarly
        })
        break
      default:
        break
    }

    return stageOrders
  }

  const getTimingClass = (timing) => {
    if (!timing) return ''
    return timing.toLowerCase().replace(' ', '-')
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <h1 className="page-title">Orders</h1>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          New Order
        </button>
      </div>

      <div className="search-bar">
        <div className="search-input-wrapper">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            className="search-input"
            placeholder="Search orders by client, style..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="sort-select" value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="date">Sort: Created Date</option>
          <option value="delivery">Sort: Delivery Date</option>
          <option value="late">Sort: Late First</option>
          <option value="early">Sort: Early First</option>
        </select>
        <div className="view-toggle">
          <button
            className={`view-toggle-btn ${viewMode === 'kanban' ? 'active' : ''}`}
            onClick={() => setViewMode('kanban')}
            title="Kanban View"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="5" height="18" rx="1"/><rect x="10" y="3" width="5" height="12" rx="1"/><rect x="17" y="3" width="5" height="15" rx="1"/></svg>
          </button>
          <button
            className={`view-toggle-btn ${viewMode === 'cards' ? 'active' : ''}`}
            onClick={() => setViewMode('cards')}
            title="Card View"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>
          </button>
        </div>
      </div>

      {/* Kanban Board */}
      {viewMode === 'kanban' && <div className="kanban-container">
        {stages.map(stage => {
          const stageOrders = getColumnOrders(stage)
          return (
            <div key={stage} className="kanban-column">
              <div className="kanban-column-header">
                <span className="kanban-column-title">{stage}</span>
                <span className="kanban-column-count">{stageOrders.length}</span>
              </div>
              <div className="kanban-cards">
                {stageOrders.length === 0 && (
                  <div style={{ textAlign: 'center', padding: '20px', color: 'var(--brown)', fontSize: '13px', opacity: 0.6 }}>
                    No orders
                  </div>
                )}
                {stageOrders.map(order => (
                  <div
                    key={order.id}
                    className={`kanban-card ${getTimingClass(order.currentTiming)}`}
                    onClick={() => navigate(`/orders/${order.id}`)}
                  >
                    <div className="kanban-card-title">{order.clientName}</div>
                    <div className="kanban-card-subtitle">{order.styleNumber || order.styleName || '-'}</div>
                    <div className="kanban-card-meta">
                      <span className="kanban-card-qty">Qty: {order.orderQuantity}</span>
                      {order.currentTiming && (
                        <span className={`timing-badge ${getTimingClass(order.currentTiming)}`}>
                          {order.currentTiming}
                        </span>
                      )}
                    </div>
                    <div style={{ marginTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '11px', color: 'var(--brown)' }}>
                        Due: {new Date(order.targetDeliveryDate).toLocaleDateString()}
                      </span>
                      {getNextStage(order.stage, order.valueAddition) && (
                        <button
                          className="btn btn-sm btn-secondary"
                          onClick={e => { e.stopPropagation(); handleMoveStage(order) }}
                          style={{ padding: '4px 10px', fontSize: '11px' }}
                        >
                          Next &rarr;
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>}

      {/* Card Grid View */}
      {viewMode === 'cards' && (
        <div className="orders-card-grid">
          {activeOrders.length === 0 && orders.filter(o => o.stage !== 'Shipped').length > 0 && (
            <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
              <h3>No matching orders</h3>
            </div>
          )}
          {(() => {
            let sorted = [...activeOrders]
            switch (sortBy) {
              case 'date':
                sorted.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
                break
              case 'delivery':
                sorted.sort((a, b) => new Date(a.targetDeliveryDate) - new Date(b.targetDeliveryDate))
                break
              case 'late':
                sorted.sort((a, b) => (a.currentTiming === 'Late' ? 0 : 1) - (b.currentTiming === 'Late' ? 0 : 1))
                break
              case 'early':
                sorted.sort((a, b) => (a.currentTiming === 'Early' ? 0 : 1) - (b.currentTiming === 'Early' ? 0 : 1))
                break
            }
            return sorted
          })().map(order => (
            <div
              key={order.id}
              className={`order-grid-card ${getTimingClass(order.currentTiming)}`}
              onClick={() => navigate(`/orders/${order.id}`)}
            >
              <div className="order-grid-card-images">
                {order.frontImage ? (
                  <img src={order.frontImage} alt="Front" />
                ) : (
                  <div className="order-grid-card-placeholder">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--mid-gray)" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                  </div>
                )}
              </div>
              <div className="order-grid-card-body">
                <div className="order-grid-card-top">
                  <div className="kanban-card-title">{order.clientName}</div>
                  <span className="stage-badge">{order.stage}</span>
                </div>
                <div className="kanban-card-subtitle">{order.styleNumber || order.styleName || '-'}</div>
                <div className="order-grid-card-details">
                  <span>Qty: {order.orderQuantity}</span>
                  <span>Due: {new Date(order.targetDeliveryDate).toLocaleDateString()}</span>
                </div>
                <div className="order-grid-card-footer">
                  {order.currentTiming && (
                    <span className={`timing-badge ${getTimingClass(order.currentTiming)}`}>
                      {order.currentTiming}
                    </span>
                  )}
                  {!order.currentTiming && <span />}
                  {getNextStage(order.stage, order.valueAddition) && (
                    <button
                      className="btn btn-sm btn-secondary"
                      onClick={e => { e.stopPropagation(); handleMoveStage(order) }}
                      style={{ padding: '4px 10px', fontSize: '11px' }}
                    >
                      Next &rarr;
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Completed / Shipped Orders */}
      {completedOrders.length > 0 && (
        <div className="completed-section">
          <div className="completed-section-title">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2"><path d="M22 11.08V12a10 10 0 11-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            Shipped Orders ({completedOrders.length})
          </div>
          <div className="completed-orders-grid">
            {completedOrders.map(order => (
              <div key={order.id} className="completed-order-card" onClick={() => navigate(`/orders/${order.id}`)}>
                <div className="kanban-card-title">{order.clientName}</div>
                <div className="kanban-card-subtitle">{order.styleNumber || order.styleName || '-'}</div>
                <div className="kanban-card-meta">
                  <span className="kanban-card-qty">Qty: {order.orderQuantity}</span>
                  {order.qcResults && (
                    <span style={{ fontSize: '11px', color: 'var(--success)' }}>
                      Passed: {order.qcResults.passed}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {orders.length === 0 && (
        <div className="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M3 9h18M3 15h18"/></svg>
          <h3>No orders yet</h3>
          <p>Create your first order to start tracking production.</p>
        </div>
      )}

      {showCreate && (
        <CreateOrderModal
          onClose={() => setShowCreate(false)}
          onSave={handleCreateOrder}
        />
      )}

      {transitionOrder && transitionNextStage && (
        <StageTransitionModal
          order={transitionOrder}
          nextStage={transitionNextStage}
          onConfirm={handleConfirmTransition}
          onClose={() => { setTransitionOrder(null); setTransitionNextStage(null) }}
        />
      )}
    </div>
  )
}
