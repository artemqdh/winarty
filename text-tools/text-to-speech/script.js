/* ===== Text to Speech Reader — 100% client-side (Web Speech API) ===== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const textArea = $('tts-text');
  const voiceSelect = $('voice-select');
  const rateSlider = $('rate-slider');
  const pitchSlider = $('pitch-slider');
  const rateValue = $('rate-value');
  const pitchValue = $('pitch-value');

  const btnPlay = $('btn-play');
  const btnPause = $('btn-pause');
  const btnResume = $('btn-resume');
  const btnStop = $('btn-stop');
  const statusEl = $('status');

  const synth = window.speechSynthesis;
  let voices = [];
  let speaking = false;
  let paused = false;

  function setStatus(msg, cls) {
    statusEl.textContent = msg || '';
    statusEl.className = 'tool-status' + (cls ? ' ' + cls : '');
  }

  /* ---------- Voice loading ---------- */
  function loadVoices() {
    if (!synth) return;
    voices = synth.getVoices();
    if (!voices.length) return;

    const prevValue = voiceSelect.value;
    voiceSelect.innerHTML = '';

    // English voices first, then everything else
    const sorted = voices.slice().sort((a, b) => {
      const aEn = /^en([-_]|$)/i.test(a.lang) ? 0 : 1;
      const bEn = /^en([-_]|$)/i.test(b.lang) ? 0 : 1;
      if (aEn !== bEn) return aEn - bEn;
      return a.name.localeCompare(b.name);
    });

    sorted.forEach((v, i) => {
      const opt = document.createElement('option');
      opt.value = i;
      opt.textContent = v.name + ' (' + v.lang + ')';
      voiceSelect.appendChild(opt);
    });

    // Restore previous selection if possible
    if (prevValue !== '' && sorted[prevValue]) {
      voiceSelect.value = prevValue;
    } else {
      // Default to a good English voice if available
      const enIdx = sorted.findIndex((v) => /^en([-_]|$)/i.test(v.lang) && /google|samantha|zira|aria|jenny/i.test(v.name));
      voiceSelect.value = enIdx >= 0 ? enIdx : '0';
    }
    voiceSelect._sortedVoices = sorted;
  }

  if (synth) {
    synth.onvoiceschanged = loadVoices;
    loadVoices(); // some browsers populate synchronously
    // Chrome quirk: voices can load late — retry once
    setTimeout(loadVoices, 500);
  } else {
    voiceSelect.innerHTML = '<option>Speech synthesis not supported in this browser</option>';
    btnPlay.disabled = true;
  }

  /* ---------- Slider readouts ---------- */
  rateSlider.addEventListener('input', () => {
    rateValue.textContent = parseFloat(rateSlider.value).toFixed(1);
  });
  pitchSlider.addEventListener('input', () => {
    pitchValue.textContent = parseFloat(pitchSlider.value).toFixed(1);
  });

  /* ---------- Transport state ---------- */
  function setTransport(state) {
    // state: 'idle' | 'playing' | 'paused'
    speaking = state === 'playing';
    paused = state === 'paused';
    btnPlay.disabled = speaking || paused || !synth;
    btnPause.disabled = !(speaking && !paused);
    btnResume.disabled = !paused;
    btnStop.disabled = !(speaking || paused);
    btnPlay.textContent = speaking ? '▶ Playing…' : paused ? '▶ Play' : '▶ Play';
  }

  function getSelectedVoice() {
    const sorted = voiceSelect._sortedVoices || voices;
    const idx = parseInt(voiceSelect.value, 10);
    return sorted[idx] || null;
  }

  /* ---------- Controls ---------- */
  btnPlay.addEventListener('click', () => {
    if (!synth) return;
    const text = textArea.value.trim();
    if (!text) {
      setStatus('Please enter some text first.', 'is-error');
      return;
    }
    synth.cancel(); // stop anything in progress

    const utter = new SpeechSynthesisUtterance(text);
    const voice = getSelectedVoice();
    if (voice) utter.voice = voice;
    utter.rate = parseFloat(rateSlider.value);
    utter.pitch = parseFloat(pitchSlider.value);

    utter.onstart = () => { setTransport('playing'); setStatus('Speaking…'); };
    utter.onend = () => { setTransport('idle'); setStatus('Finished.'); };
    utter.onerror = (e) => {
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      setTransport('idle');
      setStatus('Speech error: ' + e.error, 'is-error');
    };

    synth.speak(utter);
  });

  btnPause.addEventListener('click', () => {
    if (synth && speaking && !paused) {
      synth.pause();
      setTransport('paused');
      setStatus('Paused.');
    }
  });

  btnResume.addEventListener('click', () => {
    if (synth && paused) {
      synth.resume();
      setTransport('playing');
      setStatus('Speaking…');
    }
  });

  btnStop.addEventListener('click', () => {
    if (synth) {
      synth.cancel();
      setTransport('idle');
      setStatus('');
    }
  });

  // Safety: some browsers stall long utterances — nudge every 10s while playing
  setInterval(() => {
    if (speaking && !paused && synth && synth.speaking) {
      synth.resume(); // Chrome bug workaround for long texts
    }
  }, 10000);

  setTransport('idle');
})();
