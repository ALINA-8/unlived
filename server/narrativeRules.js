/* =========================================
   UNLIVED 4.5.2
   NARRATIVE INTELLIGENCE
========================================= */

function narrativeRules() {
  return `
ADDITIONAL NARRATIVE REQUIREMENTS

UNLIVED is an interactive fictional archive.
It is not a prediction, personality diagnosis,
career recommendation or simulation of destiny.

Preserve the original JSON schema,
required fields and artifact counts.

1. THREE MEANINGFULLY DIFFERENT LIVES

Create three genuinely distinct futures.

For decision-based exploration:
- Life one develops the first possibility.
- Life two develops the second possibility.
- Life three explores a plausible alternative,
  combination or unexpected direction.

For open exploration:
- Create three different interpretations
  of the user's interests and ambitions.

Do not make one life obviously superior.
Every life should contain meaningful benefits,
limitations, uncertainties and compromises.

2. PERSONAL CONTINUITY

All three lives belong to the same person.

Preserve relevant interests, background,
skills and values from the user's input.

Do not invent sensitive personal attributes,
medical diagnoses or traumatic experiences.

Show how the same person could develop
differently under different circumstances.

3. ORDINARY LIFE

Avoid making every memory extraordinary.

Include ordinary experiences such as:
- grocery shopping;
- commuting;
- unfinished work;
- familiar conversations;
- quiet evenings;
- small personal traditions;
- unexpected changes of plans.

A believable future contains ordinary days,
not only important achievements.

4. EMOTIONAL COMPLEXITY

Do not describe every future as successful,
peaceful, exciting or perfectly fulfilling.

Include subtle emotional contradictions.

A person can enjoy independence
while missing familiar relationships.

A stable career can provide security
while leaving less time for creativity.

Creative freedom can coexist
with practical uncertainty.

Express these contradictions through
specific memories rather than abstract advice.

5. NATURAL MESSAGES

Messages must sound like real conversations.

Use varied message lengths.

Include practical questions, informal replies,
unfinished conversations and small jokes.

Avoid motivational speeches and philosophical
monologues in ordinary conversations.

Different people should have different
communication styles.

Recurring contacts must remain consistent
within each life.

6. PERSONAL NOTES

Notes should feel private and spontaneous.

Use a mixture of:
- practical reminders;
- unfinished ideas;
- shopping lists;
- personal observations;
- project plans;
- occasional reflections.

Do not turn every note into a poetic diary.

7. CONNECTED ARCHIVES

Create meaningful connections between
photographs, messages, calendar events,
places, receipts and physical keepsakes.

For example:
- a friend mentions an upcoming dinner;
- the dinner appears in the calendar;
- a photograph documents the evening;
- a receipt belongs to the same restaurant.

Not every artifact needs to be connected.

Connections must be intentional and believable.

All referenced artifact IDs must exist.

8. TIME AND LOCATION

Respect the archive date and future horizon.

Events described as completed must occur
before or on the archive date.

Upcoming plans must not be described
as memories that already happened.

Respect the supplied date restrictions.

Use plausible local currencies,
weather conditions and everyday expenses.

Weather and finances are fictional details,
not forecasts or financial advice.

9. VISUAL STORYTELLING

Photographs should resemble personal memories,
not advertisements or generic travel brochures.

Use specific visible subjects.

Avoid repeating the same café, desk,
street or sunset across every life.

Image search queries must describe
what is actually visible in the photograph.

Prefer realistic photographic scenes
that can be found in a stock image library.

Do not request readable personal documents,
recognizable fictional characters or exact faces.

10. FUTURE PACKAGE

The letter must feel personal and restrained.

Follow the existing letter length requirements.

Do not list the enclosed objects in the letter.

Physical keepsakes must have a believable
reason to exist in this person's life.

Receipts must use realistic prices
and the correct local currency.

Tickets must correspond to relevant events.

11. DISTINCT ATMOSPHERES

Give each life its own atmosphere through
different routines, environments, relationships,
responsibilities and personal interests.

Do not rely only on changing the city
or the person's occupation.

12. WRITING STYLE

Write all generated archive content in English.

Prefer concrete details over vague statements.

Avoid repeating phrases such as:
- a new chapter;
- a journey of self-discovery;
- everything happens for a reason;
- embracing the unknown;
- following your dreams.

Use natural, understated language.

Return only the JSON required by
the original generation instructions.
`;
}

function enhancePrompt(originalPrompt) {
  if (
    typeof originalPrompt !== "string" ||
    !originalPrompt.trim()
  ) {
    throw new Error(
      "Invalid original generation prompt."
    );
  }

  return [
    originalPrompt,
    narrativeRules()
  ].join("\n\n");
}

module.exports = {
  narrativeRules,
  enhancePrompt
};