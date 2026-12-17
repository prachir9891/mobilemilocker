import { useState } from 'react'
import { sendJson } from '../../shared/api.js'
import { Button, Field, Modal } from '../../shared/components.jsx'

export function RecordPayment({ onClose, onSave, payment }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const today = new Date().toLocaleDateString('en-CA', {
    timeZone: 'Asia/Kolkata',
  })

  async function save(event) {
    event.preventDefault()
    const { name, mobile, amount, date, device, settled } = Object.fromEntries(
      new FormData(event.currentTarget),
    )
    setSaving(true)
    setError('')
    try {
      const endpoint =
        '/api/collections/payments' +
        (payment ? '?id=' + encodeURIComponent(payment.id) : '')
      const { record } = await sendJson(endpoint, {
        name,
        mobile,
        amount: Number(amount),
        date,
        device,
        settled: settled === 'yes',
      })
      onSave(record)
    } catch (failure) {
      setError(failure.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      title={payment ? 'Edit payment' : 'Record payment'}
      onClose={onClose}
    >
      <form onSubmit={save}>
        <div className="web-report-fields">
          <Field
            required
            label="Customer name"
            name="name"
            defaultValue={payment?.name}
          />
          <Field
            label="Mobile number"
            name="mobile"
            type="tel"
            defaultValue={payment?.mobile}
          />
          <Field
            required
            label="Amount (₹)"
            name="amount"
            type="number"
            min="0.01"
            step="0.01"
            defaultValue={payment?.amount}
          />
          <Field
            required
            label="Payment date"
            name="date"
            type="date"
            defaultValue={payment?.date || today}
          />
          <label className="field">
            <span>Phone type</span>
            <select name="device" defaultValue={payment?.device || 'Android'}>
              <option>Android</option>
              <option>iPhone</option>
            </select>
          </label>
          <label className="field">
            <span>Settlement</span>
            <select
              name="settled"
              defaultValue={payment?.settled ? 'yes' : 'no'}
            >
              <option value="no">Pending</option>
              <option value="yes">Settled</option>
            </select>
          </label>
        </div>
        {error && (
          <p className="notice" role="alert">
            {error}
          </p>
        )}
        <Button type="submit" icon="Save" disabled={saving}>
          {saving ? 'Saving…' : 'Save payment'}
        </Button>
      </form>
    </Modal>
  )
}
