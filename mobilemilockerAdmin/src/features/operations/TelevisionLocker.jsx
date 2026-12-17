import { Link } from 'react-router-dom'
import { Icon, PageHeading, Panel } from '../../shared/components.jsx'

function TelevisionLocker() {
  return (
    <>
      <PageHeading title={'Android TV Locker'} />
      <Panel className={'empty'}>
        <div className={'coming-icon'}>
          <Icon name={'Tv'} size={72} />
        </div>
        <span className={'pill'}>{'COMING SOON'}</span>
        <h1>{'A bigger screen. The same care.'}</h1>
        <p>
          {
            'Android TV Locker is on its way. We’ll share setup details when it’s ready.'
          }
        </p>
        <Link className={'btn'} to={'/qr'}>
          {'Back to QR Code'}
        </Link>
      </Panel>
    </>
  )
}

export { TelevisionLocker }
