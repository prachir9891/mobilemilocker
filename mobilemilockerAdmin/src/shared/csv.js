function quote(value) {
  const text = String(value ?? '')
  const safe = /^[\s]*[=+\-@]/.test(text) ? "'" + text : text
  return '"' + safe.replaceAll('"', '""') + '"'
}

export function downloadCsv(filename, columns, records) {
  const rows = [
    columns,
    ...records.map((record) => columns.map((column) => record[column])),
  ]
  const blob = new Blob(
    [rows.map((row) => row.map(quote).join(',')).join('\r\n')],
    { type: 'text/csv;charset=utf-8' },
  )
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function readCsv(source) {
  const rows = []
  let row = []
  let value = ''
  let quoted = false
  let input = source.replace(/^\uFEFF/, '')
  if (!input.endsWith('\n')) input += '\n'
  for (let index = 0; index < input.length; index++) {
    const character = input[index]
    if (character === '"') {
      if (quoted && input[index + 1] === '"') {
        value += '"'
        index++
      } else quoted = !quoted
    } else if (!quoted && (character === ',' || character === '\n')) {
      row.push(value.trim())
      value = ''
      if (character === '\n') {
        if (row.some(Boolean)) rows.push(row)
        row = []
      }
    } else if (quoted || character !== '\r') value += character
  }
  if (quoted || rows.length === 0) throw new Error('Choose a valid CSV file.')
  const [header, ...records] = rows
  if (records.some((record) => record.length !== header.length))
    throw new Error('Each CSV row must match the column headers.')
  return records.map((record) =>
    Object.fromEntries(header.map((key, index) => [key, record[index]])),
  )
}
