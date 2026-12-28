import fs from 'node:fs'
const d = JSON.parse(fs.readFileSync('public/data/stranded-sites.geojson', 'utf8'))
const f = d.features
console.log('features', f.length)
console.log('sample props keys', Object.keys(f[0].properties))
console.log('sample feature', JSON.stringify(f[0]).slice(0, 700))
// id relationships
const keyCounts = {}
let noGhgrp = 0, sameId = 0, dupIds = 0
const ids = new Set(), ghgrpSet = new Set()
const dupGh = []
for (const x of f) {
  const p = x.properties
  for (const k of Object.keys(p)) keyCounts[k] = (keyCounts[k] || 0) + 1
  if (!p.ghgrp_id) noGhgrp++
  if (p.id && p.ghgrp_id && String(p.id) === String(p.ghgrp_id)) sameId++
  if (ghgrpSet.has(String(p.ghgrp_id))) dupGh.push(p.ghgrp_id)
  ghgrpSet.add(String(p.ghgrp_id))
}
console.log('no ghgrp_id', noGhgrp, 'id===ghgrp_id', sameId, 'dup ghgrp', dupGh.length)
console.log('propKeyCounts', keyCounts)
// raw sizes
console.log('raw bytes', fs.statSync('public/data/stranded-sites.geojson').size)
// find G12350
const target = f.find(x => String(x.properties.ghgrp_id) === 'G12350' || String(x.properties.id) === 'G12350')
console.log('target', JSON.stringify(target).slice(0, 900))
console.log('single-feature bytes', Buffer.byteLength(JSON.stringify(target)))
console.log('geometry type', target.geometry.type)
// estimate total bytes of per-site files
let total = 0, worst = 0
for (const x of f) { const b = Buffer.byteLength(JSON.stringify(x)); total += b; if (b > worst) worst = b }
console.log('sum per-site bytes', total, 'avg', Math.round(total / f.length), 'max', worst)
