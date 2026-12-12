// All audio is synthesized locally after a user gesture.
const cabinSound = (() => {
  let ac, noise, bus, fire, music, crackleId, clock, phraseAt;
  function gain(target, value) {
    const g = ac.createGain();
    g.gain.value = value;
    g.connect(target);
    return g;
  }
  function noiseLayer(target, type, hz, level, at, duration) {
    const src = ac.createBufferSource(), eq = ac.createBiquadFilter();
    src.buffer = noise;
    if (!duration) target.sources.push(src);
    src.loop = true;
    eq.type = type;
    eq.frequency.value = hz;
    eq.Q.value = .65;
    const levelNode = gain(target, level);
    src.connect(eq).connect(levelNode);
    src.start(at, Math.random() * 4);
    if (duration) {
      levelNode.gain.setValueAtTime(level, at);
      levelNode.gain.exponentialRampToValueAtTime(.00001, at + duration);
      src.stop(at + duration);
    }
    return levelNode;
  }
  function start() {
    if (!ac) {
      ac = new AudioContext();
      const limit = ac.createDynamicsCompressor();
      limit.connect(ac.destination);
      bus = gain(limit, .63);
      noise = ac.createBuffer(2, ac.sampleRate * 6, ac.sampleRate);
      for (let n = 0; n < 2; n++) {
        const a = noise.getChannelData(n);
        for (let i = 0; i < a.length; i++) a[i] = 2 * Math.random() - 1;
      }
    }
    return ac.resume();
  }
  function pop() {
    if (!fire) return;
    const now = ac.currentTime;
    const amp = .025 + Math.random() ** 4 * .38;
    noiseLayer(fire, 'bandpass', 450 + Math.random() * 2200, amp, now, .025 + .12 * Math.random());
    if (amp > .2) {
      noiseLayer(fire, 'lowpass', 540, amp, now, .18);
      noiseLayer(fire, 'highpass', 1900, .055, now + .05, .04);
    }
    crackleId = setTimeout(pop, 40 + Math.random() ** 2 * 530);
  }
  function fade(node) {
    node.gain.setTargetAtTime(0, ac.currentTime, .09);
    setTimeout(() => node.disconnect(), 700);
  }
  function toggleFire(on) {
    if (on) {
      fire = gain(bus, 0);
      fire.sources = [];
      fire.gain.setTargetAtTime(1, ac.currentTime, .3);
      const embers = noiseLayer(fire, 'lowpass', 235, .9, ac.currentTime);
      noiseLayer(fire, 'lowpass', 1050, .085, ac.currentTime);
      const lfo = ac.createOscillator();
      lfo.frequency.value = .24;
      lfo.connect(gain(embers.gain, .21));
      lfo.start();
      fire.sources.push(lfo);
      pop();
    } else {
      clearTimeout(crackleId);
      fire.sources.forEach(s => s.stop(ac.currentTime + .6));
      fade(fire);
      fire = null;
    }
  }
  function bell(hz, when, power, target) {
    for (const [part, amount, tail] of [[1,1,3.6],[2,.21,1.9],[3.01,.09,1.15],[5.4,.035,.29]]) {
      const osc = ac.createOscillator(), env = gain(target, 0);
      osc.frequency.value = hz * part;
      env.gain.setValueAtTime(0, when);
      env.gain.linearRampToValueAtTime(amount * power, when + .009);
      env.gain.exponentialRampToValueAtTime(.00001, when + tail);
      osc.connect(env);
      osc.start(when);
      osc.stop(when + tail);
    }
  }
  // A quiet music box in 6/8. Schedule a bar ahead on the audio clock.
  const score = [
    [48,55,64, 79,81,79,76], [48,55,64, 79,81,79,76],
    [43,55,62, 86,86,83], [48,55,64, 84,84,79],
    [41,53,60, 81,81,84,83,81], [48,55,64, 79,81,79,76],
    [41,53,60, 81,81,84,83,81], [48,55,64, 79,81,79,76],
    [43,55,62, 86,86,89,86,83], [48,55,64, 84,88],
    [48,55,64, 84,79,76,79,77,74], [48,55,64, 72], []
  ];
  const frequency = midi => 440 * 2 ** ((midi - 69) / 12);
  function toggleMusic(on) {
    if (!on) {
      clearInterval(clock);
      fade(music);
      music = null;
      return;
    }
    music = gain(bus, .68);
    let index = 0;
    phraseAt = ac.currentTime + .04;
    const step = .44;
    function schedule() {
      if (!music || phraseAt > ac.currentTime + .8) return;
      if (phraseAt < ac.currentTime) phraseAt = ac.currentTime + .03;
      const bar = score[index++ % score.length];
      const beats = [[],[0],[0,3],[0,2,4],[0,1.5,2,3],[0,1.5,2,3,4],[0,1,2,3,4,5]][Math.max(0,bar.length - 3)];
      bar.forEach((midi, i) => {
        const beat = i < 3 ? [0,1,3][i] : beats[i-3];
        bell(frequency(midi), phraseAt + beat * step, i < 3 ? .079 : .135, music);
      });
      phraseAt += step * 6;
    }
    schedule();
    clock = setInterval(schedule, 200);
  }
  return {start, toggleFire, toggleMusic, chime() {
    if (music) [84,88,91,96].forEach((m,i) => bell(frequency(m), ac.currentTime + i * .11, .07, music));
  }};
})();
