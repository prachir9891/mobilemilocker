function readLocal(r, d) {
  try {
    return JSON.parse(localStorage.getItem(r)) ?? d
  } catch {
    return d
  }
}

function writeLocal(r, d) {
  localStorage.setItem(r, JSON.stringify(d))
}

function openFileStore() {
  return new Promise((r, d) => {
    const h = indexedDB.open('emi-care-files', 1)
    ;((h.onupgradeneeded = () => h.result.createObjectStore('files')),
      (h.onsuccess = () => r(h.result)),
      (h.onerror = () => d(h.error)))
  })
}

async function saveLocalFile(r, d) {
  const h = await openFileStore()
  return new Promise((s, k) => {
    const f = h.transaction('files', 'readwrite')
    ;(f.objectStore('files').put(d, r),
      (f.oncomplete = () => {
        ;(h.close(), s())
      }),
      (f.onerror = () => k(f.error)))
  })
}

async function readLocalFile(key) {
  const database = await openFileStore()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('files', 'readonly')
    const request = transaction.objectStore('files').get(key)
    let file
    request.onsuccess = () => { file = request.result }
    transaction.oncomplete = () => { database.close(); resolve(file) }
    transaction.onerror = () => { database.close(); reject(transaction.error) }
    transaction.onabort = () => { database.close(); reject(transaction.error || new Error('File read aborted.')) }
  })
}

async function deleteLocalFile(key) {
  const database = await openFileStore()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('files', 'readwrite')
    transaction.objectStore('files').delete(key)
    transaction.oncomplete = () => { database.close(); resolve() }
    transaction.onerror = () => { database.close(); reject(transaction.error) }
  })
}

export { readLocal, writeLocal, saveLocalFile, readLocalFile, deleteLocalFile }

export function encodeFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}
