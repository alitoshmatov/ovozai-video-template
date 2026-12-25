import type { CSSProperties, FC, ReactNode } from 'react';
import { AbsoluteFill, useVideoConfig } from 'remotion';
import { useColors, useScene, useShown, useStyle } from '../../engine/context';
import { useTextWidth } from '../../engine/measure';
import { arrive, steady } from '../../engine/motion';

/* Phone screen: the story happens in a chat, a notification or an app. Everything on the screen is made up here, so no
 * real person, bank or brand is in it. */

/** The flat colour behind the phone, with two large soft shapes that drift. */
export const Backdrop: FC<{ children?: ReactNode; color?: string }> = ({ children, color }) => {
  const colors = useColors();
  const { now } = useScene();
  const { width, height } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: color ?? colors.paper, overflow: 'hidden' }}>
      <svg width={width} height={height} style={{ position: 'absolute' }}>
        <circle cx={width * 0.98 + Math.sin(now * 0.6) * 20} cy={height * 0.3} r={width * 0.46} fill="#fff" opacity={0.09} />
        <circle cx={width * 0.02} cy={height * 0.86 + Math.cos(now * 0.5) * 20} r={width * 0.56} fill="#000" opacity={0.12} />
      </svg>
      {children}
    </AbsoluteFill>
  );
};

/** A heading in heavy letters, set to a width. Put one line in each. */
export const Title: FC<{ text: string; y: number; width?: number; color?: string; at?: number }> = ({ text, y, width = 940, color, at }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const frame = useVideoConfig();
  const { now } = useScene();
  const size = width / useTextWidth(show(text), style.title, 900);
  const amount = at === undefined ? 1 : arrive(now, at, 0.4);
  if (amount <= 0) return null;
  return <div style={{ position: 'absolute', left: 0, width: frame.width, top: y + (1 - amount) * 60, opacity: amount, textAlign: 'center', fontFamily: style.title, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: 0, whiteSpace: 'nowrap', color: color ?? colors.ink }}>{show(text)}</div>;
};

/** The phone. What's inside is laid out in its own screen, 820 wide. */
export const Phone: FC<{ x?: number; y: number; width?: number; tall?: number; turn?: number; screen?: string; clock?: string; dark?: boolean; children?: ReactNode }> = ({ x, y, width = 800, tall = 1640, turn = 0, screen = '#eef0f6', clock = '18:41', dark = false, children }) => {
  const style = useStyle();
  const frame = useVideoConfig();
  const scale = width / 880;
  const ink = dark ? '#fff' : '#14151a';
  return (
    <div style={{ position: 'absolute', left: (x ?? frame.width / 2) - width / 2, top: y, width: 880, height: tall, transform: `scale(${scale}) rotate(${turn}deg)`, transformOrigin: '0 0' }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 118, background: '#0d0e13', boxShadow: '26px 34px 0 rgba(0,0,0,0.28), inset 0 0 0 5px #4a4d59, inset 0 0 0 11px #1c1e26' }} />
      {[330, 480].map((top) => (
        <div key={top} style={{ position: 'absolute', left: -9, top, width: 12, height: 110, borderRadius: 6, background: '#2b2d38' }} />
      ))}
      <div style={{ position: 'absolute', right: -9, top: 400, width: 12, height: 170, borderRadius: 6, background: '#2b2d38' }} />
      <div style={{ position: 'absolute', inset: 30, borderRadius: 90, background: screen, overflow: 'hidden', fontFamily: style.text, color: ink }}>
        {children}
        <div style={{ position: 'absolute', left: 62, top: 34, fontSize: 38, fontWeight: 700, zIndex: 2 }}>{clock}</div>
        <div style={{ position: 'absolute', left: '50%', top: 26, width: 236, height: 62, marginLeft: -118, borderRadius: 31, background: '#0d0e13', zIndex: 2 }} />
        <svg width={150} height={40} style={{ position: 'absolute', right: 46, top: 38, zIndex: 2 }}>
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={i * 13} y={24 - i * 6} width={9} height={8 + i * 6} rx={2.5} fill={ink} />
          ))}
          <rect x={72} y={4} width={56} height={27} rx={8} fill="none" stroke={ink} strokeWidth={3.5} opacity={0.5} />
          <rect x={77} y={9} width={36} height={17} rx={4} fill={ink} />
        </svg>
      </div>
    </div>
  );
};

/** The bar at the top of a chat: who it's with. */
export const ChatHead: FC<{ name: string; about?: string; letter?: string; color?: string; icon?: ReactNode }> = ({ name, about, letter, color, icon }) => {
  const colors = useColors();
  const show = useShown();
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 244, background: '#fff', borderBottom: '3px solid #dcdfe9', zIndex: 1 }}>
      <div style={{ position: 'absolute', left: 36, bottom: 40, fontSize: 70, lineHeight: 0.8, color: colors.paper, fontWeight: 500 }}>‹</div>
      <div style={{ position: 'absolute', left: 84, bottom: 22, width: 98, height: 98, borderRadius: 49, background: color ?? colors.paper, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 52, fontWeight: 900 }}>{icon ?? letter ?? name[0]}</div>
      <div style={{ position: 'absolute', left: 206, bottom: 66, fontSize: 45, fontWeight: 700, whiteSpace: 'nowrap' }}>{show(name)}</div>
      {about && <div style={{ position: 'absolute', left: 206, bottom: 24, fontSize: 32, color: '#7f8496', whiteSpace: 'nowrap' }}>{show(about)}</div>}
    </div>
  );
};

export type Message = { text: ReactNode; at?: number; mine?: boolean; time?: string; color?: string; ink?: string; read?: boolean };

/** The messages of a chat, the newest at the bottom. Each one pushes the others up as it arrives; before it, three dots
 *  move for `typing` seconds. */
export const Chat: FC<{ messages: Message[]; top?: number; bottom?: number; typing?: number; size?: number }> = ({ messages, top = 270, bottom = 160, typing = 0.8, size = 43 }) => {
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const dots = messages.find(({ at, mine }) => at !== undefined && !mine && now < at && now > at - typing);
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, top, bottom, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 20 }}>
      {messages.map(({ text, at, mine, time, color, ink, read }, i) => {
        const amount = at === undefined ? 1 : arrive(now, at, 0.3);
        if (amount <= 0) return null;
        return (
          <div key={i} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '86%', transform: `scale(${0.7 + amount * 0.3})`, transformOrigin: mine ? '100% 100%' : '0 100%', opacity: amount, background: color ?? (mine ? colors.paper : '#fff'), color: ink ?? (mine ? '#fff' : '#14151a'), borderRadius: 44, [mine ? 'borderBottomRightRadius' : 'borderBottomLeftRadius']: 12, padding: '24px 34px 26px', fontSize: size, lineHeight: 1.28, fontWeight: 500, boxShadow: '0 4px 0 rgba(30,34,60,0.07)' }}>
            {typeof text === 'string' ? show(text) : text}
            {time && (
              <span style={{ fontSize: size * 0.64, opacity: 0.55, marginLeft: 18, whiteSpace: 'nowrap' }}>
                {time} {mine && (read ? '✓✓' : '✓')}
              </span>
            )}
          </div>
        );
      })}
      {dots && (
        <div style={{ alignSelf: 'flex-start', background: '#fff', borderRadius: 44, borderBottomLeftRadius: 12, padding: '30px 36px', display: 'flex', gap: 14 }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 20, height: 20, borderRadius: 10, background: '#8b90a3', transform: `translateY(${-Math.max(0, Math.sin(now * 9 - i * 0.9)) * 12}px)` }} />
          ))}
        </div>
      )}
    </div>
  );
};

/** The line at the bottom where a message is typed. `text` appears letter by letter. */
export const Typing: FC<{ text?: string; at?: number; hint?: string }> = ({ text = '', at = 0, hint = '' }) => {
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const said = show(text).slice(0, Math.round(text.length * steady(now, at, at + text.length * 0.09)));
  return (
    <div style={{ position: 'absolute', left: 30, right: 30, bottom: 34, height: 100, display: 'flex', gap: 18, alignItems: 'center' }}>
      <div style={{ flex: 1, height: 96, borderRadius: 48, background: '#fff', border: '3px solid #dcdfe9', display: 'flex', alignItems: 'center', padding: '0 36px', fontSize: 40, color: said ? '#14151a' : '#9a9fb0' }}>
        {said || show(hint)}
        <span style={{ width: 4, height: 46, background: colors.paper, marginLeft: 4, opacity: Math.floor(now * 2) % 2 ? 0 : 1 }} />
      </div>
      <div style={{ width: 96, height: 96, borderRadius: 48, background: colors.paper, display: 'grid', placeItems: 'center' }}>
        <svg width={48} height={48} viewBox="0 0 48 48">
          <path d="M5 24L43 6L33 43L23 28Z" fill="#fff" />
        </svg>
      </div>
    </div>
  );
};

/** A notification that drops in. Put it outside the phone to make it large. */
export const Notice: FC<{ app: string; text: string; x?: number; y: number; width?: number; at?: number; until?: number; color?: string; turn?: number; letter?: string; style?: CSSProperties }> = ({ app, text, x, y, width = 860, at, until, color, turn = 0, letter, style: more }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const frame = useVideoConfig();
  const amount = at === undefined ? 1 : arrive(now, at, 0.45);
  const gone = until === undefined ? 0 : arrive(now, until, 0.3);
  if (amount <= 0 || gone >= 1) return null;
  return (
    <div style={{ position: 'absolute', left: (x ?? frame.width / 2) - width / 2, top: y, width, transform: `translateY(${-(1 - amount) * 160 - gone * 160}px) rotate(${turn}deg)`, opacity: amount * (1 - gone), background: '#fff', color: '#14151a', borderRadius: 48, padding: '28px 34px 32px', display: 'flex', gap: 28, fontFamily: style.text, boxShadow: '0 16px 0 rgba(0,0,0,0.2)', ...more }}>
      <div style={{ flex: 'none', width: 92, height: 92, borderRadius: 24, background: color ?? colors.third, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 50, fontWeight: 900 }}>{letter ?? app[0]}</div>
      <div>
        <div style={{ fontSize: 32, color: '#7f8496', fontWeight: 700 }}>{show(app)}</div>
        <div style={{ fontSize: 43, fontWeight: 700, lineHeight: 1.22, marginTop: 4 }}>{show(text)}</div>
      </div>
    </div>
  );
};

/** A verdict stamped over the screen. */
export const Verdict: FC<{ text: string; x?: number; y: number; size?: number; at?: number; color?: string; turn?: number }> = ({ text, x, y, size = 150, at, color, turn = -9 }) => {
  const style = useStyle();
  const colors = useColors();
  const show = useShown();
  const { now } = useScene();
  const frame = useVideoConfig();
  const amount = at === undefined ? 1 : arrive(now, at, 0.22);
  if (amount <= 0) return null;
  return (
    <div style={{ position: 'absolute', left: x ?? frame.width / 2, top: y, transform: `translate(-50%, -50%) rotate(${turn}deg) scale(${1 + (1 - amount) * 1.2})`, opacity: Math.min(1, amount * 2), background: color ?? colors.second, color: '#fff', border: `${size * 0.07}px solid #fff`, borderRadius: size * 0.24, boxShadow: '0 14px 0 rgba(0,0,0,0.25)', fontFamily: style.title, fontWeight: 900, fontSize: size, lineHeight: 1, padding: `${size * 0.17}px ${size * 0.32}px ${size * 0.23}px`, whiteSpace: 'nowrap' }}>
      {show(text)}
    </div>
  );
};
