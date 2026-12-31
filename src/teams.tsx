// Team race: names, colours and drawings of the teams. A team is known by its name and drawing too, not only by its colour.
import type { ReactNode } from 'react';
import type { TeamRow } from './game-model.ts';

export const TEAMS: ReadonlyArray<{ name: string; colour: string; picture: ReactNode }> = [
  { name: 'Tebeşir', colour: '#f0d58a', picture: <rect x="9" y="3" width="7" height="18" rx="2" transform="rotate(35 12 12)" /> },
  { name: 'Silgi', colour: '#a5ebc7', picture: <path d="M3 15l9-10 8 7-7 8H8zM8 10l8 7" /> },
  { name: 'Cetvel', colour: '#ffb9ad', picture: <path d="M2 8h20v8H2zM6 8v3M10 8v4M14 8v3M18 8v4" /> },
  { name: 'Pergel', colour: '#b5d6f5', picture: <path d="M12 3a2 2 0 1 0 0 4a2 2 0 1 0 0-4M11 7L6 21M13 7l5 14M8.5 14h7" /> },
];
export const TeamIcon = ({ team, size = '1.3em' }: { team: number; size?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" style={{ width: size, height: size, flex: 'none' }} fill="none" stroke={TEAMS[team].colour} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    {TEAMS[team].picture}
  </svg>
);
export const TeamTag = ({ team }: { team: number }) => (
  <span className="team-tag" style={{ color: TEAMS[team].colour }}>
    <TeamIcon team={team} />
    {TEAMS[team].name} takımı
  </span>
);
/** 71.4 → "71,4" */
export const showAverage = (n: number): string => n.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
export const winnersText = (rows: TeamRow[]): string => {
  const names = rows.filter((row) => row.rank === 1).map((row) => TEAMS[row.team].name);
  return names.length === 1 ? `Kazanan takım: ${names[0]}!` : `Kazananlar: ${names.slice(0, -1).join(', ')} ve ${names.at(-1)}!`;
};
