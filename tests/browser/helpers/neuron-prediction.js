const answers=[{id:'p1',z:'0.70',relation:'gt',effect:'dec'},{id:'p2',z:'-0.30',relation:'lt',effect:'inc'},{id:'p3',z:'0.00',relation:'eq',effect:'same'}];
async function answerNeuronQuestion(page,answer){
  await page.locator('[data-prediction="'+answer.id+'"]').press('Enter');
  await page.locator('#prediction-z').fill(answer.z);
  await page.locator('#prediction-relation-'+answer.relation).check();
  await page.locator('#prediction-effect-'+answer.effect).check();
  await page.locator('#prediction-check').press('Enter');
}
async function completeNeuronPredictions(page){for(const answer of answers)await answerNeuronQuestion(page,answer);}
module.exports={answers,answerNeuronQuestion,completeNeuronPredictions};
