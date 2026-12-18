import Icon from '../Icon.jsx'
import WhyChooseUsStats from './WhyChooseUsStats.jsx'

export default function BusinessCaseStudiesWhyChooseUs() {
  return (
    <>
      <section id="why-choose-us" className="wcu" aria-label="Why Choose Us">
        <div className="wcu-orbs" aria-hidden="true">
          <span className="orb o1" />
          <span className="orb o2" />
          <span className="orb o3" />
          <span className="orb o4" />
        </div>
        <div className="wcu-wrap">
          <header className="wcu-head">
            <h2 className="wcu-title">
              Why Choose <span>Devolyt</span> for <span className="alt">Mobile EMI Locker</span>
            </h2>
            <p className="wcu-sub">
              Devolyt Technologies Private Limited builds <b>custom Mobile EMI Locker App Development</b>{' '}
              solutions designed for real EMI recovery operations—Distributor, Retailer &amp; Customer
              Apps with a powerful Super Admin Panel. Led by <b>Aditya Gupta (Founder &amp; CEO)</b>, our
              platforms focus on recovery‑first locking, running phone activation, IMEI binding, secure
              integrations, and scalable architecture so EMI and lending brands can launch faster and
              grow with confidence.
            </p>
          </header>
          <WhyChooseUsStats />
          <div className="wcu-grid">
            <div className="wcu-media" aria-hidden="true">
              <div className="wcu-frame">
                <img src="/reference/site/images/why-choose-us.webp" alt="" loading="lazy" />
              </div>
            </div>
            <div className="wcu-content">
              <div className="wcu-right">
                <div className="wcu-right-left">
                  <ul className="wcu-feature-grid" aria-label="Why Choose Us highlights">
                    <li>
                      <Icon name="shield-alt" /> Recovery-First Locking : Lock / Unlock Control
                    </li>
                    <li>
                      <Icon name="bolt" /> Fast Deployment : Ready Modules &amp; Quick Go-Live
                    </li>
                    <li>
                      <Icon name="crown" /> Fully Custom Build : Your Brand, Your Process
                    </li>
                    <li>
                      <Icon name="chart-line" /> Dashboard &amp; Reports : Collections &amp; EMI Insights
                    </li>
                    <li>
                      <Icon name="mobile-alt" /> Running Phone Activation : No Reset Required
                    </li>
                    <li>
                      <Icon name="lock" /> Secure Integrations : ZTE, eMandate &amp; IMEI Binding
                    </li>
                    <li>
                      <Icon name="user-shield" /> Retailer-Level Control : Device &amp; EMI Management
                    </li>
                    <li>
                      <Icon name="bell" /> Auto EMI Reminders : SMS / App Notifications
                    </li>
                    <li>
                      <Icon name="users-cog" /> Role-Based Access : Admin, Distributor &amp; Retailer
                    </li>
                    <li>
                      <Icon name="layer-group" /> Scalable Architecture : Multi-Branch Ready
                    </li>
                    <li>
                      <i className="fas fa-shield-virus" /> High Security : Encrypted APIs &amp; Data
                      Protection
                    </li>
                    <li>
                      <Icon name="headset" /> Post-Launch Support : 1-Year Maintenance Included
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
