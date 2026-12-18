import Icon from '../Icon.jsx'
import { useSiteData } from '../../context/SiteDataContext.jsx'

export default function Header() {
  const { headerMenu, getSetting, isLayoutEnabled } = useSiteData()
  if (!isLayoutEnabled('site-header')) return null
  const logoSrc = getSetting('logo', '/reference/site/Mobile-EMI-Locker.svg')
  const logoAlt = getSetting('logoAlt', 'Mobile EMI Locker')
  const ctaText = getSetting('headerCtaText', 'Get a Call')
  const ctaUrl = getSetting('headerCtaUrl', '#aboutoption')

  const topItems = headerMenu.filter((item) => !item.parent)
  const companyItems = headerMenu.filter((item) => item.parent === 'Company')
  const policyItems = headerMenu.filter((item) => item.parent === 'Our Policy')
  const customGroups = Array.from(
    new Set(
      headerMenu
        .map((item) => item.parent)
        .filter((parent) => parent && parent !== 'Company' && parent !== 'Our Policy'),
    ),
  )

  return (
    <header
      className="nav-bg-b main-header navfix fixed-top menu-white"
      style={{ background: '#fff' }}
    >
      <div className="container-fluid m-pad">
        <div className="menu-header">
          <div className="dsk-logo">
            <a className="nav-brand" href="/">
              <img src={logoSrc} alt={logoAlt} className="mega-white-logo" />
              <img src={logoSrc} alt={logoAlt} className="mega-darks-logo" />
            </a>
          </div>
          <div className="custom-nav bottom-menu" role="navigation">
            <ul className="nav-list">
              {topItems.map((item) => (
                <li key={item.id || item.url + item.name}>
                  <a href={item.url} className="menu-links">
                    {item.name}
                  </a>
                </li>
              ))}
              {(companyItems.length > 0 || policyItems.length > 0) && (
                <li className="dropdown about-us">
                  <a
                    className="nav-link  menu-links"
                    href="#"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    Company
                  </a>
                  <ul className="dropdown-menu">
                    {companyItems.map((item) => (
                      <li key={item.id || item.url + item.name}>
                        <a className="dropdown-item" href={item.url}>
                          {item.name}
                        </a>
                      </li>
                    ))}
                    {policyItems.length > 0 && (
                      <li className="nav-item dropdown submenu2">
                        <a
                          className="dropdown-item"
                          href="#"
                          data-bs-toggle="dropdown"
                          aria-expanded="false"
                        >
                          Our Policy{' '}
                          <span style={{ position: 'absolute', right: '6px', top: '8px' }}>
                            <Icon name="sort-down" />
                          </span>
                        </a>
                        <ul className="dropdown-menu sbmnu">
                          {policyItems.map((item) => (
                            <li key={item.id || item.url + item.name}>
                              <a className="dropdown-item" href={item.url}>
                                {item.name}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </li>
                    )}
                  </ul>
                </li>
              )}
              {customGroups.map((group) => (
                <li className="dropdown about-us" key={group}>
                  <a
                    className="nav-link menu-links"
                    href="#"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    {group}
                  </a>
                  <ul className="dropdown-menu">
                    {headerMenu
                      .filter((item) => item.parent === group)
                      .map((item) => (
                        <li key={item.id || item.url + item.name}>
                          <a className="dropdown-item" href={item.url}>
                            {item.name}
                          </a>
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ul>
            <ul className="nav-list right-end-btn">
              <li className="hidemobile">
                <a
                  href={ctaUrl}
                  data-bs-toggle={ctaUrl.startsWith('#') ? 'offcanvas' : undefined}
                  className="bg-btn5 smllbtnn lnk"
                >
                  {ctaText}
                </a>
              </li>
              <li className="navm- hidedesktop hambergur">
                <a className="toggle d-none" />
                <a
                  className="toggle"
                  data-bs-toggle="offcanvas"
                  href="#moreoption"
                  role="button"
                  aria-label="More"
                  aria-controls="moreoption"
                >
                  <img src="/reference/site/images/more-icon.png" alt="" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </header>
  )
}
