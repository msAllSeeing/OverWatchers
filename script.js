const gate = document.getElementById('gate');
const site = document.getElementById('site');
const enterBtn = document.getElementById('enter');
const backToGate = document.getElementById('backToGate');
const musicToggle = document.getElementById('musicToggle');
const loginForm = document.getElementById('memberLogin');
const memberPassword = document.getElementById('memberPassword');
const loginStatus = document.getElementById('loginStatus');
const membersArea = document.getElementById('membersArea');
const lockArea = document.getElementById('lockArea');
const newsletterForm = document.getElementById('newsletterForm');
const signupStatus = document.getElementById('signupStatus');

const memberPass = 'Overwatchers2026';
let audioCtx;
let playing = false;
let masterGain;
let oscillators = [];

function showSite() {
  gate.hidden = true;
  site.hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showGate() {
  site.hidden = true;
  gate.hidden = false;
  stopAmbient();
  musicToggle.setAttribute('aria-pressed', 'false');
  musicToggle.textContent = 'Music Off';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

enterBtn?.addEventListener('click', showSite);
backToGate?.addEventListener('click', showGate);

function createNoiseBuffer(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.18;
  }
  return buffer;
}

function startAmbient() {
  if (playing) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.03;
  masterGain.connect(audioCtx.destination);

  const melodyFreqs = [220, 246.94, 261.63, 293.66];
  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain1 = audioCtx.createGain();
  const gain2 = audioCtx.createGain();
  osc1.type = 'triangle';
  osc2.type = 'sine';
  gain1.gain.value = 0.22;
  gain2.gain.value = 0.12;
  osc1.connect(gain1).connect(masterGain);
  osc2.connect(gain2).connect(masterGain);
  osc1.start();
  osc2.start();

  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 650;
  const noiseGain = audioCtx.createGain();
  noiseGain.gain.value = 0.22;
  const noiseSource = audioCtx.createBufferSource();
  noiseSource.buffer = createNoiseBuffer(audioCtx);
  noiseSource.loop = true;
  noiseSource.connect(filter).connect(noiseGain).connect(masterGain);
  noiseSource.start();

  let step = 0;
  const interval = setInterval(() => {
    if (!audioCtx || audioCtx.state === 'closed') {
      clearInterval(interval);
      return;
    }
    const freq = melodyFreqs[step % melodyFreqs.length];
    osc1.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.2);
    osc2.frequency.setTargetAtTime(freq * 1.5, audioCtx.currentTime, 0.25);
    step += 1;
  }, 1600);

  oscillators = [osc1, osc2, noiseSource, interval];
  playing = true;
}

function stopAmbient() {
  if (!playing) return;
  try {
    oscillators[0]?.stop();
    oscillators[1]?.stop();
    oscillators[2]?.stop();
    clearInterval(oscillators[3]);
    audioCtx?.close();
  } catch (e) {}
  oscillators = [];
  audioCtx = null;
  playing = false;
}

musicToggle?.addEventListener('click', async () => {
  if (!playing) {
    startAmbient();
    musicToggle.setAttribute('aria-pressed', 'true');
    musicToggle.textContent = 'Music On';
  } else {
    stopAmbient();
    musicToggle.setAttribute('aria-pressed', 'false');
    musicToggle.textContent = 'Music Off';
  }
});

loginForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  if (memberPassword.value === memberPass) {
    membersArea.hidden = false;
    loginStatus.textContent = 'Quarters unlocked.';
    memberPassword.value = '';
  } else {
    membersArea.hidden = true;
    loginStatus.textContent = 'Wrong password. Try again.';
  }
});

lockArea?.addEventListener('click', () => {
  membersArea.hidden = true;
  loginStatus.textContent = 'Quarters locked.';
});

newsletterForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('signupName').value.trim();
  const email = document.getElementById('signupEmail').value.trim();
  const reason = document.getElementById('signupReason').value.trim();

  const saved = JSON.parse(localStorage.getItem('overwatchers_signups') || '[]');
  saved.push({ name, email, reason, submittedAt: new Date().toISOString() });
  localStorage.setItem('overwatchers_signups', JSON.stringify(saved));

  signupStatus.textContent = `${name}, you have been added to the local crew signup list. Connect this form to a newsletter service later to receive real email submissions.`;
  newsletterForm.reset();
});
