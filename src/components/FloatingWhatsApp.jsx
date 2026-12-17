import { useSiteData } from '../context/SiteDataContext.jsx'

export default function FloatingWhatsApp() {
  const { getSetting, isLayoutEnabled } = useSiteData()
  if (!isLayoutEnabled('whatsapp-float')) return null
  const whatsappNumber = String(getSetting('whatsapp', '918882653043')).replace(/\D/g, '') || '918882653043'
  const introMessage = getSetting(
    'whatsappMessage',
    'Hello, I visited the Mobile EMI Locker website.\nI am interested in Mobile EMI Locker App Development Services.',
  )
  const message = [introMessage, '', 'Page URL: ' + window.location.href].join('\n')

  return (
    <a
      href={'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message)}
      id="whatsapp-float"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        src="/reference/site/images/stickyicon/whatsapp.png"
        alt="WhatsApp"
        style={{ width: 50, height: 50, borderRadius: '50%' }}
      />
    </a>
  )
}
