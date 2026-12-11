import React from 'react';
import { Flag, Home, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import { TwoPlayerVocabMode } from '../types';
import {
  Live2DTugOfWarScene,
  TeamAnimMood,
  TugPullPulse,
} from './Live2DTugOfWarScene';
import { sound } from '../utils/audio';

interface TugOfWarArenaProps {
  team1Score: number;
  team2Score: number;
  targetScore: number;
  team1Progress: number; // 0 to 1 for current word/sentence
  team2Progress: number; // 0 to 1 for current word/sentence
  lastScorer: 1 | 2 | null;
  pullPulse?: TugPullPulse | null;
  vocabMode: TwoPlayerVocabMode;
  isActivePlay?: boolean;
  winnerTeam?: 1 | 2 | null;
  onPlayAgain: () => void;
  onGoToTitleScreen: () => void;
}

export const TugOfWarArena: React.FC<TugOfWarArenaProps> = ({
  team1Score,
  team2Score,
  targetScore,
  team1Progress,
  team2Progress,
  lastScorer,
  pullPulse = null,
  vocabMode,
  isActivePlay = false,
  winnerTeam = null,
  onPlayAgain,
  onGoToTitleScreen,
}) => {
  // Negative shiftPx pulls LEFT toward Team 1; positive pulls RIGHT toward Team 2
  let shiftPx = 0;
  if (winnerTeam === 1 || team1Score >= targetScore) {
    shiftPx = -104;
  } else if (winnerTeam === 2 || team2Score >= targetScore) {
    shiftPx = 104;
  } else {
    const scorePull = ((team2Score - team1Score) / Math.max(1, targetScore)) * 84;
    const liveProgressPull = (team2Progress - team1Progress) * 26;
    const burstPull = lastScorer === 1 ? -14 : lastScorer === 2 ? 14 : 0;
    shiftPx = Math.max(-100, Math.min(100, scorePull + liveProgressPull + burstPull));
  }

  let team1Mood: TeamAnimMood = 'idle';
  let team2Mood: TeamAnimMood = 'idle';

  const matchInMotion =
    isActivePlay ||
    lastScorer !== null ||
    team1Score !== team2Score ||
    team1Progress > 0 ||
    team2Progress > 0 ||
    pullPulse !== null;

  if (winnerTeam === 1) {
    team1Mood = 'won';
    team2Mood = 'lost';
  } else if (winnerTeam === 2) {
    team1Mood = 'lost';
    team2Mood = 'won';
  } else if (matchInMotion) {
    const lead =
      team1Score -
      team2Score +
      (team1Progress - team2Progress) * 0.55 +
      (lastScorer === 1 ? 0.7 : lastScorer === 2 ? -0.7 : 0);

    if (lead > 0.03) {
      team1Mood = 'winning_pull';
      team2Mood = 'losing_pull';
    } else if (lead < -0.03) {
      team1Mood = 'losing_pull';
      team2Mood = 'winning_pull';
    } else {
      team1Mood = 'active_even';
      team2Mood = 'active_even';
    }
  }

  // Normalized tug meter position in [6..94]% (50% = dead center)
  const meterPct = Math.max(6, Math.min(94, 50 + (shiftPx / 104) * 44));
  const safeTarget = Math.max(1, targetScore);

  const renderScorePips = (score: number, team: 1 | 2, isWinnerCard: boolean) => {
    const isTeam1 = team === 1;
    if (safeTarget <= 10) {
      return (
        <div
          className={`flex items-center gap-1 ${isTeam1 ? 'justify-start' : 'justify-end'}`}
          aria-hidden="true"
        >
          {Array.from({ length: safeTarget }).map((_, idx) => {
            const filled = isTeam1 ? idx < score : idx >= safeTarget - score;
            return (
              <span
                key={idx}
                className={`h-2 flex-1 max-w-[20px] rounded-full transition-all duration-300 ${
                  filled
                    ? isWinnerCard
                      ? 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]'
                      : isTeam1
                        ? 'bg-sky-500 dark:bg-cyan-400 shadow-xs'
                        : 'bg-orange-500 dark:bg-orange-400 shadow-xs'
                    : isWinnerCard
                      ? 'bg-white/25'
                      : 'bg-slate-200 dark:bg-slate-700/80'
                }`}
              />
            );
          })}
        </div>
      );
    }

    const pct = Math.min(100, Math.round((score / safeTarget) * 100));
    return (
      <div
        className={`h-2 w-full rounded-full overflow-hidden ${
          isWinnerCard
            ? 'bg-white/25'
            : 'bg-slate-200 dark:bg-slate-700/80'
        }`}
        aria-hidden="true"
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isWinnerCard
              ? 'bg-amber-300'
              : isTeam1
                ? 'bg-sky-500 dark:bg-cyan-400'
                : 'bg-orange-500 dark:bg-orange-400'
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    );
  };

  const renderWinnerInlineResult = (team: 1 | 2) => {
    const isTeam1 = team === 1;
    return (
      <div className="mt-2 pt-2 border-t border-white/25 space-y-2 animate-pop-in">
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-6 h-6 rounded-lg bg-amber-300 text-amber-950 flex items-center justify-center shrink-0 shadow-xs">
              <Trophy className="w-3.5 h-3.5" />
            </span>
            <div className="min-w-0 text-left">
              <div className="font-display font-black text-xs sm:text-sm leading-tight text-white truncate">
                Team {team} Wins!
              </div>
              <div className="text-[10px] font-bold text-white/85 tabular-nums">
                Final {team1Score} – {team2Score} (Goal {targetScore})
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onPlayAgain();
            }}
            className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 font-display font-extrabold text-[11px] sm:text-xs shadow-sm transition-all cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Play Again</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onGoToTitleScreen();
            }}
            className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-xl font-display font-bold text-[11px] sm:text-xs transition-all cursor-pointer whitespace-nowrap ${
              isTeam1
                ? 'bg-sky-950/45 hover:bg-sky-950/65 text-white border border-white/25'
                : 'bg-orange-950/45 hover:bg-orange-950/65 text-white border border-white/25'
            }`}
            title="Return to Title Screen"
          >
            <Home className="w-3.5 h-3.5" />
            <span>Title</span>
          </button>
        </div>
      </div>
    );
  };

  const team1ActiveHighlight = lastScorer === 1 || winnerTeam === 1;
  const team2ActiveHighlight = lastScorer === 2 || winnerTeam === 2;
  const team1IsLeading = winnerTeam === null && team1Score > team2Score;
  const team2IsLeading = winnerTeam === null && team2Score > team1Score;

  return (
    <div className="w-full max-w-[1720px] mx-auto px-0.5 sm:px-1">
      <div
        className="rounded-3xl px-2.5 py-2.5 sm:px-4 sm:py-3 shadow-xl border-2 grid grid-cols-2 md:grid-cols-[225px_1fr_225px] lg:grid-cols-[270px_1fr_270px] xl:grid-cols-[300px_1fr_300px] items-stretch gap-2 sm:gap-3.5 bg-white/95 dark:bg-slate-900/94 border-white/90 dark:border-slate-700/85"
      >
        {/* LEFT WING: Redesigned Team 1 Scoreboard (+ Inline Winner Result when Team 1 wins) */}
        <div
          className={`col-span-1 row-start-1 md:col-start-1 rounded-2xl px-3 py-2.5 border-2 transition-all duration-200 flex flex-col justify-between relative overflow-hidden ${
            winnerTeam === 1
              ? 'bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 text-white border-amber-300 ring-2 ring-amber-300/60 shadow-xl'
              : team1ActiveHighlight
                ? 'bg-gradient-to-br from-sky-500 to-blue-600 text-white border-sky-300 shadow-lg scale-[1.02]'
                : winnerTeam === 2
                  ? 'bg-slate-50/90 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 opacity-75'
                  : 'bg-gradient-to-b from-sky-50/95 to-white dark:from-sky-950/65 dark:to-slate-900/90 text-slate-900 dark:text-sky-50 border-sky-200/90 dark:border-cyan-500/40 shadow-xs'
          }`}
        >
          {/* Top Team Crest + Live Status Tag */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className={`w-6 h-6 rounded-lg font-display font-black text-[11px] flex items-center justify-center shrink-0 shadow-xs ${
                  team1ActiveHighlight
                    ? 'bg-white/20 text-white border border-white/30'
                    : 'bg-gradient-to-br from-sky-500 to-blue-600 text-white'
                }`}
              >
                T1
              </span>
              <span className="font-display font-extrabold text-xs sm:text-sm tracking-tight truncate">
                Team 1
              </span>
            </div>

            {winnerTeam === 1 ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-amber-300 text-amber-950 px-2 py-0.5 rounded-md shrink-0 shadow-xs">
                <Trophy className="w-3 h-3" />
                <span>Winner</span>
              </span>
            ) : lastScorer === 1 ? (
              <span className="text-[10px] font-black bg-amber-300 text-amber-950 px-1.5 py-0.5 rounded-md animate-pop-in shrink-0">
                +1 PT!
              </span>
            ) : team1IsLeading ? (
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md shrink-0 bg-sky-100 dark:bg-cyan-500/20 text-sky-700 dark:text-cyan-300">
                Lead
              </span>
            ) : team1Progress > 0 && winnerTeam === null ? (
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md shrink-0 bg-sky-100/80 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300">
                Pulling
              </span>
            ) : null}
          </div>

          {/* Score Number + Target + Segmented Score Pips */}
          <div className="mt-1.5 space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span className="font-display font-black text-3xl sm:text-4xl leading-none tracking-tight">
                  {team1Score}
                </span>
                <span
                  className={`text-xs font-extrabold uppercase ${
                    team1ActiveHighlight
                      ? 'text-sky-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  / {targetScore} pts
                </span>
              </div>

              {/* Word dot connection live indicator */}
              {winnerTeam === null && (
                <span
                  className={`text-[10px] font-extrabold tabular-nums ${
                    team1ActiveHighlight
                      ? 'text-sky-100'
                      : 'text-sky-600 dark:text-cyan-300'
                  }`}
                >
                  {Math.round(team1Progress * 100)}%
                </span>
              )}
            </div>

            {renderScorePips(team1Score, 1, team1ActiveHighlight)}

            {/* Live Pull Progress Meter for Current Word */}
            {winnerTeam === null && (
              <div
                className={`h-1.5 w-full rounded-full overflow-hidden ${
                  team1ActiveHighlight
                    ? 'bg-white/25'
                    : 'bg-sky-100 dark:bg-slate-800'
                }`}
                title="Team 1 live word pull power"
              >
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    team1ActiveHighlight
                      ? 'bg-emerald-300'
                      : 'bg-gradient-to-r from-sky-400 to-cyan-500'
                  }`}
                  style={{ width: `${Math.round(team1Progress * 100)}%` }}
                />
              </div>
            )}
          </div>

          {/* Winner Result Inline beside Team 1 Scoreboard */}
          {winnerTeam === 1 && renderWinnerInlineResult(1)}
        </div>

        {/* CENTER STAGE: Match Strip, Bidirectional Tug Gauge & Live2D Tug-of-War Canvas */}
        <div className="col-span-2 row-start-2 md:col-span-1 md:col-start-2 md:row-start-1 relative flex flex-col justify-between min-w-0">
          {/* Top Broadcast Info + Real-Time Rope Advantage Gauge */}
          <div className="space-y-1.5 px-1">
            <div className="flex items-center justify-between gap-2 text-[10px] sm:text-xs font-extrabold whitespace-nowrap">
              <span className="flex items-center gap-1 text-sky-600 dark:text-cyan-300">
                <span className="w-2 h-2 rounded-full inline-block bg-sky-500 dark:bg-cyan-400" />
                <span className="hidden sm:inline">Team 1 Side</span>
                <span className="sm:hidden">T1</span>
              </span>

              <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
                <span>{vocabMode === 'same' ? 'Same Words' : 'Random Words'}</span>
                <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                  <Flag className="w-3 h-3 text-amber-500 dark:text-amber-400" />
                  <span>First to {targetScore}</span>
                </span>
              </div>

              <span className="flex items-center gap-1 text-orange-600 dark:text-orange-300">
                <span className="hidden sm:inline">Team 2 Side</span>
                <span className="sm:hidden">T2</span>
                <span className="w-2 h-2 rounded-full inline-block bg-orange-500 dark:bg-orange-400" />
              </span>
            </div>

            {/* Real-time Tug Balance Gauge */}
            <div
              className="relative h-2.5 w-full rounded-full border overflow-hidden bg-slate-100 dark:bg-slate-800 border-slate-200/80 dark:border-slate-700"
            >
              {/* Left & right half tint */}
              <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r to-transparent from-sky-400/25" />
              <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-l to-transparent from-orange-400/25" />
              {/* Center divider tick */}
              <div className="absolute inset-y-0 left-1/2 -translate-x-px w-0.5 z-10 bg-slate-400/70 dark:bg-slate-500" />
              {/* Sliding rope knot indicator */}
              <div
                className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 shadow-sm transition-all duration-300 z-20 ${
                  meterPct < 46
                    ? 'bg-sky-500 dark:bg-cyan-400'
                    : meterPct > 54
                      ? 'bg-orange-500 dark:bg-orange-400'
                      : 'bg-amber-400'
                }`}
                style={{ left: `${meterPct}%` }}
              />
            </div>
          </div>

          <div className="relative w-full h-[118px] sm:h-[144px] lg:h-[164px] overflow-visible bg-transparent mt-0.5">
            <Live2DTugOfWarScene
              shiftPx={shiftPx}
              team1Mood={team1Mood}
              team2Mood={team2Mood}
              isActivePlay={matchInMotion}
              lastScorer={lastScorer}
              team1Score={team1Score}
              team2Score={team2Score}
              pullPulse={pullPulse}
            />

            {lastScorer && !winnerTeam && (
              <div
                className={`absolute top-1 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full text-xs font-display font-bold shadow-md flex items-center gap-1 animate-pop-in whitespace-nowrap ${
                  lastScorer === 1
                    ? 'bg-sky-600 text-white'
                    : 'bg-orange-600 text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>Team {lastScorer} Pulls +1!</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT WING: Redesigned Team 2 Scoreboard (+ Inline Winner Result when Team 2 wins) */}
        <div
          className={`col-span-1 row-start-1 md:col-start-3 rounded-2xl px-3 py-2.5 border-2 transition-all duration-200 flex flex-col justify-between relative overflow-hidden ${
            winnerTeam === 2
              ? 'bg-gradient-to-br from-orange-500 via-rose-500 to-rose-600 text-white border-amber-300 ring-2 ring-amber-300/60 shadow-xl'
              : team2ActiveHighlight
                ? 'bg-gradient-to-br from-orange-500 to-rose-600 text-white border-orange-300 shadow-lg scale-[1.02]'
                : winnerTeam === 1
                  ? 'bg-slate-50/90 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 opacity-75'
                  : 'bg-gradient-to-b from-orange-50/95 to-white dark:from-orange-950/60 dark:to-slate-900/90 text-slate-900 dark:text-orange-50 border-orange-200/90 dark:border-orange-500/40 shadow-xs'
          }`}
        >
          {/* Top Team Crest + Live Status Tag */}
          <div className="flex items-center justify-between gap-1.5">
            {winnerTeam === 2 ? (
              <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider bg-amber-300 text-amber-950 px-2 py-0.5 rounded-md shrink-0 shadow-xs">
                <Trophy className="w-3 h-3" />
                <span>Winner</span>
              </span>
            ) : lastScorer === 2 ? (
              <span className="text-[10px] font-black bg-amber-300 text-amber-950 px-1.5 py-0.5 rounded-md animate-pop-in shrink-0">
                +1 PT!
              </span>
            ) : team2IsLeading ? (
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-1.5 py-0.5 rounded-md shrink-0 bg-orange-100 dark:bg-orange-500/20 text-orange-700 dark:text-orange-300">
                Lead
              </span>
            ) : team2Progress > 0 && winnerTeam === null ? (
              <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md shrink-0 bg-orange-100/80 dark:bg-orange-500/15 text-orange-700 dark:text-orange-300">
                Pulling
              </span>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-1.5 min-w-0">
              <span className="font-display font-extrabold text-xs sm:text-sm tracking-tight truncate">
                Team 2
              </span>
              <span
                className={`w-6 h-6 rounded-lg font-display font-black text-[11px] flex items-center justify-center shrink-0 shadow-xs ${
                  team2ActiveHighlight
                    ? 'bg-white/20 text-white border border-white/30'
                    : 'bg-gradient-to-br from-orange-500 to-rose-600 text-white'
                }`}
              >
                T2
              </span>
            </div>
          </div>

          {/* Score Number + Target + Segmented Score Pips */}
          <div className="mt-1.5 space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              {winnerTeam === null ? (
                <span
                  className={`text-[10px] font-extrabold tabular-nums ${
                    team2ActiveHighlight
                      ? 'text-orange-100'
                      : 'text-orange-600 dark:text-orange-300'
                  }`}
                >
                  {Math.round(team2Progress * 100)}%
                </span>
              ) : (
                <span />
              )}

              <div className="flex items-baseline gap-1.5 tabular-nums">
                <span
                  className={`text-xs font-extrabold uppercase ${
                    team2ActiveHighlight
                      ? 'text-orange-100'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  {targetScore} pts /
                </span>
                <span className="font-display font-black text-3xl sm:text-4xl leading-none tracking-tight">
                  {team2Score}
                </span>
              </div>
            </div>

            {renderScorePips(team2Score, 2, team2ActiveHighlight)}

            {/* Live Pull Progress Meter for Current Word */}
            {winnerTeam === null && (
              <div
                className={`h-1.5 w-full rounded-full overflow-hidden flex justify-end ${
                  team2ActiveHighlight
                    ? 'bg-white/25'
                    : 'bg-orange-100 dark:bg-slate-800'
                }`}
                title="Team 2 live word pull power"
              >
                <div
                  className={`h-full rounded-full transition-all duration-200 ${
                    team2ActiveHighlight
                      ? 'bg-emerald-300'
                      : 'bg-gradient-to-l from-orange-400 to-rose-500'
                  }`}
                  style={{ width: `${Math.round(team2Progress * 100)}%` }}
                />
              </div>
            )}
          </div>

          {/* Winner Result Inline beside Team 2 Scoreboard */}
          {winnerTeam === 2 && renderWinnerInlineResult(2)}
        </div>
      </div>
    </div>
  );
};
