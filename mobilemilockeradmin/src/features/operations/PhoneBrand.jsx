import { assetBase } from './fixtures.js'
import { Icon } from '../../shared/components.jsx'

function PhoneBrand({ brand: r }) {
  return r === 'Apple' ? (
    <Icon name={'Smartphone'} />
  ) : (
    <img
      className={'brand-logo'}
      src={assetBase + 'brands/' + r.toLowerCase() + '.svg'}
      alt={r}
    />
  )
}

export { PhoneBrand }
