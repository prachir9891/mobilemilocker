import { submitWorkspaceRecord } from '../../shared/api.js'
import * as React from 'react'
import { useParams, Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { enrollmentTypes, n1, createInstallmentSchedule } from './fixtures.js'
import {
  useWorkspace,
  Icon,
  Button,
  Field,
  PageHeading,
  Panel,
} from '../../shared/components.jsx'
import { DocumentUpload } from './DocumentUpload.jsx'
import { SignaturePad } from './SignaturePad.jsx'

function Enrollment() {
  const { type: r } = useParams(),
    [d, h] = React.useState(0),
    [s, k] = React.useState({
      name: '',
      mobile: '',
      email: '',
      address: '',
      price: '',
      down: '',
      months: 6,
      date: new Date(
        new Date().getFullYear(),
        new Date().getMonth() + 1,
        new Date().getDate(),
      ).toLocaleDateString('en-CA'),
    }),
    [f, x] = React.useState(''),
    [M, p] = React.useState(!1),
    { notify: v } = useWorkspace(),
    m = [
      'Customer Details',
      'Documents',
      'References',
      'Digital Signature',
      'Payment Plan',
      'eMandate',
      'eMandate QR',
    ],
    y = (j, S) =>
      k((E) => ({
        ...E,
        [j]: S,
      })),
    L = createInstallmentSchedule(s.price, s.down, s.months, s.date),
    w = React.useRef('draft-' + Date.now())
  function z(j) {
    if ((j.preventDefault(), document.activeElement?.blur(), d === 3 && !f)) {
      v('Add a signature or choose Skip.')
      return
    }
    if (d === 4 && Number(s.down) >= Number(s.price)) {
      v('Down payment must be less than the phone price.')
      return
    }
    h((S) => Math.min(S + 1, 6))
  }
  return (
    <>
      <Link className={'back'} to={'/qr'}>
        <Icon name={'ArrowLeft'} />
        {'QR Code'}
      </Link>
      <PageHeading
        title={enrollmentTypes[+r] || 'Customer enrollment'}
        showEyebrow={!1}
      />
      <div className={'enrollment'}>
        <aside className={'steps'}>
          {m.map((j, S) => (
            <button
              disabled={S > d}
              className={S === d ? 'current' : S < d ? 'done' : ''}
              onClick={() => h(S)}
              key={j}
            >
              <Icon
                name={
                  S < d
                    ? 'CircleCheck'
                    : [
                        'UserRound',
                        'Files',
                        'Users',
                        'PenLine',
                        'Wallet',
                        'ShieldCheck',
                        'QrCode',
                      ][S]
                }
              />
              {j}
            </button>
          ))}
        </aside>
        <Panel>
          <div className={'form-heading'}>
            <span className={'setup-icon gradient-' + (d % 6)}>
              <Icon
                name={
                  [
                    'UserRound',
                    'Files',
                    'Users',
                    'PenLine',
                    'Wallet',
                    'ShieldCheck',
                    'QrCode',
                  ][d]
                }
                size={28}
              />
            </span>
            <div>
              <h2>{m[d]}</h2>
              <p>
                {d > 0 && d < 4
                  ? 'Optional · you can complete this later'
                  : 'Keep the customer details accurate and up to date.'}
              </p>
            </div>
          </div>
          <div className={'progress'}>
            <span
              style={{
                width: ((d + 1) / 7) * 100 + '%',
              }}
            />
          </div>
          <form onSubmit={z}>
            {d === 0 ? (
              <div className={'form-grid'}>
                <Field
                  label={'Customer full name'}
                  required={!0}
                  value={s.name}
                  onChange={(j) => y('name', j.target.value)}
                />
                <Field
                  label={'Mobile number'}
                  required={!0}
                  inputMode={'numeric'}
                  pattern={'[0-9]{10}'}
                  maxLength={10}
                  value={s.mobile}
                  onChange={(j) => y('mobile', j.target.value)}
                />
                <Field
                  label={'Email ID (optional)'}
                  type={'email'}
                  value={s.email}
                  onChange={(j) => y('email', j.target.value)}
                />
                <label className={'field'}>
                  <span>{'Address'}</span>
                  <textarea
                    required={!0}
                    value={s.address}
                    onChange={(j) => y('address', j.target.value)}
                  />
                </label>
              </div>
            ) : d === 1 ? (
              <div className={'upload-grid'}>
                {[
                  'Customer Photo',
                  'Customer Bill',
                  'Phone Box Photo',
                  'Aadhaar Card Front',
                  'Aadhaar Card Back',
                ].map((j) => (
                  <DocumentUpload
                    label={j}
                    storageKey={w.current + j}
                    key={j}
                  />
                ))}
              </div>
            ) : d === 2 ? (
              <div className={'form-grid'}>
                {[1, 2].map((j) => (
                  <section className={'reference'} key={j}>
                    <h3>
                      {'Reference '}
                      {j === 1 ? '01' : '02'}
                    </h3>
                    <Field
                      label={'Name'}
                      value={s['refname' + j] || ''}
                      required={!!(s['refmobile' + j] || s['relation' + j])}
                      onChange={(S) => y('refname' + j, S.target.value)}
                    />
                    <Field
                      label={'Mobile number'}
                      inputMode={'numeric'}
                      pattern={'[0-9]{10}'}
                      value={s['refmobile' + j] || ''}
                      required={!!(s['refname' + j] || s['relation' + j])}
                      onChange={(S) => y('refmobile' + j, S.target.value)}
                    />
                    <label className={'field'}>
                      <span>{'Relationship'}</span>
                      <select
                        required={!!(s['refname' + j] || s['refmobile' + j])}
                        value={s['relation' + j] || ''}
                        onChange={(S) => y('relation' + j, S.target.value)}
                      >
                        <option value={''}>{'Select relationship'}</option>
                        {[
                          'Mother',
                          'Father',
                          'Spouse',
                          'Sibling',
                          'Friend',
                          'Other',
                        ].map((S) => (
                          <option key={S}>{S}</option>
                        ))}
                      </select>
                    </label>
                  </section>
                ))}
              </div>
            ) : d === 3 ? (
              <>
                <p>{'Ask the customer to sign in the area below.'}</p>
                <SignaturePad onChange={x} />
              </>
            ) : d === 4 ? (
              <>
                <div className={'form-grid'}>
                  <Field
                    label={'Phone price (₹)'}
                    required={!0}
                    type={'number'}
                    min={'1'}
                    max={'99999999'}
                    step={'0.01'}
                    value={s.price}
                    onChange={(j) => y('price', j.target.value)}
                  />
                  <Field
                    label={'Down payment (₹)'}
                    type={'number'}
                    min={'0'}
                    step={'0.01'}
                    value={s.down}
                    onChange={(j) => y('down', j.target.value)}
                  />
                  <Field
                    label={'First EMI date'}
                    type={'date'}
                    required={!0}
                    value={s.date}
                    min={new Date().toLocaleDateString('en-CA')}
                    onChange={(j) => y('date', j.target.value)}
                  />
                  <div className={'field'}>
                    <span>{'EMI tenure'}</span>
                    <div className={'chips'}>
                      {[3, 6, 9, 12].map((j) => (
                        <button
                          type={'button'}
                          className={s.months === j ? 'selected' : ''}
                          onClick={() => y('months', j)}
                          key={j}
                        >
                          {j}
                          {' months'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                {L.length > 0 && (
                  <div className={'schedule'}>
                    <h3>{'EMI Schedule'}</h3>
                    <p>
                      {'Financed amount: '}
                      {n1(Number(s.price) - Number(s.down))}
                    </p>
                    <small>
                      {
                        'Equal installments. No interest or fees added in this preview.'
                      }
                    </small>
                    {L.map((j) => (
                      <div className={'schedule-row'} key={j.date}>
                        <span>
                          <Icon name={'CalendarDays'} size={18} />
                          {j.date}
                        </span>
                        <strong>{n1(j.amount)}</strong>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : d === 5 ? (
              <>
                <div className={'notice'}>
                  <Icon name={'ShieldCheck'} />
                  {
                    'eMandate service is not connected. No automatic debit will be created.'
                  }
                </div>
                <dl>
                  <dt>{'Customer'}</dt>
                  <dd>{s.name}</dd>
                  <dt>{'Mobile'}</dt>
                  <dd>{s.mobile}</dd>
                  <dt>{'Financed amount'}</dt>
                  <dd>{n1(Number(s.price) - Number(s.down))}</dd>
                  <dt>{'Tenure'}</dt>
                  <dd>
                    {s.months}
                    {' months'}
                  </dd>
                </dl>
              </>
            ) : (
              <>
                <p className={'notice'}>
                  {
                    'Preview QR codes only. These codes do not register an eMandate or activate a locker.'
                  }
                </p>
                <div className={'qr-pair'}>
                  {[1, 2].map((j) => (
                    <div key={j}>
                      <QRCodeSVG
                        value={'EMICARE-DEMO-QR' + j + '-' + w.current}
                        size={150}
                      />
                      <h3>
                        {'QR '}
                        {j}
                      </h3>
                    </div>
                  ))}
                </div>
                {M && (
                  <p className={'success'}>
                    {'Customer draft saved to the workspace.'}
                  </p>
                )}
              </>
            )}
            <div className={'form-actions'}>
              {d > 0 && (
                <Button
                  type={'button'}
                  kind={'secondary'}
                  onClick={() => h(d - 1)}
                  icon={'ArrowLeft'}
                >
                  {'Back'}
                </Button>
              )}
              <span className={'grow'} />
              {d > 0 && d < 4 && (
                <Button type={'button'} kind={'ghost'} onClick={() => h(d + 1)}>
                  {'Skip'}
                </Button>
              )}
              {d < 6 ? (
                <Button icon={'ArrowRight'}>{'Continue'}</Button>
              ) : (
                <Button
                  type={'button'}
                  icon={'Save'}
                  onClick={async () => {
                    try {
                      await submitWorkspaceRecord('enrollments', {
                        ...s,
                        draftId: w.current,
                        signature: f || '',
                        type: enrollmentTypes[+r],
                        status: 'draft',
                      })
                      p(!0)
                      v('Customer enrollment draft saved to MongoDB.')
                    } catch {
                      v('Could not save the draft. Please try again.')
                    }
                  }}
                  disabled={M}
                >
                  {M ? 'Draft saved' : 'Save customer draft'}
                </Button>
              )}
            </div>
          </form>
        </Panel>
      </div>
    </>
  )
}

export { Enrollment }
