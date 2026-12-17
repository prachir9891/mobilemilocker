import * as React from 'react'

const assetBase = '/admin/assets/',
  sampleCustomers = [],
  AN = [
    'All Customers',
    'Active Customer',
    'Completed EMI',
    'Pending Customer',
    'Defaulter Customer',
    'Google DLC Customer',
    'Google ZTE Customer',
    'Without eMandate Customer',
  ]

function matchesCustomerTab(r, d) {
  return (
    d === 0 ||
    (d === 1 && r.category === 'active') ||
    (d === 2 && r.category === 'completed') ||
    ((d === 3 || d === 4) && r.category === 'pending') ||
    (d === 5 && r.keyType === 'dlc') ||
    (d === 6 && r.keyType === 'zte') ||
    (d === 7 && !r.mandate)
  )
}

const enrollmentTypes = [
    'Android New Phone - QR',
    'Android Running Phone - QR',
    'Android NO QR - WIFI',
    'Android - Cable Locker',
    'Google DLC Super Key',
    'Google ZTE Key',
    'Android TV Locker',
    'iPhone Locker',
  ],
  kR = [
    'Smartphone',
    'QrCode',
    'Wifi',
    'Cable',
    'ShieldCheck',
    'KeyRound',
    'Tv',
    'Smartphone',
  ],
  n1 = (r) => '₹' + Number(r).toLocaleString('en-IN')

function createInstallmentSchedule(r, d, h, s) {
  let k = Math.round((Number(r) - Number(d)) * 100)
  if (!Number.isFinite(k) || k <= 0 || !h || !s) return []
  const [f, x, M] = s.split('-').map(Number)
  return Array.from(
    {
      length: h,
    },
    (p, v) => {
      const m = new Date(f, x - 1 + v + 1, 0).getDate()
      return {
        date: new Date(f, x - 1 + v, Math.min(M, m)).toLocaleDateString(
          'en-IN',
          {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          },
        ),
        amount: (Math.floor(k / h) + (v < k % h ? 1 : 0)) / 100,
      }
    },
  )
}

const _O = [
    'amazon',
    'amazon_prime',
    'bhim',
    'chrome',
    'facebook',
    'flipkart',
    'google_maps',
    'google_pay',
    'hotstar',
    'instagram',
    'jio_cinema',
    'meesho',
    'paytm',
    'phone_pay',
    'snapchat',
    'telegram',
    'true_caller',
    'whatsapp',
    'whatsapp_business',
    'youtube',
    'zee5',
  ],
  GO = [
    'Safe mode',
    'USB File Transfer',
    'Physical storage access',
    'Power Menu Restriction',
    'USB Debugging',
    'App install',
    'App uninstall',
    'Apk install',
    'Incoming call restrictions',
    'Outgoing call restrictions',
  ]

export {
  assetBase,
  sampleCustomers,
  AN,
  matchesCustomerTab,
  enrollmentTypes,
  kR,
  n1,
  createInstallmentSchedule,
  _O,
  GO,
}
