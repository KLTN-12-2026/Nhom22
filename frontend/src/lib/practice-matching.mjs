export function normalizeMatchingAnswers({ cotTrai = [], cotPhai = [] }, saved) {
  const validMeanings = new Set(cotPhai.map(({ id }) => id));
  const usedMeanings = new Set();
  const answers = {};

  for (const { id } of cotTrai) {
    const meaning = saved?.[id];
    if (!validMeanings.has(meaning) || usedMeanings.has(meaning)) continue;
    answers[id] = meaning;
    usedMeanings.add(meaning);
  }

  return answers;
}

export function unavailableMeaningIds(answers, leftId) {
  const unavailable = new Set();
  for (const [id, meaning] of Object.entries(answers)) {
    if (id !== leftId && meaning) unavailable.add(meaning);
  }
  return unavailable;
}
