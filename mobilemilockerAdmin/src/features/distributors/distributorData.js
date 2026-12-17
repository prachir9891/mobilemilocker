const distributorDocuments = [
    ['aadhaarFront', 'Aadhaar card — front'],
    ['aadhaarBack', 'Aadhaar card — back'],
    ['panFront', 'Personal PAN card — front'],
    ['panBack', 'Personal PAN card — back'],
    ['gstDocument', 'Business GST document'],
  ],
  sI = {
    fullName: '',
    businessName: '',
    email: '',
    mobile: '',
    secondaryMobile: '',
    password: '',
    confirmPassword: '',
    country: 'IN',
    countryName: 'India',
    state: '',
    stateName: '',
    city: '',
    fullAddress: '',
    pinCode: '',
    aadhaarNo: '',
    panNo: '',
    gstNo: '',
    instagram: '',
    facebook: '',
    linkedin: '',
    youtube: '',
  }

async function distributorRequest(r = '', d = {}) {
  const h = await fetch('/api/v1/admin/super-distributors' + r, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...d,
  })
  let s
  try {
    s = await h.json()
  } catch {
    throw Error(
      'Unable to connect to the distributor service. Please try again.',
    )
  }
  if (!h.ok) throw Error(s.error || 'Unable to complete this request.')
  return s
}

const profilePhotoUrl = (r, d) =>
    '/api/v1/admin/super-distributors?id=' +
    encodeURIComponent(r) +
    '&document=profilePhoto&v=' +
    encodeURIComponent(d || ''),
  MR = (r) =>
    r
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((d) => d[0])
      .join('')
      .toUpperCase()

export { distributorDocuments, sI, distributorRequest, profilePhotoUrl, MR }
