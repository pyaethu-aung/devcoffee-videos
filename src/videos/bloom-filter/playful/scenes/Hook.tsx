import React from 'react';
import {P, PBadge, PBanner, PBubble, PCounter, PDatabase, PScene, PSignup, PTitle, useBeat, useWordAt} from '../../../../style';
import {CX, useCuts} from '../layout';

/* Beat 1. "Ask the database every time?": the database with a face gets flooded and sweats.
   Cut on "How": "Is this username taken?", a sign-up card types a name and waits. */
export const Hook: React.FC = () => {
  const cuts = useCuts();
  const {start: s} = useBeat(1, {start: 8, end: 118});
  const millions = useWordAt(1, 'millions', s + 12);
  const quickly = useWordAt(1, 'quickly', s + 56);
  const username = useWordAt(1, 'username', s + 81);
  const taken = useWordAt(1, 'taken', s + 97);
  return (
    <>
      <PScene from={cuts.hook} to={cuts.taken}>
        <PTitle text="Ask the database every time?" at={2} />
        <PDatabase x={CX} y={860} size={330} at={6} stressAt={millions + 10} />
        <PCounter x={CX} y={480} at={millions - 4} to={10_000_000} dur={50} unit="users" />
        <PBubble text="taken?" at={millions} dur={42} from={{x: 140, y: 640}} to={{x: 420, y: 760}} />
        <PBubble text="free?" at={millions + 12} dur={42} from={{x: 940, y: 600}} to={{x: 680, y: 720}} fill={P.yellow} />
        <PBubble text="exists?" at={millions + 26} dur={42} from={{x: 160, y: 1060}} to={{x: 430, y: 940}} />
        <PBanner text="SLOW" x={CX + 190} y={1110} at={millions + 34} small />
      </PScene>
      <PScene from={cuts.taken} to={cuts.meet}>
        <PTitle text="Is this username taken?" at={cuts.taken + 2} />
        <PSignup x={CX} y={760} at={cuts.taken + 2} typed="alice_dev" typeAt={quickly} typeDur={24} checkAt={username} />
        <PBadge x={CX + 300} y={620} at={taken} />
      </PScene>
    </>
  );
};
