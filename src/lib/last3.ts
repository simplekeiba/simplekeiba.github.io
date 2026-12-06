/**
 * ラスト3戦賞（docs/spec.md §4.8.8）。
 *
 * 朝日杯FS・ホープフルS・有馬記念の3戦だけを対象に、指名馬が1着なら
 * その馬の単勝確定オッズをそのままポイントにする別枠のランキング。
 * 本戦の得点・順位には影響しない。
 *
 * このファイルは型以外を import しない（`scripts/last3Test.mjs` から
 * Node でそのまま読み込んでテストするため）。races は呼び出し側から渡す。
 */
import type { Participant, RaceInfo } from './yosouou';

/**
 * 対象レースの位置（`races.json` の並びで10〜12戦目）。
 * 公開用シートの `r10_points` / `r11_points` / `r12_points` 列と同じ順に並べること。
 */
export const LAST3_RACE_INDEXES = [9, 10, 11] as const;

/** ランキング表で「どのレースを当てたか」を示すときの短い名前。LAST3_RACE_INDEXES と同じ順 */
const SHORT_NAMES = ['朝日杯FS', 'ホープフルS', '有馬記念'] as const;

/** 本戦で1着を当てたときの得点。公開用シートの値がこれなら1着的中と判定する */
const WIN_POINTS = 5;

export interface Last3Race extends RaceInfo {
  shortName: string;
  /** 結果は出ている（winner がある）が、winOdds がまだ入っていない */
  oddsPending: boolean;
}

export interface Last3Entry {
  id: string;
  radioName: string;
  /** 合計ポイントの10倍（小数の誤差を避けるため整数で持つ）。表示は formatLast3Points() */
  pointsTenths: number;
  /** 当てたレースの短い名前（開催順） */
  wonRaces: string[];
  rank: number;
}

export interface Last3Standings {
  races: Last3Race[];
  /** ポイントを獲得した人だけ（docs/spec.md §4.8.8）。順位順 */
  entries: Last3Entry[];
  /** 対象3戦のどれかに有効な応募をした人数 */
  entrantCount: number;
  /** 対象3戦のうち、結果が1つでも出ているか */
  started: boolean;
}

/** 単勝オッズ（2.3 など）を10倍の整数にする */
function toTenths(odds: number): number {
  return Math.round(odds * 10);
}

/** 10倍の整数で持っているポイントを「2.3」の形にする */
export function formatLast3Points(tenths: number): string {
  return (tenths / 10).toFixed(1);
}

/** 単勝オッズを「2.3」の形にする（10.0 も小数第1位まで出す） */
export function formatOdds(odds: number): string {
  return formatLast3Points(toTenths(odds));
}

export function getLast3Races(races: RaceInfo[]): Last3Race[] {
  return LAST3_RACE_INDEXES.map((raceIndex, i) => {
    const race = races[raceIndex];
    if (!race) throw new Error(`[last3] races.json に ${raceIndex + 1} 戦目がありません`);
    return {
      ...race,
      shortName: SHORT_NAMES[i],
      oddsPending: Boolean(race.winner) && race.winOdds === undefined,
    };
  });
}

/**
 * ラスト3戦賞の順位を計算する。
 *
 * 合計ポイントが同じなら同順位とし、次の順位を飛ばす（例：1位, 2位, 2位, 4位）。
 * 本戦と違い、1着的中数などでの比較はしない（docs/spec.md §4.8.8）。
 * 並べ替えは安定ソートなので、同点どうしは participants の並び（応募順）のまま残る。
 */
export function computeLast3(participants: Participant[], races: RaceInfo[]): Last3Standings {
  const last3Races = getLast3Races(races);

  last3Races.forEach((race, i) => {
    if (!race.oddsPending) return;
    const winners = participants.filter((p) => p.last3Points?.[i] === WIN_POINTS).length;
    if (winners > 0) {
      console.warn(
        `[last3] ${race.name} の winOdds が races.json にありません。1着的中 ${winners} 名分がラスト3戦賞に数えられていません`
      );
    }
  });

  let entrantCount = 0;
  const scored: Omit<Last3Entry, 'rank'>[] = [];

  for (const p of participants) {
    const results = p.last3Points ?? [];
    if (results.some((v) => v !== null && v !== undefined)) entrantCount++;

    let pointsTenths = 0;
    const wonRaces: string[] = [];
    last3Races.forEach((race, i) => {
      if (results[i] !== WIN_POINTS || race.winOdds === undefined) return;
      pointsTenths += toTenths(race.winOdds);
      wonRaces.push(race.shortName);
    });

    if (pointsTenths > 0) {
      scored.push({ id: p.id, radioName: p.radioName, pointsTenths, wonRaces });
    }
  }

  const sorted = [...scored].sort((a, b) => b.pointsTenths - a.pointsTenths);
  const entries: Last3Entry[] = [];
  sorted.forEach((entry, index) => {
    const prev = entries[index - 1];
    const rank = prev && prev.pointsTenths === entry.pointsTenths ? prev.rank : index + 1;
    entries.push({ ...entry, rank });
  });

  return {
    races: last3Races,
    entries,
    entrantCount,
    started: last3Races.some((race) => Boolean(race.winner)),
  };
}
