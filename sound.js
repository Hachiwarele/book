let audio;

export function playPaper(kind) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  try {
    audio ??= new Audio();
    if (audio.state === 'suspended') audio.resume().catch(() => {});
    if (audio.state === 'closed') return;
    const duration = kind === 'open' ? 0.24 : 0.12;
    const count = Math.round(audio.sampleRate * duration);
    const buffer = audio.createBuffer(1, count, audio.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < count; index++) {
      const t = index / count;
      samples[index] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 2 * (1 - .7 * t);
    }
    const paper = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const volume = audio.createGain();
    const start = audio.currentTime;
    paper.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(675, start);
    filter.frequency.exponentialRampToValueAtTime(kind === 'open' ? 1850 : 390, start + duration);
    filter.Q.value = .66;
    volume.gain.value = .13;
    paper.connect(filter).connect(volume).connect(audio.destination);
    paper.onended = () => { paper.disconnect(); filter.disconnect(); volume.disconnect(); };
    paper.start();
  } catch {
    // The paper motion still works when audio is unavailable.
  }
}
