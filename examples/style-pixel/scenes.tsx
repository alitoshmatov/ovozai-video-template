import type { FC } from 'react';
import { useColors, useCue, useScene } from '../../src/engine/context';
import { mix, travel } from '../../src/engine/motion';
import { Arcade, Bar, Dialog, Pixels, Screen, stars, type Pen } from '../../src/styles/pixel';

/* The night of 14 April 1912 as an old game: clear, calm and without a moon. The British inquiry took 37 seconds from the warning to the collision. */

const STARS = stars(90, 180, 120);

function night(pen: Pen, now: number, sea: number) {
  pen.sky(0, sea, ['#060922', '#0d1440', '#1b2a6b', '#33509c']);
  for (const star of STARS) {
    const on = Math.sin(now * 2 + star.beat * 3) > -0.6;
    if (star.y > sea - 24) continue;
    pen.dot(star.x, star.y, on ? '#ffffff' : '#6f7fd0');
    if (star.big && on) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pen.dot(star.x + a, star.y + b, '#8fa2ec');
  }
}

function water(pen: Pen, now: number, sea: number, speed = 1) {
  pen.sky(sea, pen.high - sea, ['#1d3f86', '#122a66', '#0a1742', '#070d2c']);
  for (let row = 0; row < 34; row++) {
    const y = sea + 2 + row * 4 + Math.floor((row * row) / 40);
    const length = 5 + row;
    const drift = Math.floor(now * (3 + row * 0.8) * speed);
    for (let k = 0; k < 5; k++) {
      const x = ((k * 53 + row * 37 - drift) % (180 + length) + 180 + length) % (180 + length) - length;
      pen.box(x, y, length, 1, row < 6 ? '#5d86d6' : row < 16 ? '#2f55a8' : '#1c357c');
    }
  }
}

/** The ship from the side, its bow to the right. */
function ship(pen: Pen, x: number, y: number, now: number) {
  const smoke = ['#3a4678', '#4b588f', '#2c3661'];
  for (let f = 0; f < 4; f++) {
    const left = x + 24 + f * 17;
    for (let s = 0; s < 7; s++) {
      const age = (s + ((now * 2.4 + f * 0.4) % 1)) / 7;
      const size = 3 + age * 9;
      pen.rows(y - 43 - age * 24 - size / 2, Math.round(size), (row) => { const half = Math.sqrt(Math.max(0, (size / 2) ** 2 - (row - size / 2 + 0.5) ** 2)); return [left + 3 - age * 40 - half, left + 3 - age * 40 + half]; }, smoke[(s + f) % 3]);
    }
  }
  for (let f = 0; f < 4; f++) {
    const left = x + 24 + f * 17;
    pen.box(left, y - 40, 7, 20, '#e0913a');
    pen.box(left + 5, y - 40, 2, 20, '#a85f22');
    pen.box(left, y - 40, 7, 5, '#171a2c');
  }
  pen.box(x + 12, y - 48, 1, 32, '#c9a46a');
  pen.box(x + 104, y - 50, 1, 36, '#c9a46a');
  for (let i = 0; i < 20; i++) pen.dot(x + 12 + i * 4.8, y - 48 + Math.round(Math.sin((i / 20) * Math.PI) * 5), '#55618f');
  pen.box(x + 16, y - 22, 80, 5, '#e9ecf7');
  pen.box(x + 11, y - 17, 92, 6, '#cfd5ea');
  pen.box(x + 6, y - 11, 104, 4, '#ffffff');
  for (let i = 0; i < 18; i++) {
    const lit = (i * 7) % 11 !== 3;
    pen.box(x + 19 + i * 4.2, y - 20, 2, 2, lit ? '#ffd83d' : '#56608c');
    pen.box(x + 14 + i * 4.9, y - 15, 2, 2, lit ? '#ffb52e' : '#56608c');
  }
  pen.rows(y - 7, 19, (row) => [x + Math.max(0, row - 5) * 0.55, x + 122 - Math.floor(row * 0.55)], (row) => (row === 0 ? '#ffffff' : row === 1 ? '#c98f3a' : row > 14 ? '#8f2434' : row > 8 ? '#181c36' : '#22284a'));
  for (let i = 0; i < 24; i++) pen.dot(x + 10 + i * 4.3, y - 3, i % 5 ? '#ffd83d' : '#6b5a2a');
  pen.box(x + 112, y - 9, 8, 2, '#ffffff');
}

/** The iceberg: facets lit from the left. */
const PEAK: [number, number][] = [[0, 47], [8, 44], [17, 38], [24, 30], [33, 24], [46, 17], [58, 12], [70, 7], [86, 3], [96, 0]];
function iceberg(pen: Pen, x: number, y: number, size = 1) {
  const edge = (row: number) => {
    const at = row / size;
    let i = 1;
    while (i < PEAK.length - 1 && PEAK[i][0] < at) i++;
    const [[a, left], [b, next]] = [PEAK[i - 1], PEAK[i]];
    return mix(left, next, (at - a) / (b - a)) * size;
  };
  const high = Math.round(96 * size);
  const top = y - high;
  pen.rows(top, high, (row) => [x + edge(row), x + (58 + row / size / 2.5) * size], '#bfe6ff');
  pen.rows(top, high, (row) => [x + (50 + Math.sin(row / 7) * 4 + row / 14) * size, x + (58 + row / size / 2.5) * size], '#6fa9e0');
  pen.rows(top + 22 * size, high - Math.round(22 * size), (row) => [x + (68 + Math.sin(row / 5) * 3) * size, x + (66 + row / size / 2.5) * size], '#3f73b8');
  pen.rows(top, high, (row) => [x + edge(row), x + edge(row) + (row % 13 < 8 ? 5 : 2) * size], '#ffffff');
  for (const [a, b, w] of [[34, 30, 9], [26, 46, 13], [38, 58, 8], [18, 66, 15], [30, 80, 10]]) pen.box(x + a * size, top + b * size, w * size, Math.max(1, 2 * size), '#8cc8f2');
}

export const Night: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const { now } = useScene();
  const turn = cue('@Burilishga');
  const left = Math.max(0, 37 - Math.max(0, Math.floor((now - turn) * 1.6)));
  return (
    <Screen>
      <Pixels
        paint={(pen, t) => {
          night(pen, t, 196);
          water(pen, t, 196);
          iceberg(pen, 104 - t * 0.8, 206, 1.06);
          pen.box(92 - t * 0.8, 206, 96, 2, '#e8f6ff');
          ship(pen, -20 + t * 2.2, 214 + Math.round(Math.sin(t * 2)), t);
          for (let i = 0; i < 12; i++) pen.box(100 + t * 2.2 - i * 9 - ((t * 20) % 9), 226 + (i % 2), 6, 2, '#eaf4ff');
        }}
      />
      <Arcade text="AYSBERG!" y={250} width={850} color={colors.accent} />
      <Arcade text={`${left} SONIYA`} y={394} width={600} color={left < 30 ? colors.second : colors.ink} />
      <Bar share={left / 37} x={228} y={520} blocks={12} color={left < 30 ? colors.second : colors.third} />
    </Screen>
  );
};

export const Turn: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const { now } = useScene();
  const hit = cue('L2');
  const pass = travel(now, 0, hit + 1.2);
  const shake = now > hit && now < hit + 0.45 ? (Math.floor(now * 24) % 2 ? 1 : -1) * 6 : 0;
  return (
    <Screen>
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${shake}px)` }}>
        <Pixels
          paint={(pen, t) => {
            night(pen, t, 122);
            pen.sky(122, pen.high - 122, ['#2a66b8', '#17428c', '#0c2459', '#060f30']);
            const x = Math.round(mix(-70, 6, pass));
            iceberg(pen, 98, 130, 0.72);
            pen.rows(130, 96, (row) => [98 - Math.sin((row / 96) * Math.PI) * 26 + (row > 60 ? (row - 60) * 0.7 : 0), 176 + Math.sin((row / 96) * Math.PI) * 10 - row * 0.3], (row) => (row % 17 < 3 ? '#9ad4f7' : '#5b9bd8'));
            pen.rows(130, 96, (row) => [98 - Math.sin((row / 96) * Math.PI) * 26 + (row > 60 ? (row - 60) * 0.7 : 0), 104 - Math.sin((row / 96) * Math.PI) * 26 + (row > 60 ? (row - 60) * 0.7 : 0)], '#d8f1ff');
            ship(pen, x, 126, t);
            pen.rows(138, 24, (row) => [x + 6 + row * 0.5, x + 113 - row * 0.9], (row) => (row > 20 ? '#4d1220' : '#8f2434'));
            if (t > hit) {
              for (let i = 0; i < 6; i++) if (t > hit + i * 0.12) pen.box(x + 92 - i * 12, 146 + (i % 2), 9, 2, '#0a0d20');
              for (let i = 0; i < 16; i++) { const age = (t * 1.3 + i * 0.21) % 1; pen.box(x + 30 + i * 4.4, 146 - age * 16, 2, 2, age < 0.5 ? '#bfe6ff' : '#5b9bd8'); }
            }
            for (let i = 0; i < 30; i++) pen.box(((i * 41 - Math.floor(t * 8)) % 190 + 190) % 190 - 8, 122 + (i % 2), 9, 1, '#bcd8ff');
            for (let i = 0; i < 26; i++) { const y = pen.high - ((t * (6 + (i % 5)) + i * 23) % 150); pen.box((i * 47) % 178, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#3f73b8'); }
          }}
        />
      </div>
      <Arcade text="KECHIKDI" y={250} width={760} color={colors.second} at={0.2} />
      <Dialog text="Suv ostidagi muz ko'rinmaydi. Zarba suv sathidan pastda bo'ldi." y={1085} at={hit + 0.4} />
    </Screen>
  );
};
