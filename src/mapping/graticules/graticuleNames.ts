export async function getGraticuleNames() {
  const url = 'https://fippe.de/graticules.csv' // 'graticules.csv'
  const rows = await window
    .fetch(url)
    .then((x) => x.text())
    .then((t) => t.split('\n'))
  const names = rows.map((x) => {
    const parts = x.split(';')
    return [parts[0] + ',' + parts[1], parts[2]]
  })
  window.graticuleNamesHash = Object.fromEntries(names.filter((x) => x[1]))
}

export async function findGraticuleByQuery(query: string): Promise<[string, string] | undefined> {
  if (!window.graticuleNamesHash) {
    await getGraticuleNames()
  }
  const graticuleNamesHash = window.graticuleNamesHash as Record<string, string>
  const m = query.match(/^(-?\d{1,3})[, ]\s*(-?\d{1,3})$/)
  if (m) {
    return [m[1] + ',' + m[2], graticuleNamesHash[m[1] + ',' + m[2]]]
  }
  const results = Object.entries(graticuleNamesHash).filter(([key, value]) => {
    return value.toLowerCase().startsWith(query.toLowerCase())
  })
  // if multiple matches return shortest match first (so "Bristol" can match "Bristol" rather than "Bristol Island")
  return results.sort((a, b) => a[1].length - b[1].length)[0]
}
