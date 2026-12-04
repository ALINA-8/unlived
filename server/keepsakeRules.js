const CATEGORY_GROUPS = [
  "Homemade food and baking",
  "Clothing and laundry",
  "Personal care",
  "Groceries and snacks",
  "Household repairs",
  "Creative materials",
  "Family and relationships",
  "Childhood belongings",
  "Sports and movement",
  "Entertainment and leisure",
  "Travel and transport",
  "Unexpected everyday incidents",
  "Seasonal belongings",
  "Shared meals",
  "Unfinished personal projects",
  "Kitchen utensils",
  "Secondhand purchases",
  "Borrowed belongings",
  "Damaged or repaired objects",
  "Gifts and small surprises",
  "Comfort and relaxation",
  "Technology and accessories",
  "Music and cultural experiences",
  "Gardening and plants",
  "Furniture and decoration",
  "Personal collections",
  "Outdoor activities",
  "Ordinary household supplies",
  "Handmade objects",
  "Objects associated with waiting"
];

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));

    [result[i], result[j]] =
      [result[j], result[i]];
  }

  return result;
}

function createKeepsakePlan() {
  const categories = shuffle(CATEGORY_GROUPS);

  return {
    A: categories.slice(0, 7),
    B: categories.slice(7, 14),
    C: categories.slice(14, 21)
  };
}

function buildKeepsakeRules(id, plan) {
  const categories =
    plan?.[id] ||
    shuffle(CATEGORY_GROUPS).slice(0, 7);

  return `
=========================================
UNLIVED 6.4 — EVERYDAY OBJECTS
=========================================

These rules override earlier object
suggestions and souvenir restrictions.

The package is a symbolic collection
of moments from a possible future.

It is not a literal postal parcel.

An object may be perishable, consumed,
borrowed, damaged, repaired, unfinished,
temporary or too large to mail.

Preserve the exact object count and
JSON schema required by the base archive.

Prefer physical everyday objects whenever
the existing kind requirements allow.

Do not turn every package into a collection
of tickets, receipts and documents.

=========================================
CATEGORY INSPIRATION
=========================================

${categories.map(
  (category, index) =>
    (index + 1) + ". " + category
).join(String.fromCharCode(10))}

Use these categories as inspiration,
not as mandatory requirements.

Choose different categories for
different physical objects.

If a category does not fit the user's
actual circumstances, replace it.

Never invent a profession, relationship
or hobby just to justify an object.

=========================================
ORDINARY HUMAN LIFE
=========================================

Imagine what could actually be found:

- in a refrigerator
- inside a wardrobe
- beside a bed
- on a kitchen counter
- inside a shopping bag
- on a bathroom shelf
- in a shared apartment
- inside a backpack
- on a windowsill
- under a sofa
- on a dining table
- inside a laundry basket

Objects can represent ordinary comfort,
inconvenience, affection, boredom,
uncertainty or practical necessity.

They do not need to be beautiful,
valuable or deeply sentimental.

At least one object should represent
an ordinary everyday moment.

At least one should reveal something
specific about this imagined lifestyle.

Where appropriate, include an imperfect,
unfinished, worn or repaired object.

=========================================
CREATIVE EXAMPLES
=========================================

A homemade apple pie.
A shirt ironed by a family member.
An opened chocolate wrapper.
A chipped dinner plate.
A repaired pair of headphones.
A secondhand winter coat.
A half-finished knitted scarf.
A container of homemade soup.
A broken umbrella.
A packet of biscuits.
A takeaway coffee.
A worn pair of slippers.
A scratched frying pan.
A box of sewing materials.
A borrowed bicycle helmet.
A half-used tube of paint.
A faded pillowcase.
A bag of fresh oranges.
A small birthday cake.
A repaired table lamp.
A folded blanket.
A used film roll.
A pair of wet shoes.

These are examples of diversity.

Do not mechanically reuse this list.
Invent different objects for each life.

=========================================
AVOID GENERIC FILLER
=========================================

Do not default to:

- notebooks
- pens
- keychains
- apartment keys
- blank postcards
- dried flowers
- pressed leaves
- souvenir magnets
- generic bracelets
- motivational cards

Such objects are acceptable only if
the user's specific circumstances
make them particularly relevant.

Do not repeat the same physical
object category within one package.

=========================================
PERSONAL CONNECTION
=========================================

Each object must have a concrete
reason for appearing in this archive.

The content field describes the object.

The meaning field describes the actual
moment or experience connected to it.

Do not write abstract motivational
or philosophical explanations.

Keep descriptions short and natural.

A small ordinary detail can be enough.

Connect objects to existing messages,
calendar events, notes or photographs
when it feels natural.

All linked artifact IDs must exist.

The letter should remain independent.
Do not list or explain the objects
inside the letter.

=========================================
HEALTH AND PERSONAL CARE
=========================================

Ordinary personal care items are allowed.

Do not invent medical diagnoses,
prescriptions or treatment instructions.

Medication-related objects should only
appear when supported by the user's context.

=========================================
VISUAL SEARCH
=========================================

For photographed objects, use the
existing kind "physical".

Describe only what is visible.

For example:

Title: The shirt my mother ironed
imageQuery: folded cotton shirt
imageSubject: cotton shirt
imageRequired: ["shirt"]
imageAlternatives:
  ["folded white shirt", "ironed shirt"]

The personal story belongs in meaning,
not in the image search query.

Every physical object must have:

- imageQuery
- imageSubject
- imageRequired
- imageAlternatives
- imageAvoid

Use short English search queries.

Never invent image URLs.

Do not require readable fictional
names or personalized text in photographs.

Keep rendered receipts and tickets
in their existing formats.

=========================================
LANGUAGE
=========================================

Write titles, descriptions, meanings,
letters and all other archive content
in natural English.

Preserve proper names when appropriate.

=========================================
FINAL OBJECT CHECK
=========================================

Before returning JSON, silently check:

1. Are the objects genuinely different?
2. Do they belong to this particular life?
3. Are their descriptions concrete?
4. Are their dates consistent?
5. Do their digital links exist?
6. Can their physical appearance
   be represented by a photograph?
7. Are they free from generic filler?

Preserve the complete original archive.
Return only the requested JSON.
`;
}

module.exports = {
  createKeepsakePlan,
  buildKeepsakeRules
};
