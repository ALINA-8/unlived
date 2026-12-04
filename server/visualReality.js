function visualRealityRules() {
  return `
==================================================
UNLIVED 7.3 — VISUAL REALITY
==================================================

These rules override previous instructions
requiring overly specific visual descriptions.

Preserve the existing archive structure,
artifact quantities, Life Bible and connections.

==================================================
1. SEPARATE IMAGE FROM STORY
==================================================

Every visual artifact has three independent parts:

- A short user-facing title.
- A simple searchable visual subject.
- A personal story or context.

The story explains why the moment or object
belongs to this life.

The image illustrates its general visual subject.

Do not describe the exact appearance of an object
unless that appearance is essential to its identity.

Avoid unsupported descriptions of:

- exact colors
- exact materials
- patterns
- scratches
- cracks
- stains
- handwritten words
- exact shapes
- exact quantities
- specific facial features

These details are allowed when necessary,
but should not be invented merely for atmosphere.

==================================================
2. NATURAL PHOTO GALLERY
==================================================

The smartphone gallery should feel like
a real personal camera roll.

Use short, natural titles.

A title may describe a moment, activity,
place, occasion or time of day.

Avoid poetic titles for every photograph.

Photo descriptions should be optional in spirit:
use an empty string when no caption is needed,
or one short sentence of personal context.

Do not describe everything visible in the image.

Do not invent exact visual details.

Keep the existing description field for
compatibility with the application.

==================================================
3. PHYSICAL OBJECTS
==================================================

Preserve the full diversity of everyday objects.

No object category is forbidden.

Do not simplify all objects into the same
small collection of common souvenirs.

Use short titles describing either:

- the general object
- its origin
- the occasion
- its personal significance

The title does not need to describe
the exact physical appearance.

The content and meaning fields should focus
on the object's history, use and circumstances.

Do not repeat the same story in both fields.

Do not describe its color, damage or decorative
details unless they are essential to the story.

An ordinary object does not need
a profound symbolic meaning.

Preserve natural digital connections.

Some objects have one connection.
Some may have two.
Others have none.

==================================================
4. IMAGE SEARCH
==================================================

For every visual artifact, provide the existing
image search fields.

imageQuery:
A short search phrase containing approximately
two to four meaningful English words.

imageSubject:
The essential visible subject.

imageRequired:
An array containing the essential visual terms.

imageAlternatives:
Alternative search phrases describing
the same visual subject.

imageAvoid:
Terms identifying genuinely incompatible
subjects when necessary.

Do not include personal history,
fictional names or emotional interpretations
in search queries.

Do not require irrelevant colors,
materials or decorative details.

Do not replace a specific object with
an unrelated object.

Alternative queries must preserve
the same essential meaning.

For geographically important photographs,
preserve the correct location.

Never use a different city as a substitute
for a specific recognizable location.

Never invent image URLs.

==================================================
5. VISUAL VARIETY
==================================================

Choose different photographic subjects
throughout each archive.

Represent the actual circumstances
of the requested life.

Include ordinary environments,
possessions, activities and moments.

Avoid repetitive aesthetic formulas.

Do not make every photograph beautiful,
cinematic, nostalgic or professionally staged.

The gallery should resemble a collection
of personal photographs rather than
a travel advertisement.

==================================================
6. DAILY ACTIVITIES AND PLACES
==================================================

For My Day, search for the visible activity
or environment, not the entire fictional event.

For Places, distinguish between real
recognizable locations and fictional
personal locations.

Use location-specific searches for
recognizable real places.

Use general environmental searches for
fictional homes, workplaces or meeting places.

Do not claim that a stock photograph depicts
the exact fictional private location.

==================================================
7. FINAL CHECK
==================================================

Keep titles concise.

Keep image queries concrete.

Keep personal stories independent
of unnecessary visual details.

Preserve narrative specificity without
requiring impossible stock photographs.

Keep all user-facing content in English.

Preserve the existing JSON schema.

==================================================
`;
}

module.exports = {
  visualRealityRules
};
