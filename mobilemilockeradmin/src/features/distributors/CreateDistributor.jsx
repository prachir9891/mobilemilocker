import * as React from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowUpRight,
  Building2,
  CircleAlert,
  CircleCheck,
  CloudUpload,
  ExternalLink,
  EyeOff,
  Eye,
  Facebook,
  FileText,
  Globe,
  Instagram,
  Linkedin,
  LoaderCircle,
  LockKeyhole,
  Mail,
  MapPin,
  Phone,
  UserPlus,
  Users,
  Youtube,
} from '../../shared/icons.js'
import {
  distributorDocuments,
  sI,
  distributorRequest,
  profilePhotoUrl,
} from './distributorData.js'

function DistributorFormSection({
  icon: r,
  number: d,
  title: h,
  description: s,
  children: k,
  className: f = '',
}) {
  return (
    <section className={'sd-section ' + f}>
      <header className={'sd-section-heading'}>
        <span className={'sd-section-icon'}>
          {React.createElement(r, { size: 21 })}
        </span>
        <div>
          <span className={'sd-section-number'}>
            {'SECTION '}
            {d}
          </span>
          <h2>{h}</h2>
          {s && <p>{s}</p>}
        </div>
      </header>
      {k}
    </section>
  )
}

function DistributorField({
  label: r,
  name: d,
  value: h,
  onChange: s,
  optional: k = !1,
  icon: f,
  ...x
}) {
  return (
    <label className={'sd-field'}>
      <span>
        {r}
        {k ? <small>{'Optional'}</small> : <em>{'*'}</em>}
      </span>
      <div className={f ? 'sd-input-wrap has-icon' : 'sd-input-wrap'}>
        {f && React.createElement(f, { size: 17 })}
        <input name={d} value={h} onChange={s} required={!k} {...x} />
      </div>
    </label>
  )
}

function DistributorPasswordField({
  label: r,
  name: d,
  value: h,
  onChange: s,
  optional: k = !1,
}) {
  const [f, x] = React.useState(!1)
  return (
    <label className={'sd-field'}>
      <span>
        {r}
        {k ? <small>{'Optional'}</small> : <em>{'*'}</em>}
      </span>
      <div className={'sd-input-wrap has-icon'}>
        <LockKeyhole size={17} />
        <input
          name={d}
          value={h}
          onChange={s}
          type={f ? 'text' : 'password'}
          autoComplete={'new-password'}
          required={!k}
        />
        <button
          type={'button'}
          className={'sd-eye'}
          aria-label={(f ? 'Hide ' : 'Show ') + r}
          onClick={() => x(!f)}
        >
          {f ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </label>
  )
}

function CreateDistributor() {
  const r = useNavigate(),
    d = useLocation(),
    h = new URLSearchParams(d.search).get('edit'),
    [s, k] = React.useState(sI),
    [f, x] = React.useState([]),
    [M, p] = React.useState([]),
    [v, m] = React.useState({}),
    [y, L] = React.useState({}),
    [w, z] = React.useState(''),
    [j, S] = React.useState(''),
    [E, V] = React.useState(!1),
    [B, P] = React.useState(''),
    J = React.useRef(),
    Z = React.useRef(),
    [X, $] = React.useState('')
  ;(React.useEffect(() => {
    const K = y.profilePhoto
    if (K) {
      const oe = URL.createObjectURL(K)
      return ($(oe), () => URL.revokeObjectURL(oe))
    }
    $(s.hasPhoto ? profilePhotoUrl(h, s.photoVersion) : '')
  }, [y.profilePhoto, s.hasPhoto, s.photoVersion, h]),
    React.useEffect(() => {
      h &&
        distributorRequest('?id=' + encodeURIComponent(h) + '&edit=1')
          .then((K) =>
            k({
              ...sI,
              ...K.record,
            }),
          )
          .catch((K) => z(K.message))
    }, [h]),
    React.useEffect(() => {
      let K = !1
      return (
        fetch('/admin/assets/locations/countries.json')
          .then((oe) => {
            if (!oe.ok) throw Error()
            return oe.json()
          })
          .then((oe) => {
            K || x(oe)
          })
          .catch(() => {
            K || S('Country list could not load. Refresh this page to retry.')
          }),
        () => {
          K = !0
        }
      )
    }, []),
    React.useEffect(() => {
      let K = !1
      return (
        p([]),
        m({}),
        S(''),
        s.country &&
          fetch('/admin/assets/locations/' + s.country + '.json')
            .then((oe) => {
              if (!oe.ok) throw Error()
              return oe.json()
            })
            .then((oe) => {
              K || (p(oe.states), m(oe.cities))
            })
            .catch(() => {
              K ||
                S('Location data could not load. Please refresh and try again.')
            }),
        () => {
          K = !0
        }
      )
    }, [s.country]))
  const te = (K) => {
      const { name: oe, value: Ce } = K.target
      ;(k((re) => ({
        ...re,
        [oe]: Ce,
        ...(oe === 'country'
          ? {
              countryName: f.find((Q) => Q.code === Ce)?.name || '',
              state: '',
              stateName: '',
              city: '',
            }
          : {}),
        ...(oe === 'state'
          ? {
              stateName: M.find((Q) => Q.code === Ce)?.name || '',
              city: '',
            }
          : {}),
      })),
        z(''))
    },
    ze = (K, oe, Ce) => {
      if (!oe) {
        L((re) => {
          const Q = {
            ...re,
          }
          return (delete Q[K], Q)
        })
        return
      }
      if (oe.size > 5 * 1024 * 1024) {
        ;(z('Each document must be 5 MB or smaller.'), (Ce.value = ''))
        return
      }
      if (
        !(
          K === 'profilePhoto'
            ? ['image/jpeg', 'image/png']
            : ['image/jpeg', 'image/png', 'application/pdf']
        ).includes(oe.type)
      ) {
        ;(z('Upload a JPG, PNG or PDF document.'), (Ce.value = ''))
        return
      }
      ;(L((re) => ({
        ...re,
        [K]: oe,
      })),
        z(''))
    },
    xe = async (K) => {
      if ((K.preventDefault(), !E)) {
        if ((z(''), s.password !== s.confirmPassword)) {
          ;(z('Password and confirm password do not match.'),
            J.current?.focus())
          return
        }
        if (s.mobile === s.secondaryMobile) {
          z('Second mobile number must be different from the primary number.')
          return
        }
        ;(V(!0), P('Preparing secure submission…'))
        try {
          const oe = {}
          for (const [ne, _] of Object.entries(y))
            oe[ne] = {
              name: _.name,
              type: _.type,
              data: await new Promise((de, pe) => {
                const Xe = new FileReader()
                ;((Xe.onload = () => de(Xe.result.split(',')[1])),
                  (Xe.onerror = () => pe(Error('Unable to read ' + _.name))),
                  Xe.readAsDataURL(_))
              }),
            }
          const re = await (
            await fetch('/api/v1/admin/auth/session', {
              credentials: 'same-origin',
              cache: 'no-store',
            })
          ).json()
          P('Creating Super Distributor…')
          const Q = await distributorRequest(
            h ? '?id=' + encodeURIComponent(h) : '',
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-CSRF-Token': re.csrf,
              },
              body: JSON.stringify({
                ...s,
                documents: oe,
                ...(h
                  ? {
                      action: 'update',
                    }
                  : {}),
              }),
            },
          )
          ;(L({}),
            k(sI),
            r('/admin/super-distributers', {
              state: {
                message: h
                  ? 'Super Distributor updated successfully.'
                  : 'Super Distributor created successfully.',
              },
            }))
        } catch (oe) {
          ;(z(oe.message), requestAnimationFrame(() => J.current?.focus()))
        } finally {
          ;(V(!1), P(''))
        }
      }
    }
  return (
    <div className={'sd-page'}>
      <Link className={'sd-back'} to={'/admin/super-distributers'}>
        <ArrowLeft size={16} />
        {'All Super Distributer'}
      </Link>
      <div className={'sd-page-title'}>
        <div>
          <span className={'sd-eyebrow'}>{'GROW YOUR NETWORK'}</span>
          <h1>{h ? 'Edit Super Distributor' : 'Add Super Distributor'}</h1>
          <p>{'A new partner. One connected network.'}</p>
        </div>
        <div className={'sd-page-emblem'}>
          <UserPlus size={30} />
          <span>{'PARTNER ONBOARDING'}</span>
        </div>
      </div>
      <form ref={Z} onSubmit={xe} className={'sd-create-layout'}>
        <fieldset className={'sd-fields-set'} disabled={E}>
          <DistributorFormSection
            icon={UserPlus}
            number={'01'}
            title={'Personal & business details'}
            description={'The essentials for your new Super Distributor.'}
          >
            <div className={'sd-field-grid'}>
              <DistributorField
                label={'Full Name'}
                name={'fullName'}
                value={s.fullName}
                onChange={te}
                icon={Users}
                maxLength={120}
                placeholder={'Enter full name'}
                autoComplete={'name'}
              />
              <DistributorField
                label={'Business Name'}
                name={'businessName'}
                value={s.businessName}
                onChange={te}
                icon={Building2}
                optional={!0}
                maxLength={160}
                placeholder={'Enter business name'}
                autoComplete={'organization'}
              />
              <DistributorField
                label={'Email Address'}
                name={'email'}
                value={s.email}
                onChange={te}
                icon={Mail}
                type={'email'}
                optional={!0}
                maxLength={254}
                placeholder={'name@company.com'}
                autoComplete={'email'}
              />
              <DistributorField
                label={'Mobile Number'}
                name={'mobile'}
                value={s.mobile}
                onChange={te}
                icon={Phone}
                inputMode={'tel'}
                pattern={'[0-9]{7,15}'}
                maxLength={15}
                placeholder={'Primary mobile number'}
                autoComplete={'tel'}
              />
              <DistributorField
                label={'Mobile Number — 2nd no'}
                name={'secondaryMobile'}
                value={s.secondaryMobile}
                onChange={te}
                icon={Phone}
                optional={!0}
                inputMode={'tel'}
                pattern={'[0-9]{7,15}'}
                maxLength={15}
                placeholder={'Alternate mobile number'}
              />
              <div className={'sd-grid-break'} />
              <DistributorPasswordField
                label={'Password'}
                name={'password'}
                value={s.password}
                onChange={te}
                optional={!!h}
              />
              <DistributorPasswordField
                label={'Confirm Password'}
                name={'confirmPassword'}
                value={s.confirmPassword}
                onChange={te}
                optional={!!h}
              />
            </div>
          </DistributorFormSection>
          <DistributorFormSection
            icon={MapPin}
            number={'02'}
            title={'Address'}
            description={'Where your partner operates.'}
          >
            <div className={'sd-field-grid'}>
              <label className={'sd-field'}>
                <span>
                  {'Select Country'}
                  <em>{'*'}</em>
                </span>
                <select
                  name={'country'}
                  value={s.country}
                  onChange={te}
                  required={!0}
                >
                  <option value={''}>{'Select country'}</option>
                  {f.map((K) => (
                    <option value={K.code} key={K.code}>
                      {K.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className={'sd-field'}>
                <span>
                  {'Select State'}
                  <em>{'*'}</em>
                </span>
                {M.length ? (
                  <select
                    name={'state'}
                    value={s.state}
                    onChange={te}
                    required={!0}
                    disabled={!s.country}
                  >
                    <option value={''}>{'Select state'}</option>
                    {M.map((K) => (
                      <option value={K.code} key={K.code}>
                        {K.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    name={'state'}
                    value={s.state}
                    onChange={te}
                    required={!0}
                    placeholder={'Enter state / region'}
                  />
                )}
              </label>
              <label className={'sd-field'}>
                <span>
                  {'Select City'}
                  <em>{'*'}</em>
                </span>
                {(v[s.state] || []).length ? (
                  <select
                    name={'city'}
                    value={s.city}
                    onChange={te}
                    required={!0}
                    disabled={!s.state}
                  >
                    <option value={''}>{'Select city'}</option>
                    {(v[s.state] || []).map((K) => (
                      <option value={K} key={K}>
                        {K}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    name={'city'}
                    value={s.city}
                    onChange={te}
                    required={!0}
                    disabled={!s.state}
                    placeholder={'Enter city'}
                  />
                )}
              </label>
              <DistributorField
                label={'PIN Code'}
                name={'pinCode'}
                value={s.pinCode}
                onChange={te}
                maxLength={12}
                placeholder={'Postal / PIN code'}
                autoComplete={'postal-code'}
              />
              <label className={'sd-field sd-span-2'}>
                <span>
                  {'Full Address'}
                  <em>{'*'}</em>
                </span>
                <textarea
                  name={'fullAddress'}
                  value={s.fullAddress}
                  onChange={te}
                  maxLength={700}
                  required={!0}
                  rows={3}
                  autoComplete={'street-address'}
                  placeholder={'Building, street, area and landmark'}
                />
              </label>
            </div>
            {j && (
              <p className={'sd-error'} role={'alert'}>
                {j}
              </p>
            )}
            <a
              className={'sd-data-credit'}
              href={'https://github.com/dr5hn/countries-states-cities-database'}
              target={'_blank'}
              rel={'noopener noreferrer'}
              title={
                'Location data — Countries States Cities Database, ODbL 1.0'
              }
            >
              {'Location data '}
              <ExternalLink size={11} />
            </a>
          </DistributorFormSection>
          <DistributorFormSection
            icon={FileText}
            number={'03'}
            title={'Document numbers'}
            description={'Optional identity and business details.'}
          >
            <div className={'sd-field-grid sd-three'}>
              <DistributorField
                label={'Aadhaar Card Number'}
                name={'aadhaarNo'}
                value={s.aadhaarNo}
                onChange={te}
                optional={!0}
                inputMode={'numeric'}
                pattern={'[0-9]{12}'}
                maxLength={12}
                placeholder={'12-digit Aadhaar number'}
              />
              <DistributorField
                label={'Personal PAN Number'}
                name={'panNo'}
                value={s.panNo}
                onChange={te}
                optional={!0}
                pattern={'[A-Za-z]{5}[0-9]{4}[A-Za-z]'}
                maxLength={10}
                placeholder={'ABCDE1234F'}
                className={'sd-uppercase'}
              />
              <DistributorField
                label={'Business GST Number'}
                name={'gstNo'}
                value={s.gstNo}
                onChange={te}
                optional={!0}
                pattern={
                  '[0-9]{2}[A-Za-z]{5}[0-9]{4}[A-Za-z][1-9A-Za-z][Zz][0-9A-Za-z]'
                }
                maxLength={15}
                placeholder={'15-character GSTIN'}
                className={'sd-uppercase'}
              />
            </div>
          </DistributorFormSection>
          <DistributorFormSection
            icon={CloudUpload}
            number={'04'}
            title={'Document uploads'}
            description={'Optional · JPG, PNG or PDF · Up to 5 MB per file'}
          >
            <div className={'sd-upload-grid'}>
              {distributorDocuments.map(([K, oe]) => (
                <div
                  className={'sd-upload ' + (y[K] ? 'selected' : '')}
                  key={K}
                >
                  <label>
                    <input
                      type={'file'}
                      accept={'image/jpeg,image/png,application/pdf'}
                      onChange={(Ce) => ze(K, Ce.target.files?.[0], Ce.target)}
                      key={y[K] ? y[K].name : 'empty'}
                    />
                    <span className={'sd-upload-icon'}>
                      {y[K] ? (
                        <CircleCheck size={22} />
                      ) : (
                        <CloudUpload size={22} />
                      )}
                    </span>
                    <strong>{oe}</strong>
                    <span className={'sd-file-name'}>
                      {y[K] ? y[K].name : 'Choose a document'}
                    </span>
                    <small>
                      {y[K]
                        ? (y[K].size / 1024 / 1024).toFixed(2) + ' MB'
                        : 'JPG, PNG or PDF'}
                    </small>
                  </label>
                  {y[K] && (
                    <button
                      type={'button'}
                      className={'sd-file-remove'}
                      aria-label={'Remove ' + oe}
                      onClick={() =>
                        L((Ce) => {
                          const re = {
                            ...Ce,
                          }
                          return (delete re[K], re)
                        })
                      }
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
              <div className={'sd-upload ' + (X ? 'selected' : '')}>
                <label>
                  <input
                    type={'file'}
                    accept={'image/jpeg,image/png'}
                    onChange={(K) =>
                      ze('profilePhoto', K.target.files?.[0], K.target)
                    }
                    key={y.profilePhoto?.name || 'photo'}
                  />
                  {X ? (
                    <span className={'sd-photo-tile-preview'}>
                      <img src={X} alt={'Super Distributor Photo'} />
                    </span>
                  ) : (
                    <span className={'sd-upload-icon'}>
                      <CloudUpload size={22} />
                    </span>
                  )}
                  <strong>{'Super Distributor Photo'}</strong>
                  <span className={'sd-file-name'}>
                    {y.profilePhoto?.name ||
                      (X ? 'Change photo' : 'Choose a photo')}
                  </span>
                  <small>{'JPG or PNG · Up to 5 MB'}</small>
                </label>
                {y.profilePhoto && (
                  <button
                    type={'button'}
                    className={'sd-file-remove'}
                    aria-label={'Cancel photo selection'}
                    onClick={() =>
                      L((K) => {
                        const oe = {
                          ...K,
                        }
                        return (delete oe.profilePhoto, oe)
                      })
                    }
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          </DistributorFormSection>
          <DistributorFormSection
            icon={Globe}
            number={'05'}
            title={'Social media profiles'}
            description={'Optional links to their public profiles.'}
          >
            <div className={'sd-field-grid'}>
              <DistributorField
                icon={Instagram}
                label={'Instagram URL'}
                name={'instagram'}
                value={s.instagram}
                onChange={te}
                optional={!0}
                type={'url'}
                maxLength={500}
                placeholder={'https://instagram.com/username'}
              />
              <DistributorField
                icon={Facebook}
                label={'Facebook URL'}
                name={'facebook'}
                value={s.facebook}
                onChange={te}
                optional={!0}
                type={'url'}
                maxLength={500}
                placeholder={'https://facebook.com/username'}
              />
              <DistributorField
                icon={Linkedin}
                label={'LinkedIn URL'}
                name={'linkedin'}
                value={s.linkedin}
                onChange={te}
                optional={!0}
                type={'url'}
                maxLength={500}
                placeholder={'https://linkedin.com/in/username'}
              />
              <DistributorField
                icon={Youtube}
                label={'YouTube URL'}
                name={'youtube'}
                value={s.youtube}
                onChange={te}
                optional={!0}
                type={'url'}
                maxLength={500}
                placeholder={'https://youtube.com/@channel'}
              />
            </div>
          </DistributorFormSection>
        </fieldset>
        <div className={'sd-submit-bar'}>
          {w && (
            <div className={'sd-error'} role={'alert'} tabIndex={-1} ref={J}>
              <CircleAlert size={18} />
              {w}
            </div>
          )}
          <div>
            <Link className={'sd-cancel'} to={'/admin/super-distributers'}>
              {'Cancel'}
            </Link>
            <button className={'sd-submit'} type={'submit'} disabled={E || !!j}>
              {E ? (
                <LoaderCircle size={18} className={'sd-spin'} />
              ) : (
                <UserPlus size={18} />
              )}
              <span>
                {E ? B : h ? 'Save Changes' : 'Create Super Distributor'}
              </span>
              {!E && <ArrowUpRight size={18} />}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}

export { CreateDistributor }
