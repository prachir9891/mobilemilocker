import Icon from '../Icon.jsx'
import ContactForm from '../ContactForm.jsx'
import FloatingWhatsApp from '../FloatingWhatsApp.jsx'
import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function Footer() {
  const { footerMenu, getSetting, isLayoutEnabled } = useSiteData()
  if (!isLayoutEnabled('site-footer')) return <FloatingWhatsApp />

  const desktopLinks = footerMenu.filter((item) => !item.parent)
  const mobileGroups = ['Mobile Ecosystem', 'Mobile Company', 'Mobile Policy']
  const extraMobileGroups = Array.from(
    new Set(
      footerMenu
        .map((item) => item.parent)
        .filter((parent) => parent && !mobileGroups.includes(parent)),
    ),
  )
  const allMobileGroups = [...mobileGroups, ...extraMobileGroups]

  const founderImage = getSetting('founderImage', '/reference/site/images/Aditya-Gupta-Noida-photo.webp')
  const founderName = getSetting('founderName', 'Aditya Gupta - Founder & CEO')
  const copyrightText = getSetting(
    'copyrightText',
    'Copyright © 2026 Mobile EMI Locker - All Rights Reserved.',
  )
  const mobileCopyrightText = getSetting(
    'mobileCopyrightText',
    'Copyright © 2026 Mobile EMI Locker',
  )

  return (
    <>
      <div className="phonefooter">
        <div
          className="offcanvas offcanvas-start premium-mobile-menu"
          tabIndex="-1"
          id="moreoption"
          aria-label="More"
        >
          <div className="offcanvas-header premium-menu-header">
            <h5 className="offcanvas-title" />
            <button
              type="button"
              className="premium-close-btn"
              data-bs-dismiss="offcanvas"
              aria-label="Close"
            >
              <Icon name="times" />
            </button>
          </div>
          <div className="offcanvas-body premium-menu-body">
            <div className="profile-box text-center">
              <img src={founderImage} alt={founderName} />
              <h5>{founderName}</h5>
            </div>
            <div className="collapse navbar-collapse show phoneurlbox">
              {allMobileGroups.map((group) => {
                const items = footerMenu.filter((item) => item.parent === group)
                if (!items.length) return null
                return (
                  <ul className="navbar-nav me-auto mb-3 mb-lg-0" key={group}>
                    {items.map((item) => (
                      <li className="nav-item" key={item.id || item.url + item.name}>
                        <a
                          className="nav-link"
                          data-bs-toggle={item.url?.startsWith('#') ? 'offcanvas' : undefined}
                          href={item.url}
                        >
                          <div>
                            <span>{item.name}</span>
                          </div>
                          <Icon name="angle-right" className="arrow-fa" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )
              })}
            </div>
            <div className="copyrightfooter">
              <span>{mobileCopyrightText}</span>
            </div>
          </div>
        </div>
        <div
          className="offcanvas offcanvas-start"
          tabIndex="-1"
          id="aboutoption"
          aria-label="Contact Us"
        >
          <div className="offcanvas-header">
            <h5 className="offcanvas-title" />
            <button
              type="button"
              className="btn-close text-reset"
              data-bs-dismiss="offcanvas"
              aria-label="Close"
            />
          </div>
          <div className="offcanvas-body">
            <h2>Contact Us</h2>
            <div className="collapse navbar-collapse show phoneurlbox" style={{ paddingTop: '20px' }}>
              <ContactForm />
            </div>
            <div className="copyrightfooter">
              <span>{mobileCopyrightText}</span>
            </div>
          </div>
        </div>
        <ul>
          <li>
            <a href="/">
              <img src="/reference/site/images/home-icon.png" alt="" />
              <p style={{ fontSize: '10px' }}>Home</p>
            </a>
          </li>
          <li>
            <a href="/mobile-emi-locker-app-development">
              <img src="/reference/site/images/it-service-icon.png" alt="IT Services" />
              <p style={{ fontSize: '10px' }}>EMI Locker</p>
            </a>
          </li>
          <li>
            <a href="/pricing">
              <img src="/reference/site/images/Solution-icon.png" alt="IT Solution" />
              <p style={{ fontSize: '10px' }}>Pricing</p>
            </a>
          </li>
          <li>
            <a href="/about-us">
              <img src="/reference/site/images/about-icon.png" alt="" />
              <p style={{ fontSize: '10px' }}>About Us</p>
            </a>
          </li>
          <li>
            <a data-bs-toggle="offcanvas" href="#aboutoption" role="button" aria-controls="aboutoption">
              <img src="/reference/site/images/contact-icon.png" alt="" />
              <p style={{ fontSize: '10px' }}>Contact</p>
            </a>
          </li>
          <li>
            <a data-bs-toggle="offcanvas" href="#moreoption" role="button" aria-controls="moreoption">
              <img src="/reference/site/images/more-icon.png" alt="" />
              <p style={{ fontSize: '10px' }}>More</p>
            </a>
          </li>
        </ul>
      </div>
      <footer className="laptop-footer">
        <div className="footer-brands">
          <div className="container">
            <div className="row mart30 justify-content-center">
              <div className="col-sm-12 col-lg-12 ritbrd py-lg-0 py-4">
                <div className="Copyright cr">
                  <p>
                    <b>
                      {copyrightText}{' '}
                      {desktopLinks.map((item, idx) => (
                        <span key={item.id || item.url + item.name}>
                          {idx > 0 ? ' | ' : ''}
                          <a
                            href={item.url}
                            target={item.url?.startsWith('/') ? '_blank' : undefined}
                            rel={item.url?.startsWith('/') ? 'noopener' : undefined}
                          >
                            {item.name}
                          </a>
                        </span>
                      ))}
                    </b>
                  </p>
                  <b></b>
                </div>
                <b></b>
              </div>
              <b></b>
            </div>
            <b></b>
          </div>
          <b></b>
        </div>
        <b></b>
      </footer>
      <FloatingWhatsApp />
    </>
  )
}
