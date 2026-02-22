import { useState } from 'react'
import { TIMING_OPTIONS } from '../utils/storage'

export default function StageTransitionModal({ order, nextStage, onConfirm, onClose }) {
  const [timing, setTiming] = useState('On Time')

  // QC -> Shipped transition
  const isQCtoShipped = order.stage === 'QC' && nextStage === 'Shipped'
  const [passed, setPassed] = useState(order.orderQuantity)
  const [rework, setRework] = useState(0)
  const [unusable, setUnusable] = useState(0)

  const handleSubmit = () => {
    const data = {
      timing,
      qcResults: isQCtoShipped ? {
        passed: parseInt(passed) || 0,
        rework: parseInt(rework) || 0,
        unusable: parseInt(unusable) || 0,
      } : null,
    }
    onConfirm(data)
  }

  const total = (parseInt(passed) || 0) + (parseInt(rework) || 0) + (parseInt(unusable) || 0)
  const qcValid = !isQCtoShipped || total === order.orderQuantity

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Move to {nextStage}</h2>
          <button className="modal-close" onClick={onClose}>&times;</button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: '14px', color: 'var(--brown)', marginBottom: '16px' }}>
            Moving <strong>{order.clientName} - {order.styleNumber || order.styleName || 'Order'}</strong> from <strong>{order.stage}</strong> to <strong>{nextStage}</strong>
          </p>

          <div className="form-group">
            <label className="form-label">Is this transition...</label>
            <div className="radio-group">
              {TIMING_OPTIONS.map(opt => (
                <label
                  key={opt}
                  className={`radio-option ${timing === opt ? 'selected' : ''}`}
                  onClick={() => setTiming(opt)}
                >
                  <input type="radio" checked={timing === opt} readOnly />
                  {opt === 'On Time' ? '\u2705 ' : opt === 'Early' ? '\u26A1 ' : '\u26A0\uFE0F '}{opt}
                </label>
              ))}
            </div>
          </div>

          {isQCtoShipped && (
            <>
              <div className="form-group" style={{ marginTop: '16px' }}>
                <label className="form-label">QC Results (Total order: {order.orderQuantity})</label>
                <div className="qc-results">
                  <div className="qc-result-box passed">
                    <label>Passed</label>
                    <input
                      type="number"
                      value={passed}
                      onChange={e => setPassed(e.target.value)}
                      min="0"
                      max={order.orderQuantity}
                    />
                  </div>
                  <div className="qc-result-box rework">
                    <label>Rework</label>
                    <input
                      type="number"
                      value={rework}
                      onChange={e => setRework(e.target.value)}
                      min="0"
                      max={order.orderQuantity}
                    />
                  </div>
                  <div className="qc-result-box unusable">
                    <label>Unusable</label>
                    <input
                      type="number"
                      value={unusable}
                      onChange={e => setUnusable(e.target.value)}
                      min="0"
                      max={order.orderQuantity}
                    />
                  </div>
                </div>
                {!qcValid && (
                  <p style={{ color: 'var(--danger)', fontSize: '13px', marginTop: '8px' }}>
                    Total ({total}) must equal order quantity ({order.orderQuantity})
                  </p>
                )}
              </div>
            </>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSubmit} disabled={!qcValid}>
            Confirm Transition
          </button>
        </div>
      </div>
    </div>
  )
}
