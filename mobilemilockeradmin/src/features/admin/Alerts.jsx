import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { requestJson, sendJson } from '../../shared/api.js'
import { Icon } from '../../shared/components.jsx'
export function Alerts() {
  const [data, setData] = useState({ records: [], unread: 0 }), [open, setOpen] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const refresh = () => requestJson('/api/alerts', { signal: controller.signal }).then(setData).catch(() => {})
    refresh()
    const timer = setInterval(refresh, 15000)
    return () => { controller.abort(); clearInterval(timer) }
  }, [])
  return <div className="admin-alerts"><button type="button" className="iconbtn" title="Notifications" aria-label={'Notifications, ' + data.unread + ' unread'} aria-expanded={open} onClick={() => setOpen(value => !value)}><Icon name="Bell" aria-hidden="true" />{data.unread > 0 && <b>{data.unread}</b>}</button>{open && <section className="admin-alerts-menu"><h2>Notifications</h2>{data.records.length ? data.records.map(item => <p key={item.id}><Link to={item.href} onClick={() => setOpen(false)}>{item.message}</Link></p>) : <p>No new enquiries.</p>}<button className="btn" onClick={async () => { try { await sendJson('/api/alerts', { ids: data.records.map(item => item.id) }); setData(previous => ({ ...previous, unread: 0 })) } catch {} }}>Mark all read</button></section>}</div>
}
