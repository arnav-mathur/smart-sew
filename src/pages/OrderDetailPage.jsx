import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getOrders, saveOrders, ORDER_STAGES, getNextStage } from '../utils/storage'
import StageTransitionModal from '../components/StageTransitionModal.jsx'

export default function OrderDetailPage() {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const [orders, setOrders] = useState(getOrders())
  const order = orders.find(o => o.id === orderId)
  const [showTransition, setShowTransition] = useState(false)

  if (!order) {
    return (
      <div className="fade-in">
        <button className="btn btn-outline" onClick={() => navigate('/orders')}>&larr; Back to Orders</button>
        <div className="empty-state" style={{ marginTop: '40px' }}>
          <h3>Order not found</h3>
        </div>
      </div>
    )
  }

  const nextStage = getNextStage(order.stage, order.valueAddition)

  const handleConfirmTransition = (data) => {
    const allOrders = getOrders()
    const updated = allOrders.map(o => {
      if (o.id === order.id) {
        const ns = getNextStage(o.stage, o.valueAddition)
        return {
          ...o,
          stage: ns,
          currentTiming: data.timing,
          stageHistory: [...o.stageHistory, { stage: ns, timing: data.timing, timestamp: new Date().toISOString() }],
          qcResults: data.qcResults || o.qcResults,
        }
      }
      return o
    })
    saveOrders(updated)
    setOrders(updated)
    setShowTransition(false)
  }

  const getStageStatus = (stage) => {
    const currentIdx = ORDER_STAGES.indexOf(order.stage)
    const stageIdx = ORDER_STAGES.indexOf(stage)

    if (stage === 'Value Addition' && !order.valueAddition) return 'skipped'

    const completedStages = order.stageHistory.map(h => h.stage)
    if (completedStages.includes(stage) && stage !== order.stage) return 'completed'
    if (stage === order.stage) return 'current'
    if (stageIdx < currentIdx) return 'completed'
    return 'future'
  }

  const getStageTimingForStep = (stage) => {
    const entry = order.stageHistory.find(h => h.stage === stage)
    return entry?.timing || null
  }

  return (
    <div className="fade-in">
      <button className="btn btn-outline btn-sm" onClick={() => navigate('/orders')} style={{ marginBottom: '20px' }}>
        &larr; Back to Orders
      </button>

      <div className="card">
        <div className="card-body">
          {/* Header with images and info */}
          <div className="order-detail-header">
            <div className="order-images">
              <div className="order-image">
                {order.frontImage ? (
                  <img src={order.frontImage} alt="Front" />
                ) : (
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--mid-gray)" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                )}
              </div>
              <div className="order-image">
                {order.backImage ? (
                  <img src={order.backImage} alt="Back" />
                ) : (
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--mid-gray)" strokeWidth="1.5"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
                )}
              </div>
            </div>
            <div className="order-info-grid">
              <div className="order-info-item">
                <label>Client / Brand</label>
                <p>{order.clientName}</p>
              </div>
              <div className="order-info-item">
                <label>Style Number</label>
                <p>{order.styleNumber || '-'}</p>
              </div>
              <div className="order-info-item">
                <label>Order Quantity</label>
                <p>{order.orderQuantity}</p>
              </div>
              <div className="order-info-item">
                <label>Target Delivery</label>
                <p>{new Date(order.targetDeliveryDate).toLocaleDateString()}</p>
              </div>
              <div className="order-info-item">
                <label>Value Addition</label>
                <p>{order.valueAddition ? 'Yes' : 'No'}</p>
              </div>
              <div className="order-info-item">
                <label>Current Status</label>
                <p>
                  {order.stage}
                  {order.currentTiming && (
                    <span className={`timing-badge ${order.currentTiming.toLowerCase().replace(' ', '-')}`} style={{ marginLeft: '8px' }}>
                      {order.currentTiming}
                    </span>
                  )}
                </p>
              </div>
              {order.notes && (
                <div className="order-info-item" style={{ gridColumn: '1 / -1' }}>
                  <label>Notes</label>
                  <p>{order.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Stage Stepper */}
          <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--navy)', marginBottom: '8px' }}>Production Progress</h3>
          <div className="stage-stepper">
            {ORDER_STAGES.map((stage, i) => {
              const status = getStageStatus(stage)
              const timing = getStageTimingForStep(stage)

              return (
                <div key={stage} style={{ display: 'flex', alignItems: 'center', flex: i < ORDER_STAGES.length - 1 ? 1 : 'none' }}>
                  <div className="stage-step">
                    <div className={`stage-dot ${status}`}>
                      {status === 'completed' ? '\u2713' : status === 'skipped' ? '-' : (i + 1)}
                    </div>
                    <span className="stage-label">
                      {stage}
                      {timing && (
                        <span style={{ display: 'block', fontSize: '9px', marginTop: '2px' }} className={`timing-badge ${timing.toLowerCase().replace(' ', '-')}`}>
                          {timing}
                        </span>
                      )}
                    </span>
                  </div>
                  {i < ORDER_STAGES.length - 1 && (
                    <div className={`stage-connector ${status === 'completed' ? 'completed' : ''}`} />
                  )}
                </div>
              )
            })}
          </div>

          {/* Action Button */}
          {nextStage && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '16px' }}>
              <button className="btn btn-primary btn-lg" onClick={() => setShowTransition(true)}>
                Move to {nextStage} &rarr;
              </button>
            </div>
          )}

          {order.stage === 'Shipped' && (
            <div style={{ textAlign: 'center', marginTop: '16px', padding: '20px', background: '#DEF7E4', borderRadius: '12px' }}>
              <div style={{ fontSize: '24px', marginBottom: '8px' }}>Order Shipped!</div>
              {order.qcResults && (
                <div className="qc-results" style={{ maxWidth: '400px', margin: '12px auto 0' }}>
                  <div className="qc-result-box passed">
                    <label>Passed</label>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--success)' }}>{order.qcResults.passed}</div>
                  </div>
                  <div className="qc-result-box rework">
                    <label>Rework</label>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--warning)' }}>{order.qcResults.rework}</div>
                  </div>
                  <div className="qc-result-box unusable">
                    <label>Unusable</label>
                    <div style={{ fontSize: '20px', fontWeight: '700', color: 'var(--danger)' }}>{order.qcResults.unusable}</div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Fabric Rolls Used */}
          {order.fabricUsages && order.fabricUsages.length > 0 && (
            <div style={{ marginTop: '24px' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--navy)', marginBottom: '12px' }}>Fabric Rolls Used</h3>
              {order.fabricUsages.map((usage, i) => (
                <div key={i} className="fabric-usage-item">
                  <div className="fabric-info">
                    <strong>{usage.fabricName}</strong>
                    <br />
                    <small>Quantity used: {usage.quantity}</small>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Stage History */}
          <div style={{ marginTop: '24px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: '700', color: 'var(--navy)', marginBottom: '12px' }}>Stage History</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {order.stageHistory.map((entry, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '10px', background: 'var(--light-gray)', borderRadius: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--success)', flexShrink: 0 }} />
                  <div style={{ flex: 1 }}>
                    <strong style={{ fontSize: '13px', color: 'var(--navy)' }}>{entry.stage}</strong>
                    {entry.timing && (
                      <span className={`timing-badge ${entry.timing.toLowerCase().replace(' ', '-')}`} style={{ marginLeft: '8px' }}>
                        {entry.timing}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '12px', color: 'var(--brown)' }}>
                    {new Date(entry.timestamp).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {showTransition && nextStage && (
        <StageTransitionModal
          order={order}
          nextStage={nextStage}
          onConfirm={handleConfirmTransition}
          onClose={() => setShowTransition(false)}
        />
      )}
    </div>
  )
}
