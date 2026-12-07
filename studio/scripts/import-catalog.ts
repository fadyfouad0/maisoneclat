// Fills Sanity with the website's catalogue: every piece in catalog/catalog.json, with its photos.
// Run from the Studio folder (the one with sanity.config.ts):
//
//   npx sanity exec scripts/import-catalog.ts --with-user-token
//   npx sanity exec scripts/import-catalog.ts --with-user-token -- --dry-run     (shows what it would do, changes nothing)
//   npx sanity exec scripts/import-catalog.ts --with-user-token -- --keep-old    (leaves the old products in place)
//
// It is safe to run again: each piece is written to the same ID ("piece-<slug>") and replaced,
// and Sanity recognises a photo it already has, so nothing is duplicated.
//
// The catalog folder can live elsewhere: CATALOG_DIR=/path/to/catalog npx sanity exec ...
// Also fills the old fields the current website reads (image, material, sizes[].details).
// Pieces still named "[Product name]" are imported hidden and without the old image field,
// so the current website leaves them out until they are named.
import fs from 'node:fs'
import path from 'node:path'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-01-01'})
const args = process.argv.slice(2)
const DRY = args.includes('--dry-run')
const KEEP_OLD = args.includes('--keep-old')
const ROOT = path.resolve(process.cwd(), process.env.CATALOG_DIR || 'catalog')
const PLACEHOLDER = '[Product name]'

type Piece = {
  slug: string
  name: string
  cat: string
  mat?: string
  materials?: string
  color?: string
  price?: string
  label?: string
  statement?: boolean
  collection?: string
  maker?: string
  supplier?: string
  img: string
  photos?: {u: string}[]
  on?: string
  off?: string
  sizes?: {label?: string; detail?: string; price?: string}[]
  finishes?: {name?: string; hex?: string}[]
}

/* the site's six category pages, and the category documents in Sanity */
const CATEGORY: Record<string, string> = {
  Chandelier: 'category-chandelier',
  Pendant: 'category-pendant',
  Applique: 'category-wall-light',
  'Wall light': 'category-wall-light',
  'Table lamp': 'category-table-lamp',
  'Floor lamp': 'category-floor-lamp',
  Outdoor: 'category-outdoor',
}
const AVAILABILITY: Record<string, string> = {
  new: 'New',
  show: 'In the showroom',
  order: 'Made to order',
  last: 'Last piece',
}
const FILTER = ['Clear', 'White', 'Black', 'Gold', 'Silver', 'Brown', 'Natural', 'Amber', 'Smoke', 'Red', 'Green', 'Blue', 'Yellow']

const num = (s?: string) => {
  const d = String(s || '').replace(/[^\d]/g, '')
  return d ? Number(d) : undefined
}
const key = (s: string) => {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h.toString(36)
}
const clean = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined && v !== '' && !(Array.isArray(v) && !v.length))) as T

/* ---------- photos: uploaded once each, four at a time ---------- */
const uploaded = new Map<string, Promise<string>>()
let done = 0
let total = 0
function upload(rel: string): Promise<string> {
  if (!uploaded.has(rel)) {
    total++
    uploaded.set(
      rel,
      (async () => {
        const file = path.join(ROOT, rel)
        if (!fs.existsSync(file)) throw new Error(`Missing photo: catalog/${rel}`)
        if (DRY) return `image-dry-run-${key(rel)}`
        for (let attempt = 1; ; attempt++) {
          try {
            const asset = await client.assets.upload('image', fs.createReadStream(file), {filename: path.basename(rel)})
            done++
            if (done % 20 === 0 || done === total) console.log(`  photos ${done}/${total}`)
            return asset._id
          } catch (err) {
            if (attempt >= 3) throw err
            await new Promise((r) => setTimeout(r, 1500 * attempt))
          }
        }
      })(),
    )
  }
  return uploaded.get(rel)!
}
const image = async (rel: string) => ({_type: 'image', asset: {_type: 'reference', _ref: await upload(rel)}})

async function pool<T, R>(items: T[], size: number, fn: (t: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(items.length)
  let i = 0
  await Promise.all(
    Array.from({length: size}, async () => {
      while (i < items.length) {
        const k = i++
        out[k] = await fn(items[k])
      }
    }),
  )
  return out
}

/* ---------- one piece ---------- */
async function toDoc(p: Piece, index: number) {
  const category = CATEGORY[p.cat]
  if (!category) throw new Error(`${p.slug}: no Sanity category for "${p.cat}"`)
  const photoPaths = (p.photos?.length ? p.photos.map((o) => o.u) : [p.img]).filter(Boolean)
  const photos = []
  for (const u of photoPaths) photos.push({...(await image(u)), _key: key(u)})
  const filterColours = [...new Set(String(p.color || '').split(',').map((s) => s.trim()).filter((s) => FILTER.includes(s)))]
  const placeholder = p.name.trim() === PLACEHOLDER
  const mainImage = photos[0] ? {_type: 'image', asset: photos[0].asset} : undefined
  return clean({
    _id: `piece-${p.slug}`,
    _type: 'product',
    name: p.name,
    slug: {_type: 'slug', current: p.slug},
    category: {_type: 'reference', _ref: category},
    availability: p.label ? AVAILABILITY[p.label] : undefined,
    statement: p.statement ? true : undefined,
    price: num(p.price),
    collection: p.collection || p.maker || undefined,
    supplier: p.supplier,
    materialLine: p.mat,
    materialDetail: typeof p.materials === 'string' ? p.materials : undefined,
    filterColours,
    hidden: placeholder,
    order: (index + 1) * 10,
    photos,
    // old fields, read by the current website
    image: placeholder ? undefined : mainImage,
    material: p.mat,
    lit: p.on ? await image(p.on) : undefined,
    unlit: p.off ? await image(p.off) : undefined,
    sizes: (p.sizes || [])
      .filter((s) => s.label)
      .map((s, j) => clean({_type: 'size', _key: key(`${p.slug}-size-${j}`), label: s.label, dimensions: s.detail, details: s.detail, price: num(s.price)})),
    colours: (p.finishes || [])
      .filter((f) => f.name)
      .map((f) => clean({_type: 'colour', _key: key(`${p.slug}-${f.name}`), name: f.name, swatch: f.hex})),
  })
}

async function main() {
  const {projectId, dataset} = client.config()
  const pieces: Piece[] = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog.json'), 'utf8')).pieces
  console.log(`${DRY ? '[dry run] ' : ''}Importing ${pieces.length} pieces into ${projectId}/${dataset}`)

  const cats = await client.fetch<string[]>(`*[_type == "category"]._id`)
  const missing = [...new Set(Object.values(CATEGORY))].filter((id) => !cats.includes(id))
  if (missing.length) throw new Error(`These category documents are missing in Sanity: ${missing.join(', ')}`)

  const docs = await pool(pieces, 4, (p) => toDoc(p, pieces.indexOf(p)))
  console.log(`  ${docs.length} products ready, ${uploaded.size} photos`)

  const ids = docs.map((d) => d._id)
  const old = KEEP_OLD
    ? []
    : await client.fetch<string[]>(`*[_type == "product" && !(_id in $ids) && !(_id in $drafts)]._id`, {
        ids,
        drafts: ids.map((id) => `drafts.${id}`),
      })
  const staleDrafts = await client.fetch<string[]>(`*[_id in $drafts]._id`, {drafts: ids.map((id) => `drafts.${id}`)})

  if (DRY) {
    console.log(`[dry run] would write ${docs.length} products, delete ${old.length} old products: ${old.join(', ') || 'none'}`)
    return
  }

  for (let i = 0; i < docs.length; i += 20) {
    const tx = client.transaction()
    docs.slice(i, i + 20).forEach((d) => tx.createOrReplace(d))
    await tx.commit()
    console.log(`  products ${Math.min(i + 20, docs.length)}/${docs.length}`)
  }
  if (staleDrafts.length || old.length) {
    const tx = client.transaction()
    ;[...staleDrafts, ...old].forEach((id) => tx.delete(id))
    await tx.commit()
  }
  console.log(`Done. ${docs.length} products written. ${old.length} old products deleted${old.length ? `: ${old.join(', ')}` : ''}.`)
}

main().catch((err) => {
  console.error(`\nImport stopped: ${err.message}`)
  process.exit(1)
})
