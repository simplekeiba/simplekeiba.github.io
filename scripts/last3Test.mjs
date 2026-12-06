// ラスト3戦賞（src/lib/last3.ts）の計算を確かめる。
// 使い方: node scripts/last3Test.mjs   （Node 23.6 以降。.ts を型だけ外して読み込む）
import { computeLast3, formatLast3Points, formatOdds } from '../src/lib/last3.ts';

const base = [
  ...Array.from({ length: 9 }, (_, i) => ({ name: `R${i + 1}`, date: '2026-09-27', deadline: '2026-09-26T23:59:59+09:00' })),
];
const races = (r10, r11, r12) => [...base, r10, r11, r12];
const race = (name, winner, winOdds) => ({ name, date: '2026-12-20', deadline: '2026-12-19T23:59:59+09:00', winner, winOdds });

const P = (id, last3Points) => ({ id, radioName: id, totalPoints: 0, firstPlaceCount: 0, secondPlaceCount: 0, rank: null, last3Points });

let ng = 0;
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) ng++;
  console.log(`  ${ok ? '✓' : '✗'} ${label}`);
  if (!ok) console.log(`     期待: ${JSON.stringify(expected)}\n     実際: ${JSON.stringify(actual)}`);
}

console.log('結果が出る前');
{
  const s = computeLast3(
    [P('a', [0, null, null]), P('b', [null, null, 0]), P('c', [null, null, null])],
    races(race('朝日杯'), race('ホープフル'), race('有馬'))
  );
  check('表は空', s.entries, []);
  check('応募者は有効な応募がある2名', s.entrantCount, 2);
  check('未開始', s.started, false);
}

console.log('朝日杯のみ結果（2.3倍）');
{
  const s = computeLast3(
    [P('a', [5, null, null]), P('b', [3, null, null]), P('c', [5, 0, null]), P('d', [0, null, null])],
    races(race('朝日杯', 'X', 2.3), race('ホープフル'), race('有馬'))
  );
  check('1着的中の2名だけ・同点は同順位', s.entries.map((e) => [e.id, e.rank, formatLast3Points(e.pointsTenths)]), [['a', 1, '2.3'], ['c', 1, '2.3']]);
  check('2着(3点)はポイントなし', s.entries.some((e) => e.id === 'b'), false);
  check('開始済み', s.started, true);
}

console.log('3戦終了・同点で次の順位を飛ばす・小数の誤差なし');
{
  const s = computeLast3(
    [
      P('a', [5, 0, 0]),   // 2.3
      P('b', [0, 0, 5]),   // 10.0
      P('c', [5, 5, 0]),   // 2.3 + 7.7 = 10.0
      P('d', [0, 5, 0]),   // 7.7
      P('e', [5, 5, 5]),   // 20.0
      P('f', [0, 0, 0]),
    ],
    races(race('朝日杯', 'X', 2.3), race('ホープフル', 'Y', 7.7), race('有馬', 'Z', 10))
  );
  check(
    '順位',
    s.entries.map((e) => [e.id, e.rank, formatLast3Points(e.pointsTenths)]),
    [['e', 1, '20.0'], ['b', 2, '10.0'], ['c', 2, '10.0'], ['d', 4, '7.7'], ['a', 5, '2.3']]
  );
  check('当てたレース', s.entries.find((e) => e.id === 'c').wonRaces, ['朝日杯FS', 'ホープフルS']);
  check('応募者は6名', s.entrantCount, 6);
  check('0.1+0.2 のような誤差が出ない', formatLast3Points(s.entries[0].pointsTenths), '20.0');
}

console.log('オッズ未入力');
{
  const s = computeLast3(
    [P('a', [5, null, null])],
    races(race('朝日杯', 'X'), race('ホープフル'), race('有馬'))
  );
  check('ポイントに数えない', s.entries, []);
  check('oddsPending が立つ', s.races.map((r) => r.oddsPending), [true, false, false]);
}

console.log('表示');
check('10倍は 10.0', formatOdds(10), '10.0');
check('2.3倍は 2.3', formatOdds(2.3), '2.3');
check('古いキャッシュ（last3Points なし）でも落ちない', computeLast3([{ id: 'x', radioName: 'x' }], races(race('a'), race('b'), race('c'))).entrantCount, 0);

console.log(ng === 0 ? '\nすべて成功' : `\n${ng} 件失敗`);
process.exit(ng === 0 ? 0 : 1);
