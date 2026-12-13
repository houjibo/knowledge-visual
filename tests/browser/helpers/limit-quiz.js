const answers = [1, 2, 1, 1, 0, 1, 0, 2];
const url = (process.env.KV_PUBLISHED_BASE_URL || '/') + 'math/uni/limit.html';
async function openLimitQuiz(page) {
  await page.goto(url);
  await page.locator('[data-mode="quiz"]').click();
  await page.locator('#quizHeading').waitFor();
}
async function question(page, index) {
  let current = Number((await page.locator('#quizHeading').textContent()).match(/^第(\d+)\/8题/)[1]) - 1;
  while (current < index) { await page.locator('#nextQ').press('Enter'); current++; }
  while (current > index) { await page.locator('#prevQ').press('Enter'); current--; }
}
async function choose(page, index, choice = answers[index]) {
  await question(page, index);
  await page.locator(`.quiz-opt[data-oi="${choice}"]`).press('Enter');
}
async function fiveCorrect(page) {
  for (let index = 0; index < 5; index++) await choose(page, index);
}
const rawProgress = page => page.evaluate(() => localStorage.getItem('kv-math-progress-v2'));
module.exports = {answers, url, openLimitQuiz, question, choose, fiveCorrect, rawProgress};
