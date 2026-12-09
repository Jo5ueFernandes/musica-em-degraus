'use strict';

const pitchNames = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const pitchLetters = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const solfege = ['Dó', 'Ré', 'Mi', 'Fá', 'Sol', 'Lá', 'Si'];
const naturalPitches = [0, 2, 4, 5, 7, 9, 11];
const majorScale = [0, 2, 4, 5, 7, 9, 11];
const qualities = {
  major: { name: 'Maior', suffix: '', third: 4, fifth: 7 },
  minor: { name: 'Menor', suffix: 'm', third: 3, fifth: 7 },
  diminished: { name: 'Diminuto', suffix: '°', third: 3, fifth: 6 },
};
const guitarTuning = [40, 45, 50, 55, 59, 64];
const openGuitar = {
  C: [-1, 3, 2, 0, 1, 0], D: [-1, -1, 0, 2, 3, 2], Dm: [-1, -1, 0, 2, 3, 1],
  E: [0, 2, 2, 1, 0, 0], Em: [0, 2, 2, 0, 0, 0], G: [3, 2, 0, 0, 0, 3],
  A: [-1, 0, 2, 2, 2, 0], Am: [-1, 0, 2, 2, 1, 0],
};

function pitchClass(pitch) {
  return (pitch % 12 + 12) % 12;
}

function spellPitch(pitch, letter) {
  const offset = pitchClass(pitch - naturalPitches[letter] + 6) - 6;
  return pitchLetters[letter] + (offset < 0 ? 'b'.repeat(-offset) : '#'.repeat(offset));
}

function chordNotes(root, rootName, quality) {
  const letter = pitchLetters.indexOf(rootName[0]);
  return [0, quality.third, quality.fifth].map((interval, i) => {
    const degree = (letter + 2 * i) % 7;
    const name = spellPitch(root + interval, degree);
    return { name, solfege: solfege[degree] + name.slice(1).replaceAll('#', '♯').replaceAll('b', '♭'), midi: 60 + root + interval };
  });
}

function guitarFrets(root, quality) {
  const open = openGuitar[pitchNames[root] + qualities[quality].suffix];
  if (open) return open;
  const eFret = pitchClass(root - 4);
  const aFret = pitchClass(root - 9);
  if (quality === 'diminished') return [-1, aFret, aFret + 1, aFret + 2, aFret + 1, -1];
  const isMinor = quality === 'minor';
  return eFret <= aFret
    ? [eFret, eFret + 2, eFret + 2, eFret + (isMinor ? 0 : 1), eFret, eFret]
    : [-1, aFret, aFret + 2, aFret + 2, aFret + (isMinor ? 1 : 2), aFret];
}

function musicSvg(parent, dimensions, label) {
  const svg = musicMark(parent, 'svg', { viewBox: dimensions, role: 'img', 'aria-label': label });
  return svg;
}

function musicMark(parent, tag, attributes, label) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
  if (label !== undefined) node.textContent = label;
  parent.append(node);
  return node;
}

function musicLine(parent, x1, y1, x2, y2, width = 1) {
  return musicMark(parent, 'line', { x1, y1, x2, y2, 'stroke-width': width, stroke: 'currentColor' });
}

function drawGuitar(parent, label, frets) {
  const pressed = frets.filter(fret => fret > 0);
  const start = Math.max(1, Math.max(...pressed) - 3);
  const strings = ['Mi grave', 'Lá', 'Ré', 'Sol', 'Si', 'Mi agudo'];
  const positions = frets.map((fret, i) => strings[i] + (fret < 0 ? ' abafada' : fret === 0 ? ' solta' : ' casa ' + fret));
  const svg = musicSvg(parent, '0 0 220 180', label + ' no violão. ' + positions.join(', '));
  svg.setAttribute('class', 'guitar-diagram');
  for (let i = 0; i <= 4; i++) musicLine(svg, 40, 36 + i * 25, 180, 36 + i * 25, i === 0 && start === 1 ? 4 : 1);
  musicMark(svg, 'text', { x: 33, y: 54, 'text-anchor': 'end', fill: 'currentColor', 'font-size': 12 }, start + 'ª');
  frets.forEach((fret, i) => {
    const x = 40 + i * 28;
    musicLine(svg, x, 36, x, 136);
    if (fret < 1) musicMark(svg, 'text', { x, y: 26, 'text-anchor': 'middle', fill: 'currentColor' }, fret < 0 ? '×' : '○');
    else musicMark(svg, 'circle', { cx: x, cy: 48.5 + (fret - start) * 25, r: 7, class: 'guitar-dot' });
    musicMark(svg, 'text', { x, y: 158, 'text-anchor': 'middle', fill: 'currentColor', 'font-size': 13 }, ['Mi', 'Lá', 'Ré', 'Sol', 'Si', 'Mi'][i]);
  });
  el('p', 'Da esquerda para a direita, da corda mais grave à mais aguda. ○ solta · × abafada.', 'music-help', parent);
  el('p', 'Casas: ' + frets.map(fret => fret < 0 ? '×' : fret).join(' · '), 'music-help', parent);
}

function drawChordKeys(parent, notes) {
  const board = el('div', '', 'dictionary-keys', parent);
  let white = 0;
  for (let midiNote = 60; midiNote <= 84; midiNote++) {
    const pitch = pitchClass(midiNote);
    const black = !naturalPitches.includes(pitch);
    const note = notes.find(candidate => candidate.midi === midiNote);
    const name = note?.solfege ?? chrom[pitch];
    const key = btn(note ? name : '', () => tone(midiNote), board,
      'dictionary-key ' + (black ? 'is-black' : 'is-white') + (note ? ' is-chord-note' : ''));
    key.setAttribute('aria-label', name + ' ' + (Math.floor(midiNote / 12) - 1) + (note ? ', nota do acorde' : ''));
    key.style.setProperty('--key-position', white);
    if (!black) white++;
  }
}

function musicSelect(parent, label, options, selected) {
  const wrapper = el('label', label, '', parent);
  const select = document.createElement('select');
  options.forEach(([value, name]) => select.add(new Option(name, value)));
  select.value = selected;
  wrapper.append(select);
  return select;
}

function chordDictionary(parent) {
  el('h3', 'Campo harmônico e dicionário de acordes', '', parent);
  const roots = pitchNames.map((name, i) => [i, name]);
  const controls = el('div', '', 'music-controls', parent);
  const key = musicSelect(controls, 'Tonalidade do campo maior', roots, '0');
  const degrees = el('div', '', 'music-choices', parent);
  const filters = el('div', '', 'music-controls', parent);
  const fundamental = musicSelect(filters, 'Nota fundamental', roots, '0');
  const quality = musicSelect(filters, 'Tipo de acorde', Object.entries(qualities).map(([id, item]) => [id, item.name]), 'major');
  const display = el('div', '', '', parent);
  function showChord(root = +fundamental.value, type = quality.value, rootName = pitchNames[root]) {
    display.replaceChildren();
    fundamental.value = root;
    quality.value = type;
    const label = rootName + qualities[type].suffix;
    const notes = chordNotes(root, rootName, qualities[type]);
    el('h4', label + ' · ' + notes[0].solfege + ' ' + qualities[type].name.toLowerCase(), '', display);
    el('p', notes.map(note => note.solfege).join(' · '), '', display);
    const diagrams = el('div', '', 'chord-diagrams', display);
    const piano = el('div', '', 'music-panel', diagrams);
    el('h5', 'Teclado', '', piano);
    drawChordKeys(piano, notes);
    btn('Ouvir no teclado', () => notes.forEach(note => tone(note.midi, .8)), piano);
    const guitar = el('div', '', 'music-panel', diagrams);
    el('h5', 'Violão', '', guitar);
    const frets = guitarFrets(root, type);
    drawGuitar(guitar, label, frets);
    btn('Ouvir as cordas', () => frets.forEach((fret, i) => {
      if (fret >= 0) tone(guitarTuning[i] + fret, .8);
    }), guitar);
  }
  function showField() {
    degrees.replaceChildren();
    const tonic = +key.value;
    const letter = pitchLetters.indexOf(pitchNames[tonic][0]);
    majorScale.forEach((interval, i) => {
      const root = pitchClass(tonic + interval);
      const name = spellPitch(root, (letter + i) % 7);
      const type = ['major', 'minor', 'minor', 'major', 'major', 'minor', 'diminished'][i];
      const degree = ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii'][i];
      btn(degree + ' · ' + name + qualities[type].suffix, () => showChord(root, type, name), degrees);
    });
    showChord(tonic, 'major');
  }
  key.onchange = showField;
  fundamental.onchange = quality.onchange = () => showChord();
  showField();
}

// Numbers are diatonic steps from C4. A colon adds the note length in quarter-note beats.
const songs = [
  { title: 'Brilha, brilha, estrelinha', meter: 4, bars: [
    ['C', '0 0 4 4'], ['F C@2', '5 5 4:2'], ['F C@2', '3 3 2 2'], ['G C@2', '1 1 0:2'],
    ['C F@2', '4 4 3 3'], ['C G@2', '2 2 1:2'], ['C F@2', '4 4 3 3'], ['C G@2', '2 2 1:2'],
    ['C', '0 0 4 4'], ['F C@2', '5 5 4:2'], ['F C@2', '3 3 2 2'], ['G C@2', '1 1 0:2'],
  ] },
  { title: 'Parabéns pra você', meter: 3, bars: [
    ['', '4:0.5 4:0.5'], ['C', '5 4 7'], ['G', '6:2 4:0.5 4:0.5'],
    ['G', '5 4 8'], ['C', '7:2 4:0.5 4:0.5'], ['C', '11 9 7'],
    ['C F@1', '6 5 10:0.5 10:0.5'], ['C G@2', '9 7 8'], ['C', '7:2'],
  ] },
  { title: 'Frère Jacques (Irmão João)', meter: 4, bars: [
    ['C', '0 1 2 0'], ['C', '0 1 2 0'], ['C', '2 3 4:2'], ['C', '2 3 4:2'],
    ['C', '4:0.5 5:0.5 4:0.5 3:0.5 2 0'], ['C', '4:0.5 5:0.5 4:0.5 3:0.5 2 0'],
    ['C G@1 C@2', '0 -3 0:2'], ['C G@1 C@2', '0 -3 0:2'],
  ] },
  { title: 'Mary e seu cordeirinho', meter: 4, bars: [
    ['C', '2 1 0 1'], ['C', '2 2 2:2'], ['G', '1 1 1:2'], ['C', '2 4 4:2'],
    ['C', '2 1 0 1'], ['C', '2 2 2 2'], ['G', '1 1 2 1'], ['C', '0:4'],
  ] },
  { title: 'A ponte de Londres', meter: 4, bars: [
    ['C G@3', '4 5 4 3'], ['C', '2 3 4:2'], ['G', '1 2 3:2'], ['C', '2 3 4:2'],
    ['C G@3', '4 5 4 3'], ['C', '2 3 4:2'], ['G C@2', '1 4 2 0'],
  ] },
];

// One token per sung note; spaces in each token preserve word boundaries.
const practiceLyrics = [
  [
    'Bri|lha, |bri|lha, es|tre|li|nha,',
    'Faz |a |noi|te |bri|lhar |mais.',
    'Lá |no |céu |eu |ve|jo |luz,',
    'Que |pra |ca|sa |me |con|duz.',
    'Bri|lha, |bri|lha, es|tre|li|nha,',
    'Faz |a |noi|te |bri|lhar |mais.',
  ],
  [
    'Pa|ra|béns |pra |vo|cê!',
    'Ho|je |tem |fes|ta, |sim!',
    'Que o |seu |ri|so |bri|lhe |mais!',
    'Va|mos |to|dos |can|tar!',
  ],
  [
    'Ir|mão |Jo|ão,',
    'Ir|mão |Jo|ão,',
    'Vem |to|car!',
    'Vem |to|car!',
    'To|ca |o |si|no |já!',
    'To|ca |o |si|no |já!',
    'Dlim, |dlom, |dlim!',
    'Dlim, |dlom, |dlim!',
  ],
  [
    'Ma|ry |viu |um |cor|dei|ro,',
    'Tão |bran|qui|nho |no |sol.',
    'Foi |cor|ren|do a|té |a es|co|la,',
    'E |de|pois |vol|tou.',
  ],
  [
    'A |pon|te |de |Lon|dres |cai,',
    'Cai, |cai, |cai, |sem |pa|rar.',
    'Va|mos |fa|zer |ou|tra |já,',
    'Pra |gen|te an|dar.',
  ],
];

function lyricChart(parent, bars, lines) {
  const chart = el('section', '', 'lyric-chart', parent);
  chart.setAttribute('aria-label', 'Letra com acordes');
  let currentChord = '';
  const melody = bars.flatMap(bar => bar.notes.map(note => {
    const chord = bar.chords.find(change => change.beat === note.beat);
    if (chord) currentChord = chord.name;
    return currentChord;
  }));
  let position = 0;
  for (const line of lines) {
    const row = el('div', '', 'lyric-line', chart);
    let segment, previousChord;
    for (const syllable of line.split('|')) {
      const chord = melody[position++];
      if (!segment || chord !== previousChord) {
        const group = el('span', '', 'lyric-chunk', row);
        el('strong', chord, 'lyric-chord', group);
        segment = el('span', '', 'lyric-syllables', group);
        previousChord = chord;
      }
      segment.textContent += syllable;
    }
  }
}

function unpackBar([harmony, melody]) {
  const chords = harmony.split(' ').filter(Boolean).map(item => {
    const [name, beat = '0'] = item.split('@');
    return { name, beat: Number(beat) };
  });
  let beat = 0;
  const notes = melody.split(' ').map(item => {
    const [step, duration = '1'] = item.split(':').map(Number);
    const note = { step, duration: Number(duration), beat };
    beat += note.duration;
    return note;
  });
  return { chords, notes, beats: beat };
}

function songNoteName(step) {
  return solfege[(step % 7 + 7) % 7] + (4 + Math.floor(step / 7));
}

function songMidi(step) {
  return 60 + 12 * Math.floor(step / 7) + naturalPitches[(step % 7 + 7) % 7];
}

function drawScore(parent, song, bars) {
  for (let start = 0; start < bars.length; start += 2) {
    const group = bars.slice(start, start + 2);
    const summary = group.map(bar => bar.notes.map(note => songNoteName(note.step)).join(', ')).join(' | ');
    const svg = musicSvg(parent, '0 0 560 162', 'Pentagrama da linha ' + (start / 2 + 1) + '. ' + summary);
    svg.setAttribute('class', 'song-score');
    const end = 64 + group.length * 244;
    for (let line = 0; line < 5; line++) musicLine(svg, 9, 58 + line * 11, end, 58 + line * 11);
    musicMark(svg, 'text', { x: 12, y: 98, 'font-size': 47, 'font-family': 'Segoe UI Symbol, serif', fill: 'currentColor' }, '𝄞');
    if (!start) {
      [song.meter, 4].forEach((digit, i) => musicMark(svg, 'text', { x: 47, y: 77 + i * 22, 'font-size': 19, 'font-weight': 700, fill: 'currentColor' }, digit));
    }
    group.forEach((bar, i) => {
      const left = 64 + i * 244;
      const xAt = beat => left + 22 + beat * 204 / Math.max(bar.beats, song.meter);
      bar.chords.forEach(({ name, beat }) => musicMark(svg, 'text', { x: xAt(beat), y: 23, class: 'sheet-chord' }, name));
      bar.notes.forEach(({ step, duration, beat }) => {
        const x = xAt(beat);
        const y = 113 - step * 5.5;
        for (let ledger = 0; ledger >= step; ledger -= 2) musicLine(svg, x - 9, 113 - ledger * 5.5, x + 9, 113 - ledger * 5.5);
        for (let ledger = 12; ledger <= step; ledger += 2) musicLine(svg, x - 9, 113 - ledger * 5.5, x + 9, 113 - ledger * 5.5);
        musicMark(svg, 'ellipse', { cx: x, cy: y, rx: duration === 4 ? 6.5 : 5.4, ry: 3.9,
          transform: 'rotate(-15 ' + x + ' ' + y + ')', fill: duration >= 2 ? 'white' : 'currentColor', stroke: 'currentColor', 'stroke-width': 1.5 });
        if (duration < 4) {
          const up = step < 6;
          const stemX = x + (up ? 5 : -5);
          const endY = y + (up ? -29 : 29);
          musicLine(svg, stemX, y, stemX, endY, 1.4);
          if (duration === .5) {
            musicMark(svg, 'path', { d: 'M ' + stemX + ' ' + endY + ' q 1 ' + (up ? 6 : -6) + ' 7 ' + (up ? 9 : -9) + ' t 3 ' + (up ? 9 : -9),
              fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 });
          }
        }
      });
      const last = start + i === bars.length - 1;
      const right = left + 244;
      musicLine(svg, right, 58, right, 102, last ? 3 : 1);
      if (last) musicLine(svg, right - 5, 58, right - 5, 102);
      musicMark(svg, 'text', { x: left + 15, y: 149, class: 'sheet-note-names' }, bar.notes.map(note => songNoteName(note.step)).join('  '));
    });
  }
}

let stopSong = () => {};

function songLibrary(parent) {
  el('h3', 'Músicas infantis para tocar', '', parent);
  const controls = el('div', '', 'music-controls', parent);
  const choice = musicSelect(controls, 'Música', songs.map((song, i) => [i, song.title]), '0');
  const buttons = el('div', '', 'music-choices', parent);
  const chartButton = btn('Cifra', () => changeFormat(false), buttons);
  const scoreButton = btn('Partitura', () => changeFormat(true), buttons);
  const playback = el('div', '', 'music-choices', parent);
  const play = btn('▶ Ouvir melodia', playSong, playback, 'primary');
  const pause = btn('Parar', () => stopSong(), playback);
  pause.disabled = true;
  const content = el('div', '', '', parent);
  let showScore = false;
  function changeFormat(asScore) {
    showScore = asScore;
    draw();
  }
  function draw() {
    content.replaceChildren();
    const song = songs[+choice.value];
    const bars = song.bars.map(unpackBar);
    chartButton.setAttribute('aria-pressed', String(!showScore));
    scoreButton.setAttribute('aria-pressed', String(showScore));
    el('h4', song.title, '', content);
    el('p', 'Dó maior · ' + song.meter + '/4', 'music-help', content);
    if (showScore) {
      drawScore(content, song, bars);
      return;
    }
    el('p', 'Letra em português para cantar junto · versão de estudo', 'music-help', content);
    lyricChart(content, bars, practiceLyrics[+choice.value]);
  }
  function playSong() {
    stopSong();
    const beatMs = 600;
    const notes = songs[+choice.value].bars.flatMap(bar => unpackBar(bar).notes);
    let timeout, silence, index = 0;
    play.disabled = true;
    pause.disabled = false;
    stopSong = () => {
      clearTimeout(timeout);
      silence?.();
      play.disabled = false;
      pause.disabled = true;
      stopSong = () => {};
    };
    function tick() {
      const note = notes[index++];
      if (!note) {
        stopSong();
        return;
      }
      silence = tone(songMidi(note.step), beatMs * note.duration / 1100);
      timeout = setTimeout(tick, beatMs * note.duration);
    }
    tick();
  }
  choice.onchange = () => { stopSong(); draw(); };
  draw();
}

function addMusicPractice(parent) {
  const navigation = el('div', '', 'music-choices', parent);
  const content = el('div', '', '', parent);
  const chords = btn('Campo harmônico e acordes', () => open(false), navigation);
  const library = btn('Músicas infantis', () => open(true), navigation);
  function open(repertoire) {
    stopSong();
    chords.setAttribute('aria-pressed', String(!repertoire));
    library.setAttribute('aria-pressed', String(repertoire));
    content.replaceChildren();
    if (repertoire) songLibrary(content);
    else chordDictionary(content);
  }
  open(false);
}

