import {defineArrayMember, defineField, defineType} from 'sanity'

/* One lamp. Everything the product page, the cards and the filters read comes from here.
   Card crops, background colour and dark/light are worked out from the photos by the site,
   so they are not fields.
   Categories and subcategories are their own documents (editable in the Studio).
   Price stays a number and availability keeps its full-text values, because the current site reads them that way. */

export const AVAILABILITY = ['New', 'In the showroom', 'Made to order', 'Last piece']
/* the stored values stay the same; the site and the Studio show them as On display and In stock */
const AVAILABILITY_LIST = [{title: 'New', value: 'New'}, {title: 'On display', value: 'In the showroom'}, {title: 'In stock', value: 'Made to order'}, {title: 'Last piece', value: 'Last piece'}]

/* the shades the "Colour" filter on the collection pages offers */
const FILTER_COLOURS = ['Clear', 'White', 'Black', 'Gold', 'Silver', 'Brown', 'Natural', 'Amber', 'Smoke', 'Red', 'Green', 'Blue', 'Yellow']

const photo = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    description,
    type: 'image',
    options: {hotspot: true},
    fields: [defineField({name: 'alt', title: 'Describe the photo', type: 'string'})],
  })

export const product = defineType({
  name: 'product',
  title: 'Product',
  type: 'document',
  groups: [
    {name: 'main', title: 'Main', default: true},
    {name: 'photos', title: 'Photos'},
    {name: 'options', title: 'Sizes, colours, materials'},
    {name: 'details', title: 'Details'},
  ],
  fields: [
    /* ---------- main ---------- */
    defineField({name: 'name', title: 'Name', type: 'string', group: 'main', validation: (r) => r.required()}),
    defineField({
      name: 'slug',
      title: 'Web address',
      type: 'slug',
      group: 'main',
      options: {source: 'name', maxLength: 80},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'category',
      title: 'Category',
      description: 'Pick one. Add new ones under Categories.',
      type: 'reference',
      group: 'main',
      to: [{type: 'category'}],
      options: {disableNew: true},
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'subcategory',
      title: 'Subcategory',
      description: 'Optional. Only the subcategories of the chosen category are listed.',
      type: 'reference',
      group: 'main',
      to: [{type: 'subcategory'}],
      hidden: ({document}) => !(document?.category as {_ref?: string} | undefined)?._ref,
      options: {
        disableNew: true,
        filter: ({document}) => ({
          filter: 'parent._ref == $category',
          params: {category: (document?.category as {_ref?: string} | undefined)?._ref ?? ''},
        }),
      },
      validation: (r) =>
        r.custom(async (value, context) => {
          const ref = (value as {_ref?: string} | undefined)?._ref
          const category = (context.document?.category as {_ref?: string} | undefined)?._ref
          if (!ref) return true
          const parent = await context.getClient({apiVersion: '2025-01-01'}).fetch('*[_id==$id][0].parent._ref', {id: ref})
          return parent === category || 'This subcategory belongs to a different category. Clear it or pick another.'
        }),
    }),
    defineField({
      name: 'availability',
      title: 'Availability',
      type: 'string',
      group: 'main',
      description: 'Shows as a label on the card, drives the filters and the homepage rows.',
      options: {list: AVAILABILITY_LIST, layout: 'radio'},
    }),
    defineField({name: 'statement', title: 'Statement piece', type: 'boolean', group: 'main', initialValue: false}),
    defineField({
      name: 'price',
      title: 'Price (EGP)',
      type: 'number',
      group: 'main',
      description: 'Numbers only, for example 85000. Leave empty to show "Upon request".',
      validation: (r) => r.min(0),
    }),
    defineField({name: 'collection', title: 'Brand or collection', type: 'string', group: 'main', description: 'For example Baccarat.'}),
    defineField({name: 'supplier', title: 'Supplier', type: 'string', group: 'main'}),
    defineField({
      name: 'materialLine',
      title: 'Short material line',
      type: 'string',
      group: 'main',
      description: 'Under the name on cards, for example "Glass, Metal".',
    }),
    defineField({
      name: 'filterColours',
      title: 'Colour filter',
      type: 'array',
      group: 'main',
      description: 'Which "Colour" filters on the collection pages find this piece.',
      of: [defineArrayMember({type: 'string'})],
      options: {list: FILTER_COLOURS, layout: 'grid'},
    }),
    defineField({
      name: 'materialDetail',
      title: 'Materials in full',
      type: 'string',
      group: 'main',
      description: 'Shown in the Materials section of the product page, for example "Clear crystal, stainless steel, brass".',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 5,
      group: 'main',
      description: 'Optional. A few sentences about the piece, shown on its page under the type and materials. Leave a blank line to start a new paragraph.',
    }),
    defineField({name: 'hidden', title: 'Hide from the site', type: 'boolean', group: 'main', initialValue: false}),
    defineField({name: 'order', title: 'Order in its category', type: 'number', group: 'main', description: 'Its place on its category page (Chandeliers, Pendants...). Lower numbers show first.'}),
    defineField({name: 'homeOrder', title: 'Order on the homepage', type: 'number', group: 'main', description: 'Its place in the homepage row its label puts it in (New, On display, In stock). Lower numbers show first. Empty uses the category order.'}),
    defineField({name: 'allOrder', title: 'Order on All pieces', type: 'number', group: 'main', description: 'Its place on the All pieces page. Pieces with a number come first, lowest first. Empty pieces follow.'}),

    /* ---------- photos ---------- */
    defineField({
      name: 'photos',
      title: 'Photos',
      type: 'array',
      group: 'photos',
      description: 'Drag to reorder. The first is the main photo, the second shows when someone hovers a card.',
      of: [defineArrayMember({type: 'image', options: {hotspot: true}, fields: [defineField({name: 'alt', title: 'Describe the photo', type: 'string'})]})],
      validation: (r) => r.required().min(1),
    }),
    photo('unlit', 'Photo with the light off', 'Optional. Used by the light switch. Same angle as the lit photo.'),
    photo('lit', 'Photo with the light on', 'Optional. Same angle as the unlit photo.'),

    /* ---------- sizes, colours, materials ---------- */
    defineField({
      name: 'sizes',
      title: 'Sizes',
      type: 'array',
      group: 'options',
      description: 'One size shows as a dimension. Two or more show as a size picker.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'size',
          fields: [
            defineField({name: 'label', title: 'Size name', type: 'string', description: 'For example "Small" or "D60".', validation: (r) => r.required()}),
            defineField({name: 'dimensions', title: 'Dimensions', type: 'string', description: 'For example "D600 × H450 mm".'}),
            defineField({name: 'price', title: 'Price for this size (EGP)', type: 'number', description: 'Optional, numbers only. Replaces the main price when chosen.', validation: (r) => r.min(0)}),
          ],
          preview: {select: {title: 'label', subtitle: 'dimensions'}},
        }),
      ],
    }),
    defineField({
      name: 'colours',
      title: 'Colours',
      type: 'array',
      group: 'options',
      description: 'Each colour can have its own photo. Choosing the colour on the site shows that photo.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'colour',
          fields: [
            defineField({name: 'name', title: 'Colour name', type: 'string', validation: (r) => r.required()}),
            defineField({name: 'swatch', title: 'Swatch colour', type: 'string', description: 'Optional hex, for example #B9975B. If empty, the site picks a shade from the name.', validation: (r) => r.regex(/^#([0-9a-fA-F]{6})$/, {name: 'hex'}).warning()}),
            photo('image', 'Photo in this colour', 'The product photographed in this colour.'),
            defineField({name: 'filter', title: 'Filter shade', type: 'string', description: 'Optional. Adds this shade to the Colour filter for the piece.', options: {list: FILTER_COLOURS}}),
          ],
          preview: {select: {title: 'name', media: 'image'}},
        }),
      ],
    }),
    defineField({
      name: 'materials',
      title: 'Material options',
      type: 'array',
      group: 'options',
      description: 'Only when the piece comes in more than one material. Each can have a photo; choosing it on the site shows that photo.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'material',
          fields: [
            defineField({name: 'name', title: 'Material', type: 'string', description: 'For example "Alabaster" or "Brushed brass".', validation: (r) => r.required()}),
            photo('image', 'Photo of this material', 'A close-up of the material, or the product made in it.'),
            defineField({name: 'note', title: 'Short note', type: 'string', description: 'Optional, for example "Each slab is cut by hand".'}),
          ],
          preview: {select: {title: 'name', media: 'image'}},
        }),
      ],
    }),

    /* ---------- details ---------- */
    defineField({
      name: 'specs',
      title: 'Light and technical details',
      type: 'array',
      group: 'details',
      description: 'For example Bulb: E14, 6 × 40 W. Cable: adjustable to 200 cm.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'spec',
          fields: [
            defineField({name: 'label', title: 'Label', type: 'string'}),
            defineField({name: 'value', title: 'Value', type: 'string'}),
          ],
          preview: {select: {title: 'label', subtitle: 'value'}},
        }),
      ],
    }),
  ],
  orderings: [{title: 'Order in its category', name: 'order', by: [{field: 'order', direction: 'asc'}]}, {title: 'Order on the homepage', name: 'homeOrder', by: [{field: 'homeOrder', direction: 'asc'}]}, {title: 'Order on All pieces', name: 'allOrder', by: [{field: 'allOrder', direction: 'asc'}]}],
  preview: {
    select: {title: 'name', subtitle: 'category.singular', media: 'photos.0', hidden: 'hidden'},
    prepare: ({title, subtitle, media, hidden}) => ({title: hidden ? `${title} (hidden)` : title, subtitle, media}),
  },
})

export default product
