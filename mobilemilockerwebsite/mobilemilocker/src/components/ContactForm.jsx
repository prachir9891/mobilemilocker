import { useRef, useState } from 'react'
import { parseLines, siteApiUrl, useSiteData } from '../context/SiteDataContext.jsx'

const defaultRequirements = [
  'All in one Sales CRM',
  'Property Sales',
  'Collage & School Sales CRM',
  'Hospital Management CRM',
  'Ed-Tech Management CRM',
  'HRMS ERP',
  'Custom CRM Development',
  'Partnership Opportunities',
  'Others',
]

const budgets = ['Rs. 50,000', 'Rs. 50,000 - Rs. 100,000', 'Rs. 100,000 - Rs. 200,000', 'Rs. 200,000 +']

function ContactField({ name, label, type, icon, autoComplete, maxLength }) {
  return (
    <div className="mb-2">
      <div className="position-relative d-flex align-items-center bg-input-box">
        <i className={'contact-icons fas ' + icon} aria-hidden="true" />
        <input
          type={type}
          className="form-control"
          name={name}
          placeholder={label}
          aria-label={label}
          autoComplete={autoComplete}
          maxLength={maxLength}
          required
        />
      </div>
    </div>
  )
}

function ContactSelect({ name, placeholder, options }) {
  return (
    <div className="mb-2">
      <select className="form-select" name={name} aria-label={placeholder} defaultValue="" required>
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  )
}

export default function ContactForm() {
  const { getSetting } = useSiteData()
  const configuredRequirements = parseLines(getSetting('inquiryRequirements', ''))
  const requirements = configuredRequirements.length ? configuredRequirements : defaultRequirements
  const [status, setStatus] = useState({ pending: false, message: '', error: false })
  const attempt = useRef(null)
  const pending = useRef(false)

  async function submit(event) {
    event.preventDefault()
    if (pending.current) return
    const form = event.currentTarget
    const payload = Object.fromEntries(new FormData(form))
    const fingerprint = JSON.stringify(payload)
    if (attempt.current?.fingerprint !== fingerprint) {
      attempt.current = { id: crypto.randomUUID(), fingerprint }
    }

    pending.current = true
    setStatus({ pending: true, message: '', error: false })
    try {
      const response = await fetch(siteApiUrl('/api/inquiries'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...payload, id: attempt.current.id, page: window.location.pathname }),
        signal: AbortSignal.timeout(15_000),
      })
      const data = await response.json().catch(() => ({}))
      if (response.ok && data?.ok) {
        form.reset()
        attempt.current = null
      }
      setStatus({ pending: false, message: data.message || data.error || 'The inquiry could not be submitted.', error: !response.ok || !data?.ok })
    } catch {
      setStatus({
        pending: false,
        message: 'The inquiry could not be submitted. Please try again.',
        error: true,
      })
    } finally {
      pending.current = false
    }
  }

  return (
    <form id="contactForm" className="mb-5" onSubmit={submit} aria-busy={status.pending}>
      <ContactField
        name="name"
        label="Enter name"
        type="text"
        icon="fa-user"
        autoComplete="name"
        maxLength={120}
      />
      <ContactField
        name="number"
        label="Enter Number"
        type="tel"
        icon="fa-phone-alt"
        autoComplete="tel"
        maxLength={32}
      />
      <ContactField
        name="email"
        label="Enter Email"
        type="email"
        icon="fa-envelope"
        autoComplete="email"
        maxLength={254}
      />
      <ContactSelect name="requirement" placeholder="Select Requirement" options={requirements} />
      <ContactSelect name="budget" placeholder="Your Budget Range" options={budgets} />
      <div className="mb-2">
        <textarea
          className="form-control"
          rows={5}
          name="message"
          placeholder="Enter Your Message"
          aria-label="Enter Your Message"
          maxLength={4000}
          required
        />
      </div>
      <div hidden>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className="btn btn-primary submitbtnoff" disabled={status.pending}>
        {status.pending ? 'Submitting…' : 'Submit'}
      </button>
      <p
        className={status.error ? 'mt-2 text-danger' : 'mt-2 text-success'}
        role={status.error ? 'alert' : 'status'}
        hidden={!status.message}
      >
        {status.message}
      </p>
    </form>
  )
}
