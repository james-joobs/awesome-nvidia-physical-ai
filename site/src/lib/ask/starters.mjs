/** First questions for a new visitor, taken from the reviewed cards on the Ask page. */
export const STARTER_IDS = ['start-big-picture', 'start-no-gpu', 'sim-midair', 'start-industry'];
export function homeStarters(usecases) {
  const cards = new Map(usecases.categories.flatMap((c) => c.cards).map((card) => [card.id, card]));
  return STARTER_IDS.map((id) => {
    if (!cards.has(id)) throw new Error(`Missing starter question ${id}`);
    return cards.get(id);
  });
}
