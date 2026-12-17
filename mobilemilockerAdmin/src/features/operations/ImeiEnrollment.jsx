import { submitWorkspaceRecord } from '../../shared/api.js'
import { loadScanner } from '../../shared/scanner.js'
import * as React from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  useWorkspace,
  Icon,
  Button,
  Field,
  PageHeading,
  Panel,
  Modal,
} from '../../shared/components.jsx'

function ImeiEnrollment() {
  const { type: r } = useParams(),
    [d, h] = React.useState(''),
    [s, k] = React.useState(''),
    [f, x] = React.useState(0),
    [M, p] = React.useState(''),
    v = React.useRef(),
    { notify: m } = useWorkspace()
  return (
    React.useEffect(() => {
      if (!f) return
      let y,
        L = !1
      return (
        loadScanner().then(async ({ BrowserMultiFormatReader: w }) => {
          try {
            ;((y = await new w().decodeFromVideoDevice(
              void 0,
              v.current,
              (j) => {
                if (j) {
                  const S = j
                    .getText()
                    .replace(/[\s-]/g, '')
                    .match(/(?:^|\D)(\d{15})(?:$|\D)/)?.[1]
                  S && ((f === 1 ? h : k)(S), x(0))
                }
              },
            )),
              L && y.stop())
          } catch {
            ;(p('Camera unavailable. Please enter the IMEI manually.'), x(0))
          }
        }),
        () => {
          ;((L = !0), y?.stop())
        }
      )
    }, [f]),
    (
      <>
        <Link className={'back'} to={'/qr'}>
          <Icon name={'ArrowLeft'} />
          {'QR Code'}
        </Link>
        <PageHeading
          title={'Google ' + (r === 'zte' ? 'ZTE Key' : 'DLC Super Key')}
          showEyebrow={!1}
        />
        <Panel className={'narrow'}>
          <span className={'setup-icon gradient-0'}>
            <Icon name={'ScanBarcode'} size={30} />
          </span>
          <h2>{'Android Phone IMEI'}</h2>
          <p>{'Type the IMEI numbers or scan the barcode on the phone box.'}</p>
          <form
            onSubmit={async (y) => {
              if ((y.preventDefault(), d === s)) {
                p('IMEI 1 and IMEI 2 must be different.')
                return
              }
              try {
                await submitWorkspaceRecord('imei-drafts', {
                  type: r,
                  firstImei: d,
                  secondImei: s,
                  status: 'draft',
                })
                m('IMEI draft saved to MongoDB.')
              } catch (error) {
                m(error.message)
              }
            }}
          >
            {[
              [d, h, 1],
              [s, k, 2],
            ].map(([y, L, w]) => (
              <div className={'imei-field'} key={w}>
                <Field
                  label={'IMEI ' + w}
                  value={y}
                  onChange={(z) => L(z.target.value.replace(/\D/g, ''))}
                  pattern={'[0-9]{15}'}
                  maxLength={15}
                  inputMode={'numeric'}
                  required={!0}
                  placeholder={'Enter 15-digit IMEI'}
                />
                <Button
                  type={'button'}
                  kind={'secondary'}
                  icon={'ScanBarcode'}
                  aria-label={'Scan IMEI ' + w}
                  onClick={() => {
                    ;(p(''), x(w))
                  }}
                />
              </div>
            ))}
            {M && (
              <p role={'alert'} className={'notice'}>
                {M}
              </p>
            )}
            <Button kind={'wide'} icon={'ArrowRight'}>
              {'Submit IMEI'}
            </Button>
          </form>
          <p className={'muted'}>
            {
              'For supported Android devices only. No key is activated in this preview.'
            }
          </p>
        </Panel>
        {f > 0 && (
          <Modal title={'Scan IMEI ' + f} onClose={() => x(0)}>
            <video
              ref={v}
              className={'scanner'}
              autoPlay={!0}
              playsInline={!0}
              muted={!0}
            />
            <p>{'Position the barcode inside the camera view.'}</p>
          </Modal>
        )}
      </>
    )
  )
}

export { ImeiEnrollment }
