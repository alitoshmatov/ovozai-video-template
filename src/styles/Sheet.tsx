import type { FC } from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { shown } from '../engine/text';
import list from './list.json';

/* Every style's cover on one numbered picture (npm run gallery). */

export const COLUMNS = 6;
export const TILE = { width: 420, height: 747, gap: 26, label: 82 };
export const sheetSize = {
  width: COLUMNS * (TILE.width + TILE.gap) + TILE.gap,
  height: Math.ceil(list.length / COLUMNS) * (TILE.height + TILE.label + TILE.gap) + TILE.gap,
};

export const StyleSheet: FC = () => (
  <AbsoluteFill style={{ background: '#f4f2ee', padding: TILE.gap, display: 'flex', flexDirection: 'row', flexWrap: 'wrap', gap: TILE.gap, alignContent: 'flex-start', fontFamily: 'system-ui, sans-serif', color: '#16151a' }}>
    {list.map(({ id, name }, i) => (
      <div key={id} style={{ width: TILE.width }}>
        <div style={{ height: TILE.label, display: 'flex', alignItems: 'center', gap: 18, fontSize: 40, fontWeight: 700 }}>
          <span style={{ background: '#16151a', color: '#fff', borderRadius: 14, minWidth: 62, height: 62, display: 'grid', placeItems: 'center', padding: '0 10px', boxSizing: 'border-box' }}>{i + 1}</span>
          {shown(name.uz, 'uz')}
        </div>
        <Img src={staticFile(`styles/${id}.jpg`)} style={{ width: TILE.width, height: TILE.height, borderRadius: 18, display: 'block' }} />
      </div>
    ))}
  </AbsoluteFill>
);
