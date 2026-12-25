import type { FC } from 'react';
import { useColors, useCue } from '../../src/engine/context';
import { Backdrop, Chat, ChatHead, Notice, Phone, Title, Typing, Verdict } from '../../src/styles/phone';

const Shield = () => (
  <svg width={56} height={62} viewBox="0 0 56 62">
    <path d="M28 3L52 12V30C52 45 42 54 28 60C14 54 4 45 4 30V12Z" fill="#fff" />
    <path d="M17 31L25 39L40 22" fill="none" stroke="#1a8f5c" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Scam: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const code = cue('@kodni');
  return (
    <Backdrop>
      <Title text="BU XABARGA" y={236} width={700} />
      <Title text="JAVOB YOZMANG" y={352} width={930} color={colors.accent} />
      <Phone y={520} width={830} turn={-3} tall={1430}>
        <ChatHead name="Bank xavfsizlik xizmati" about="onlayn" color="#1a8f5c" icon={<Shield />} />
        <Chat
          bottom={590}
          size={47}
          messages={[
            { text: 'Assalomu alaykum! Men bank xodimiman.', time: '18:39' },
            { text: "Kartangizdan 3 400 000 so'm yechilmoqda!", time: '18:40', at: cue('@Kartangizdan') },
            { text: 'Bekor qilish uchun SMS kodni ayting, tezroq!', time: '18:41', at: code, color: '#ffe1e4', ink: '#b3122a' },
          ]}
        />
        <Typing hint="Xabar yozing…" />
      </Phone>
      <Verdict text="FIRIBGAR!" y={1400} size={150} at={code + 0.45} />
    </Backdrop>
  );
};

export const Rule: FC = () => {
  const colors = useColors();
  const cue = useCue();
  const never = cue('@hech');
  return (
    <Backdrop color="#14151f">
      <Title text="KOD = PUL" y={250} width={860} color={colors.accent} />
      <Phone y={520} width={810} turn={3} tall={1430} screen="linear-gradient(170deg, #3a2a8c, #14304d)" dark clock="18:42">
        <div style={{ position: 'absolute', top: 170, width: '100%', textAlign: 'center', fontWeight: 900, fontSize: 210, lineHeight: 1 }}>18:42</div>
        <div style={{ position: 'absolute', top: 396, width: '100%', textAlign: 'center', fontWeight: 500, fontSize: 44, opacity: 0.8 }}>juma, 25-dekabr</div>
      </Phone>
      <Notice app="SMS · Bank" text="Kodingiz: 482 913. Uni hech kimga aytmang." y={985} width={930} at={0.25} turn={-2} letter="B" />
      <Verdict text="AYTMANG!" y={1270} size={160} at={never} color={colors.second} turn={-6} />
    </Backdrop>
  );
};
