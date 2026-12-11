// The masses preserve the original finite balance targets. Volumes are original teaching samples in cm³.
const SolidDensityLab = (() => {
  const samples = [
    { mass: 12.5, initial: 17, volume: 5 },
    { mass: 25.4, initial: 22, volume: 10 },
    { mass: 37.8, initial: 23, volume: 12 },
    { mass: 48.2, initial: 19, volume: 14 },
    { mass: 63.5, initial: 24, volume: 15 },
    { mass: 85.0, initial: 16, volume: 20 },
    { mass: 107.3, initial: 27, volume: 16 },
    { mass: 152.6, initial: 21, volume: 20 },
  ];

  function showCylinder(canvas, caption, level, immersedVolume) {
    const major = Math.floor(level / 5) * 5;
    const offset = level - major;
    const mark = offset ? '在 ' + major + ' mL 刻线上方第 ' + offset + ' 小格' : '与 ' + major + ' mL 刻线重合';
    caption.textContent = (immersedVolume ? '样品已完全浸没。' : '量筒内只有水。') + '凹液面最低处' + mark + '。';
    const ctx = canvas.getContext('2d');
    canvas.hidden = !ctx;
    if (!ctx) return;
    const bottom = 244;
    const step = 4.2;
    const y = bottom - level * step;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '14px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('mL', 143, 21);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(52, 24);
    ctx.lineTo(52, bottom);
    ctx.lineTo(126, bottom);
    ctx.lineTo(126, 24);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(54, y - 4);
    ctx.quadraticCurveTo(89, y + 4, 124, y - 4);
    ctx.lineTo(124, bottom - 1);
    ctx.lineTo(54, bottom - 1);
    ctx.closePath();
    ctx.fillStyle = '#267b99';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(54, y - 4);
    ctx.quadraticCurveTo(89, y + 4, 124, y - 4);
    ctx.strokeStyle = '#a5f3fc';
    ctx.stroke();
    if (immersedVolume) {
      // Both the vessel and the solid are cylinders. Their areas scale with squared diameters.
      const diameterRatio = 0.8;
      const width = 70 * diameterRatio;
      const height = immersedVolume * step / (diameterRatio * diameterRatio);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(89 - width / 2, bottom - 1 - height, width, height);
    }
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.textBaseline = 'middle';
    for (let value = 0; value <= 50; value++) {
      const yi = bottom - value * step;
      const numbered = value % 5 === 0;
      ctx.beginPath();
      ctx.moveTo(126, yi);
      ctx.lineTo(numbered ? 145 : 134, yi);
      ctx.stroke();
      if (numbered) ctx.fillText(String(value), 150, yi);
    }
  }

  function mount(section, onImmersion) {
    const find = id => section.querySelector('#' + id);
    const steps = find('displacementSteps');
    const initial = find('initialLevel');
    const final = find('finalLevel');
    const volume = find('measuredVolume');
    const density = find('measuredDensity');
    const effect = find('bubbleEffect');
    const calculation = find('displacementCalculation');
    const recordInitial = find('recordInitial');
    const immerse = find('immerseSolid');
    const recordFinal = find('recordFinal');
    const feedback = find('displacementFeedback');
    const status = find('sampleMeasurement');
    let sequence = 0;
    let trial;

    function begin(sample) {
      trial = { id: ++sequence, sample, mass: null, before: null, immersed: false, after: null, complete: false };
      for (const field of [initial, final, volume, density, effect]) field.value = '';
      initial.disabled = recordInitial.disabled = false;
      immerse.disabled = final.disabled = recordFinal.disabled = calculation.disabled = true;
      steps.hidden = true;
      feedback.textContent = '';
      status.textContent = '样品 ' + trial.id + ' 待称量。先用上方天平称出它的质量。';
    }

    function confirmMass(reading) {
      if (trial.mass !== null || reading !== trial.sample.mass) return;
      trial.mass = reading;
      status.textContent = '样品 ' + trial.id + ' · 天平读数 ' + reading.toFixed(1) + ' g。将它用于本轮排水测量。';
      steps.hidden = false;
      showCylinder(find('cylinderCanvas'), find('cylinderScale'), trial.sample.initial, 0);
      feedback.textContent = '先读出浸没前的液面。';
    }

    recordInitial.addEventListener('click', () => {
      if (trial.mass === null || trial.before !== null) return;
      if (initial.valueAsNumber !== trial.sample.initial) {
        feedback.textContent = '重读浸没前的凹液面最低处，每小格为 1 mL。';
        return;
      }
      trial.before = initial.valueAsNumber;
      initial.disabled = recordInitial.disabled = true;
      immerse.disabled = false;
      feedback.textContent = '已记录 ' + trial.before + ' mL。现在将同一块固体完全浸没。';
    });

    immerse.addEventListener('click', () => {
      if (trial.before === null || trial.immersed) return;
      trial.immersed = true;
      status.textContent = '样品 ' + trial.id + ' 已入量筒。天平图保留浸没前的称量记录 ' + trial.mass.toFixed(1) + ' g。';
      onImmersion();
      immerse.disabled = true;
      final.disabled = recordFinal.disabled = false;
      showCylinder(find('cylinderCanvas'), find('cylinderScale'), trial.sample.initial + trial.sample.volume, trial.sample.volume);
      feedback.textContent = '样品已浸没，水无溅出、样品表面无气泡。读出新的液面。';
    });

    recordFinal.addEventListener('click', () => {
      if (!trial.immersed || trial.after !== null) return;
      if (final.valueAsNumber !== trial.sample.initial + trial.sample.volume) {
        feedback.textContent = '请读出浸没后的整条液面刻度，体积差在下一步计算。';
        return;
      }
      trial.after = final.valueAsNumber;
      final.disabled = recordFinal.disabled = true;
      calculation.disabled = false;
      feedback.textContent = '本轮已记录质量 ' + trial.mass.toFixed(1) + ' g，液面从 ' + trial.before + ' mL 到 ' + trial.after + ' mL。';
    });

    find('checkDisplacement').addEventListener('click', () => {
      if (trial.after === null || trial.complete) return;
      const displaced = trial.after - trial.before;
      const result = (trial.mass / displaced).toFixed(2);
      if (volume.valueAsNumber !== displaced) {
        feedback.textContent = '固体体积等于浸没后液面读数减去浸没前液面读数，1 mL 对应 1 cm³。';
        return;
      }
      if (density.valueAsNumber !== Number(result)) {
        feedback.textContent = '将本轮天平质量除以刚求出的固体体积，再将结果四舍五入到小数点后两位。';
        return;
      }
      if (effect.value !== 'low') {
        feedback.textContent = '气泡也会排开水。想一想，质量相同，分母偏大时所算密度会怎样。';
        return;
      }
      trial.complete = true;
      calculation.disabled = true;
      feedback.textContent = '气泡使排水体积偏大、所算密度偏小。当前无气泡的模拟结果可与材料参考值比较，确认材质还需其他证据。';
      const row = document.createElement('li');
      row.textContent = '样品 ' + trial.id + ' · ' + trial.mass.toFixed(1) + ' g，' +
        trial.before + ' → ' + trial.after + ' mL，体积 ' + displaced + ' cm³，密度 ' + result + ' g/cm³。';
      find('displacementResults').appendChild(row);
      find('displacementHistory').hidden = false;
    });
    return { begin, confirmMass, isImmersed: () => trial.immersed };
  }

  return { samples, mount };
})();
