import { AdminRecordList } from '../admin/AdminRecords.jsx'
import { Link } from 'react-router-dom'
import { enrollmentTypes, kR } from './fixtures.js'
import { Icon, PageHeading } from '../../shared/components.jsx'

function QrOptions() {
  return (
    <>
      <PageHeading title={'QR Code'} showEyebrow={!1} />
      <div className={'setup-grid'}>
        {enrollmentTypes.map((r, d) => (
          <Link
            to={
              d === 4
                ? '/imei/dlc'
                : d === 5
                  ? '/imei/zte'
                  : d === 6
                    ? '/tv'
                    : '/enroll/' + d
            }
            className={'setup-card pastel-' + (d % 6)}
            key={r}
          >
            <div className={'row between'}>
              <span className={'setup-icon gradient-' + (d % 6)}>
                <Icon name={kR[d]} size={29} />
              </span>
              <Icon name={'ArrowUpRight'} />
            </div>
            <h3>{r}</h3>
            <small>
              {
                [
                  'Set up a new Android device',
                  'Enroll an existing Android phone',
                  'Connect using Wi-Fi',
                  'Set up with a cable',
                  'Enroll with a Google Super Key',
                  'Set up using a Google ZTE Key',
                  'Android TV management',
                  'Set up an Apple iPhone',
                ][d]
              }
            </small>
          </Link>
        ))}
      </div>
      <Link className={'cibil-banner'} to={'/cibil'}>
        <span className={'setup-icon'}>
          <Icon name={'Gauge'} size={34} />
        </span>
        <div>
          <h2>{'Check CIBIL Score'}</h2>
          <p>{'A smarter start to every customer relationship'}</p>
        </div>
        <Icon name={'ArrowRight'} size={28} />
      </Link>
      <AdminRecordList moduleKey="retailer-imei" />
    </>
  )
}

export { QrOptions }
