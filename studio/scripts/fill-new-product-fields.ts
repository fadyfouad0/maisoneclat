// Copies existing product content into the fields added by the December 2026 schema, and renames
// the "Wall light" category to "Applique". Old fields (image, gallery, material, sizes[].details,
// specs[].title/text) are kept, because the current website still reads them. Safe to re-run.
// Run from studio/:  npx sanity exec scripts/fill-new-product-fields.ts --with-user-token
import {randomUUID} from 'node:crypto'
import {getCliClient} from 'sanity/cli'

const client = getCliClient({apiVersion: '2025-01-01'})

type Img = {_key?: string; _type?: string; asset?: unknown; hotspot?: unknown; crop?: unknown}
type Product = {
  _id: string
  image?: Img
  gallery?: Img[]
  photos?: Img[]
  material?: string
  materialLine?: string
  sizes?: {_key: string; details?: string; dimensions?: string}[]
  specs?: {_key: string; title?: string; text?: string; label?: string; value?: string}[]
}

const key = () => randomUUID().replace(/-/g, '').slice(0, 12)

async function run() {
  await client
    .patch('category-wall-light')
    .set({title: 'Appliques', singular: 'Applique'})
    .commit()
  console.log('✔ category Wall light -> Applique')

  // published and draft products
  const products: Product[] = await client.fetch(
    '*[_type=="product"]{_id, image, gallery, photos, material, materialLine, sizes, specs}',
  )
  for (const p of products) {
    const set: Record<string, unknown> = {}

    if (!p.photos?.length) {
      const photos = [p.image, ...(p.gallery ?? [])]
        .filter((i): i is Img => !!i?.asset)
        .map((i) => ({...i, _type: 'image', _key: key()}))
      if (photos.length) set.photos = photos
    }
    if (!p.materialLine && p.material) set.materialLine = p.material
    if (p.sizes?.some((s) => s.details && !s.dimensions)) {
      set.sizes = p.sizes.map((s) => (s.details && !s.dimensions ? {...s, dimensions: s.details} : s))
    }
    if (p.specs?.some((s) => (s.title && !s.label) || (s.text && !s.value))) {
      set.specs = p.specs.map((s) => ({...s, label: s.label ?? s.title, value: s.value ?? s.text}))
    }

    if (Object.keys(set).length) {
      await client.patch(p._id).set(set).commit()
      console.log(`✔ ${p._id}: ${Object.keys(set).join(', ')}`)
    } else {
      console.log(`- ${p._id}: nothing to copy`)
    }
  }
}
run().catch((e) => {
  console.error(e)
  process.exit(1)
})
