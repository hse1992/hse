import { CITIES } from '../data/hse.js';
import { nf, plural } from '../lib/format.js';
import { LEVELS, countOf, PROGRAMS_TOTAL, YEARS_TOTAL, GUESS_MAX } from '../data/study.js';

// The figure each beat of the lead-in turns on, picked out in the corporate
// blue — same as on the screens before this one. Painted inline: the shell
// draws the screen before the styles of the module arrive.
const mark = (text) =>
  `<span class="study-lead-mark" style="background: var(--hse-blue); color: var(--card)">${text}</span>`;

// Узкий экран решается один раз на загрузку: переходный экран собирается в
// meta, до всякого init, и смена ширины через границу страницу перезагружает.
export const PHONE = window.matchMedia('(max-width: 860px)').matches;

// Two colours of the brand book, one to a level: the cyan and the violet.
// Neither is the corporate blue — that one is on the patch in the line above
// the squares, and a field of it under the same line would read as one thing
// with it. They come inline with the markup — the shell draws the screen
// before the styles of the module arrive — but the tokens themselves are in
// the head from the first frame, so the names hold.
const DOT = 'var(--brand-cyan)';
const DOT_LIGHT = 'var(--brand-violet)';

// The far end of the scale the reader puts a mark on. A thousand years: round,
// so it reads as «up to a thousand» rather than as a hint, and the answer sits
// almost at the end of it — which is the picture the screen is after.

// The ruler under the bar, the same one the question about countries has: a
// mark every hundred years, and every one of them says which. A bar with
// nothing but its ends named gives the eye nothing to measure against.
// Built here and not in init(): the screen is drawn several beats before the
// block, and a scale that arrives later would arrive after the question.
const RULER = (() => {
  const TICK = 100;
  const FIGURE = 100;
  let out = '';
  for (let v = 0; v <= GUESS_MAX; v += TICK) {
    // The last figure carries the unit and is that much wider, so the one
    // before it stays a bare mark rather than crowding into it.
    const big = v % FIGURE === 0 && v !== GUESS_MAX - FIGURE;
    const where = v === 0 ? ' is-first' : v === GUESS_MAX ? ' is-last' : '';
    out += `<span class="study-guess-tick${big ? ' is-big' : ''}${where}"`
      + ` style="left: ${(v / GUESS_MAX) * 100}%">`
      + (big ? `<span>${nf(v)}${v === GUESS_MAX ? ' лет' : ''}</span>` : '')
      + '</span>';
  }
  return `<span class="study-guess-ruler" aria-hidden="true">${out}</span>`;
})();

// One square per programme, and they arrive a level at a time: first the
// longer degree, then the shorter one under it. The campuses have their own
// colours later on — here it is the levels that are told apart.
// Each wave says what it is: the first over its squares, the second under
// them, so the caption is on the outside of the field and the two blocks of
// squares meet in the middle as one.
const dotsOf = (level, stage, above) => {
  const n = CITIES.reduce((sum, c) => sum + countOf(c, level), 0);
  const dot = `<span class="study-lead-dot" style="background:${level.key === 'bachelor' ? DOT : DOT_LIGHT}"></span>`;
  const legend = `<span class="study-lead-legend">${nf(n)} ${plural(n, 'программа', 'программы', 'программ')} ${level.of}</span>`;
  return `<span class="study-lead-wave intro-stage" data-stage="${stage}">`
    + (above ? legend : '')
    + `<span class="study-lead-dots">${dot.repeat(n)}</span>`
    + (above ? '' : legend)
    + '</span>';
};

// The screen is drawn by the shell several beats before the block is built,
// and a module's stylesheet arrives with the block — so the styles of the
// screen travel with the screen itself. Left in the block, the squares would
// be a run of inline spans, the beats could not take the place of one another
// and the parts of the screen would have no height for the shell to open them
// by. The card of the block is built out of the same parts, so their rules
// are here too — one copy, and it stands for both.
const LEAD_STYLE = `<style>
  .study-art {
    flex: none;
    width: 88px;
    height: 88px;
  }
  .study-art svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .study-since {
    font-size: 1.125rem;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--text);
  }
  .study-since b {
    font-weight: 700;
    color: var(--hse-blue);
  }
  .study-event {
    font-size: 0.9375rem;
    color: var(--text-secondary);
  }

  /* ---------- The lead-in screen ---------- */

  /* The squares and the beat that follows them stand in one box, one over
     the other: the squares leave as the next arrives, so it takes their
     place instead of being pushed down by them. The one that grows into
     place needs a box of its own. */
  .study-lead-swap {
    display: grid;
    margin-top: 0.45em;
  }

  /* The layers sit at the foot of the box, not at its head: the box is as
     tall as the squares all the way through, and a beat pinned to the top of
     it would stand a long way above the scale it belongs with. */
  .study-lead-beat {
    grid-area: 1 / 1;
    align-self: end;
  }

  /* The three share the box, so they must not be seen through each other:
     one is gone by the time the beat after it has come two fifths of the
     way, and that one only starts showing at half. The page shell owns the
     opacity of a part while it grows — hence all of them from the inside,
     by how far their beat has come. */
  .study-lead-gone {
    display: block;
    opacity: calc(1 - var(--lead-stage-2, 0) * 2.5);
  }

  /* The question stands in the same place and is given the same room as the
     answer that replaces it, so nothing moves between the two beats. */
  .study-lead-ask {
    display: block;
    margin-top: 1.8em;
    opacity: min(calc(var(--lead-stage-2, 1) * 2 - 1),
                 calc(1 - var(--lead-stage-3, 0) * 2.5));
  }

  /* The turn of the screen, and it is given room: the answer should not
     read as the next line of the heading. The year that follows keeps the
     answer in view. */
  .study-lead-answer {
    display: block;
    margin-top: 1.8em;
    opacity: min(calc(var(--lead-stage-3, 1) * 2 - 1),
                 calc(1 - var(--lead-stage-4, 0) * 2.5));
  }

  /* What the figure answers, set small under it — the number is the thing
     to be read here, the sentence only says what it counts. */
  .study-lead-say {
    display: block;
    margin-top: 0.4em;
    text-align: center;
    font-size: calc(1rem * var(--intro-k, 1.55));
    color: var(--text-secondary);
  }

  /* The year follows the figure and completes the thought. */
  .study-lead-then {
    display: block;
    margin-top: 1.8em;
    opacity: calc(var(--lead-stage-4, 1) * 2 - 1);
  }

  /* На широком экране ответ и год делят ячейку, а ушедшая шкала по-прежнему
     держит место под ней. Разводим обе коробки в эту свободную область,
     не меняя высоту экрана и положение предыдущих тактов. Высота карточки
     берется из той же мерки, что и на телефоне. */
  @media (min-width: 861px) and (prefers-reduced-motion: no-preference) {
    #study .viz-lead {
      --wide-swap: calc(0.6 * var(--lead-stage-4, 0) * (var(--then-h, 0px) + 16px));
    }
    .study-lead-answer { opacity: calc(var(--lead-stage-3, 1) * 2 - 1); }
    .study-lead-beat-answer { transform: translateY(calc(-1 * var(--wide-swap))); }
    .study-lead-beat-then { transform: translateY(var(--wide-swap)); }
  }

  /* ---------- The mark the reader puts down ---------- */

  /* The scale comes with the question and stays through the answer: the mark
     and the true figure are read against each other. It goes only when the
     year takes the screen — by then it has said everything it had to. */
  .study-lead-guess {
    display: block;
    margin-top: 1.1em;
  }

  .study-lead-guess-in {
    display: block;
    opacity: calc(1 - var(--lead-stage-4, 0) * 2.5);
  }

  /* The bar is the slider: its hit area reaches above and below, so the mark
     can be put down by a click anywhere along it. */
  .study-scale {
    display: block;
    position: relative;
    max-width: 720px;
    margin: 0 auto;
    padding: calc(14px + 1.05rem * var(--intro-k, 1.55) + 14px) 0 4px;
    cursor: pointer;
    touch-action: none;
  }

  /* Рамку фокуса берет полоса, а не коробка. Коробка шкалы — это и полоса, и
     линейка с подписями под ней, и поля вокруг: обведенная целиком, она
     вставала прямоугольником вокруг всего вопроса. А приходит этот фокус не
     только табом — его берет подсказка (nudge), то есть читатель, который
     попросил идти дальше, не поставив метку, получал эту рамку в ответ. Так
     же сделано у того же вопроса в «Странах». */
  .study-scale:focus-visible {
    outline: none;
  }

  .study-scale:focus-visible .study-scale-bar {
    outline: 2px solid var(--hse-blue);
    outline-offset: 4px;
  }

  /* The screen itself stands on the page ground, so the bar cannot be that
     same grey — it would not be seen at all. */
  .study-scale-bar {
    display: block;
    position: relative;
    height: 10px;
    border-radius: 5px;
    background: var(--brand-grey-light);
  }

  /* The true figure fills the bar up to itself, the way the answer about
     countries does: two marks side by side would leave the reader working out
     which of them is theirs. It grows with the beat that brings the answer. */
  .study-scale-fill {
    position: absolute;
    left: 0;
    top: 0;
    bottom: 0;
    width: 0;
    border-radius: 5px;
    background: var(--hse-blue);
  }

  /* The reader's own mark: a line across the bar, dark enough to be read both
     on the empty bar and on the filled one. */
  .study-scale-mark {
    position: absolute;
    left: 0;
    top: 50%;
    width: 5px;
    height: 30px;
    border-radius: 3px;
    background: var(--text);
    opacity: 0;
    transform: translate(-50%, -50%);
    transition: left 160ms ease;
  }

  .study-scale-mark.is-set { opacity: 1; }

  /* Число у метки — то же, что у вопроса про страны: над полосой, чтобы
     палец на телефоне его не закрывал, в цвете метки. После ответа рядом
     встает правильный, в цвете залитой части; совпали — подпись одна,
     «Точно!». Места под подписи шкала держит с самого начала (поле сверху),
     иначе первое касание сдвигало бы весь экран. Расставляет их placeTips
     из lib/ui.js: внутри шкалы и не друг на друге. Набраны от --intro-k,
     как и весь экран: на заголовочном кегле они растут вместе с ним. */
  .study-tip {
    position: absolute;
    left: 0;
    bottom: calc(100% + 14px);
    padding: 3px 8px;
    border-radius: 6px;
    font-size: calc(0.875rem * var(--intro-k, 1.55));
    font-weight: 700;
    line-height: 1.2;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
    color: var(--card);
    background: var(--text);
    pointer-events: none;
    /* Едет вместе с меткой — та переезжает за 160мс. */
    transition: left 160ms ease;
  }

  .study-tip[hidden] { display: none; }

  .study-tip.is-true {
    background: var(--hse-blue);
    animation: study-tip-in 260ms ease 200ms both;
  }

  @keyframes study-tip-in {
    from { opacity: 0; transform: translateY(4px); }
    to { opacity: 1; transform: none; }
  }

  /* Итог, к которому уходит фокус, когда нажатая кнопка исчезает. */
  .study-lead-guess-in:focus { outline: none; }
  .study-lead-guess-in:focus-visible {
    outline: 2px solid var(--hse-blue);
    outline-offset: 6px;
    border-radius: 6px;
  }

  /* Догадка на исторической карточке: в каком году пришлось бы начинать по
     ней. Карточка говорит про ответ, эта строка — про то, что думал
     читатель, и тише остального. Пустая — ее нет вовсе. */
  .study-yours {
    display: block;
    color: var(--text-secondary);
  }

  .study-yours:empty { display: none; }

  /* The ruler under the bar — the same one the question about countries has,
     so the two questions of the page are read the same way. It starts clear
     of the marks: they hang below the bar and must not be read through it. */
  .study-guess-ruler {
    display: block;
    position: relative;
    height: calc(1.6em * var(--intro-k, 1.55));
    margin-top: 16px;
  }

  .study-guess-tick {
    position: absolute;
    top: 0;
    width: 1px;
    height: 5px;
    margin-left: -0.5px;
    background: var(--btn-border);
  }

  .study-guess-tick.is-big {
    height: 9px;
    background: var(--text-caption);
  }

  .study-guess-tick span {
    position: absolute;
    top: 12px;
    left: 50%;
    transform: translateX(-50%);
    white-space: nowrap;
    font-size: calc(0.6875rem * var(--intro-k, 1.55));
    line-height: 1;
    color: var(--text-caption);
    font-variant-numeric: tabular-nums;
  }

  /* The figures at the ends would hang over the edge of the screen if they
     were centred on their mark like the rest. */
  .study-guess-tick.is-first span {
    left: 0;
    transform: none;
  }

  .study-guess-tick.is-last span {
    left: auto;
    right: 0;
    transform: none;
  }

  /* One line under the bar: what the mark says now, and what it said once the
     answer is out. */
  .study-lead-verdict {
    display: block;
    margin-top: 0.5em;
    text-align: center;
    font-size: calc(1rem * var(--intro-k, 1.55));
    color: var(--text-secondary);
  }

  .study-lead-verdict b {
    font-weight: 700;
    color: var(--text);
  }

  /* Две кнопки под шкалой: отправить догадку и попросить ответ без нее.
     Переносятся, если в строку не встают: на телефоне экран набран крупно, и
     вдвоем они в его ширину не умещаются — тогда вторая встает под первой.
     Обе уходят вместе, так что строка пропадает целиком. */
  .study-lead-send {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 0.6em;
    margin-top: 0.8em;
  }

  /* The same button the other question of the page sends its guess with —
     filled, in the corporate blue — but set against this screen, which is
     blown up as a whole. */
  .study-lead-check {
    display: block;
    padding: 0.62em 2em;
    font-size: calc(0.9375rem * var(--intro-k, 1.55));
    font-weight: 600;
    color: var(--card);
    background: var(--hse-blue);
    border-color: var(--hse-blue);
  }

  @media (hover: hover) {
    .study-lead-check:hover {
      color: var(--card);
      background: var(--link-hover);
      border-color: var(--link-hover);
    }
  }

  .study-lead-check:disabled {
    opacity: 0.35;
    cursor: default;
    background: var(--hse-blue);
    border-color: var(--hse-blue);
  }

  .study-lead-check[hidden] {
    display: none;
  }

  /* Выход из вопроса — обычной кнопкой страницы: угадывать никто не обязан,
     но главное действие на экране все же догадка. */
  .study-lead-skip {
    display: block;
    padding: 0.62em 1.4em;
    font-size: calc(0.875rem * var(--intro-k, 1.55));
  }

  .study-lead-skip[hidden] {
    display: none;
  }

  /* Asked to go on without a mark: the bar says where the reader is expected. */
  .study-scale.is-nudged .study-scale-bar {
    animation: study-nudge 620ms cubic-bezier(0.215, 0.61, 0.355, 1);
  }

  @keyframes study-nudge {
    0%, 100% { background: var(--brand-grey-light); }
    30% { background: var(--brand-cyan); }
  }


  @media (prefers-reduced-motion: reduce) {
    .study-scale.is-nudged .study-scale-bar { animation: none; }
    .study-scale-mark,
    .study-scale-fill { transition: none; }
    .study-tip { transition: none; }
    .study-tip.is-true { animation: none; }
  }

  /* The same figure the block itself opens with, so the screen and the
     block read as one thought. Its unit stands beside it, smaller and
     quieter, exactly as it does there. */
  .study-lead-years {
    display: flex;
    align-items: baseline;
    justify-content: center;
    gap: 0.18em;
    line-height: 1;
    letter-spacing: -0.04em;
    font-weight: 700;
    font-size: min(calc(3.25rem * var(--intro-k, 1.55)), 9vh);
    font-variant-numeric: tabular-nums;
    color: var(--hse-blue);
  }

  .study-lead-years-unit {
    font-size: 0.36em;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--text-secondary);
  }

  /* The year is the second figure of the screen, so it is set as a figure
     and not as a word in the middle of a sentence — the line that leads to
     it stands over it, and «году» beside it, the way the unit of the big
     number does. */
  .study-lead-year {
    display: flex;
    align-items: baseline;
    gap: 0.2em;
    line-height: 1.05;
    font-size: min(calc(3.25rem * var(--intro-k, 1.55)), 9vh);
    font-weight: 700;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
    color: var(--hse-blue);
  }

  /* The card is the whole of its beat, so it needs no room of its own on
     top of the room the beat already has. */
  .study-lead-then .study-lead-card {
    margin-top: 0;
  }

  .study-lead-year-unit {
    font-size: 0.44em;
    font-weight: 600;
    letter-spacing: -0.01em;
    color: var(--text-secondary);
  }

  /* The line that runs into the heading itself, so it is set larger than
     the screen around it — and scaled with it, like everything else here.
     It stands under the swap box, not in it: by then the number and the
     year are what it is said about, and they stay. */
  .study-lead-outro {
    display: block;
    margin-top: 0.7em;
    /* Under the middle of what it is said about: the figure, the line
       beneath it and the card all stand centred, and the heading is the
       only thing on this screen set from the left edge. */
    text-align: center;
    font-size: calc(1.25rem * var(--intro-k, 1.55));
    color: var(--text);
  }

  /* Every programme as a square, a level to a wave. The waves meet with
     exactly the gap the squares have between them, so the two of them read
     as one field with a lighter half. Spans, not divs — the shell puts the
     screen inside a <p>. */
  .study-lead-wave {
    display: block;
  }

  .study-lead-wave:first-child {
    margin-top: 0.6em;
  }

  .study-lead-wave + .study-lead-wave {
    margin-top: 5px;
  }

  .study-lead-legend {
    display: block;
    font-size: calc(0.8125rem * var(--intro-k, 1.55));
    line-height: 1.3;
    color: var(--text-secondary);
  }

  .study-lead-legend:first-child { margin-bottom: 0.5em; }
  .study-lead-legend:last-child { margin-top: 0.6em; }

  .study-lead-dots {
    display: grid;
    grid-template-columns: repeat(32, 1fr);
    gap: 5px;
    max-width: 880px;
  }

  .study-lead-dot {
    aspect-ratio: 1;
    border-radius: 3px;
  }

  /* The year the beat before last stands on, in the middle of the screen.
     Set at the size of the screen around it, and its figure as big as the
     one it follows: the two beats are one thought, and a card set at its
     own size read as an afterthought next to the number. */
  .study-lead-card {
    display: flex;
    align-items: center;
    gap: clamp(20px, 4vh, 40px);
    max-width: 900px;
    margin: 0.7em auto 0;
    padding: clamp(26px, 5.6vh, 56px);
    border-radius: var(--r-canvas-card);
    background: var(--card);
    box-shadow: var(--card-shadow);
  }

  .study-lead-col {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  .study-lead-card .study-art {
    width: min(190px, 21vh);
    height: min(190px, 21vh);
  }
  .study-lead-card .study-since { font-size: min(calc(1rem * var(--intro-k, 1.55)), 2.8vh); color: var(--text-secondary); }
  .study-lead-card .study-event { font-size: min(calc(1rem * var(--intro-k, 1.55)), 2.8vh); }
  .study-lead-card .study-yours { font-size: min(calc(0.875rem * var(--intro-k, 1.55)), 2.4vh); margin-top: 0.3em; }

  /* The line of the screen carries a patch that runs over more than one
     line, and the headline leading of the shell would have the patches
     overlap. Scoped to this section — it is this screen that needs the
     air, not every lead-in on the page. */
  #study .viz-lead-value {
    line-height: 1.28;
  }

  /* The patch on a figure of the screen. Colour comes inline with the
     markup; what is left here is the shape of it. */
  .study-lead-mark {
    padding: 0.06em 0.3em;
    border-radius: 0.2em;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
  }

  @media (max-width: 860px) {
    .study-art { width: 64px; height: 64px; }
    .study-since { font-size: 1rem; }
    .study-event { font-size: 0.875rem; }
    /* Fewer squares to a row: at this width 28 of them would be specks. */
    /* The line above them is long, and on a phone the two together have
       only one screen: the squares keep the size they can. */
    .study-lead-dots { grid-template-columns: repeat(23, 1fr); gap: 3px; }
    .study-lead-dot { border-radius: 2px; }
    /* On a phone the screen has one column and no room to spare: the
       figure still leads, but by less. */
    .study-lead-ask,
    .study-lead-answer,
    .study-lead-then { margin-top: 0.7em; }

    /* Ответ не уступает места году: из этих лет год и получился, и порознь
       их читать незачем. На пятом такте ответ поднимается наверх, а карточка
       года разворачивается под ним.

       Стоят они в одной ячейке коробки подмены, друг на друге, — поэтому
       место разводится руками: карточка отступает сверху на высоту ответа, а
       ответ поднимается на высоту карточки. Высоты меряет модуль
       (measureSwap в init): в ячейке они наложены, и вычесть одну из другой
       средствами стилей нечем.

       Столкнуться они не могут: и подъем, и рост идут по одному и тому же
       --lead-stage-4, а он у каркаса уже сглаженный, — на любой точке такта
       между ними остается зазор в свою долю от --swap-gap. */
    #study .viz-lead { --swap-gap: 16px; }

    .study-lead-answer { opacity: calc(var(--lead-stage-3, 1) * 2 - 1); }

    /* Поднимается коробка такта, а не сам ответ внутри нее: каждую часть
       каркас режет по своему краю (overflow: hidden), и уехавший вверх ответ
       она срезала бы целиком — на экране оставалась бы пустота. */
    .study-lead-beat-answer {
      transform: translateY(calc(-1 * var(--lead-stage-4, 0)
        * (var(--then-h, 0px) + var(--swap-gap))));
    }

    .study-lead-beat-then {
      margin-top: calc(var(--lead-stage-4, 0) * (var(--ans-h, 0px) + var(--swap-gap)));
    }

    /* Место под ответ берется у шкалы: к этому такту она уже сказала все, что
       могла, и уходит (--lead-stage-4 гасит ее и так). Берется ровно столько,
       на сколько подросла коробка подмены, и в ту же долю такта — высота
       экрана не меняется ни на кадр.

       Так и нужно: сжатие экрана (--lead-squeeze) каркас считает в состоянии,
       в котором экран выше всего, — а экран, который на последнем такте еще
       выше, он уменьшает целиком, и мельче становятся все пять тактов.
       Пока коробка растет внутри высоты квадратов, которую она держит и так,
       у шкалы не берется ничего: --swap-took до этого момента ноль.

       Саму высоту ставит reserve() в init — инлайном: место шкала держит с
       первого такта экрана, а перебить этим сжатие части каркасом можно
       только через min-height. Отступ шкалы уехал внутрь коробки: снаружи он
       остался бы стоять, когда от самой шкалы уже ничего не осталось. */
    .study-lead-guess {
      --swap-took: max(0px, calc(var(--lead-stage-4, 0)
        * (var(--then-h, 0px) + var(--ans-h, 0px) + var(--swap-gap))
        - var(--dots-h, 0px)));
      margin-top: 0;
    }

    .study-lead-guess-in { margin-top: 1.1em; }
    /* Все, что не заголовок, набрано крупнее, чем просит экран. Экран
       сжимается целиком, и набранное в рем выходит на нем в двенадцать
       пикселей — вопрос, шкала и кнопка читались мельче подписи под
       картинкой. Прибавка стоит доли сжатия: экран от нее чуть ниже, и
       заголовок садится на пару процентов — но вопрос, на который читателю
       отвечать, того стоит.

       Вопросу прибавка достается даром. Он стоит в коробке подмены, прижатый
       к ее низу, а высоту коробке задают квадраты программ — втрое выше его.
       Над вопросом на этом такте пустая треть экрана, и цифра с подписью
       растут в нее, ничего не отнимая. Платит за себя только шкала с кнопкой:
       они стоят под коробкой, и каждый их пиксель — пиксель общей высоты. */
    /* Сверху — место под число у метки: метка выше полосы на тринадцать
       пикселей, подпись стоит над ней. */
    .study-scale { padding: 46px 0 4px; }
    .study-tip { font-size: 1.125rem; }
    .study-scale-bar { height: 16px; }
    .study-scale-mark { width: 6px; height: 42px; }
    .study-guess-ruler { height: 1.9em; margin-top: 18px; }
    .study-guess-tick { height: 6px; }
    .study-guess-tick.is-big { height: 12px; }
    .study-guess-tick span { font-size: 1rem; top: 15px; }
    .study-lead-verdict { font-size: 1.25rem; }
    .study-lead-check { font-size: 1.3125rem; padding: 0.86em 2.6em; }
    .study-lead-skip { font-size: 1.125rem; padding: 0.8em 1.6em; }
    .study-lead-say { font-size: 1.5rem; }
    .study-lead-years { font-size: 5rem; }
    .study-lead-year { font-size: 2.125rem; }
    /* Карточка с годом на телефоне ложится в столбик. В строку картинка и три
       строки текста делят одну ширину, и тексту достается половина: «Тогда в
       Ладоге заложили каменную крепость» рвется там, где не нужно, а крепость
       выходит размером с иконку в списке. В столбик картинка становится
       вдвое крупнее, а строки идут во всю ширину.

       Место для этого есть и так: карточка стоит в коробке подмены, которая
       держит высоту самого высокого своего состояния — вопроса со шкалой,
       линейкой и кнопкой, — и до сих пор занимала меньше половины ее. Поэтому
       экран от этого не становится выше и не сжимается сильнее. */
    .study-lead-card {
      flex-direction: column;
      gap: 14px;
      margin-top: 0.6em;
      padding: 20px 18px 24px;
      text-align: center;
    }
    /* Крупнее, чем просит сам текст: экран сжимается целиком, и набранное в
       рем выходит на экране в тринадцать пикселей.

       Расти карточке целиком некуда: она и есть самое высокое состояние
       коробки подмены, и каждый лишний пиксель она тянет за собой на весь
       экран — тот сжимается сильнее, и прибавка съедает сама себя. Поэтому
       кегль прибавлен не из воздуха, а из картинки: крепость отдала полсотни
       точек ширины, и они ушли в строки. Высота карточки от этого прежняя, а
       читается она лучше — картинка и так узнается, а «Тогда в Ладоге
       заложили каменную крепость» набиралось вдвое мельче заголовка экрана.

       Размер картинки — еще и доля ширины: на тесном телефоне фиксированные
       точки встали бы впритык к краям карточки. */
    .study-lead-card .study-art { width: min(220px, 56%); height: auto; aspect-ratio: 1; }
    .study-lead-card .study-lead-col { align-items: center; gap: 10px; }
    .study-lead-card .study-since { font-size: 1.75rem; }
    .study-lead-card .study-event { font-size: 1.6875rem; }
    .study-lead-card .study-yours { font-size: 1.375rem; }
    .study-lead-card .study-lead-year { font-size: 3rem; }
    .study-lead-outro { font-size: 1.375rem; }

    /* Строки экрана выравниваются по длине, а не набиваются до края. Обе его
       половины — обычная и выделенная — делятся на строки сами по себе,
       потому что между ними стоит перенос: сверху две ровные строки текста,
       снизу две ровные строки плашки. Без этого верх разваливался на четыре
       обрубка, а плашка — на три прямоугольника разной длины. */
    #study .viz-lead-value { text-wrap: balance; }

    /* Плашка обнимает текст, а не коробку. Целым блоком (inline-block) она
       растягивалась во всю ширину экрана: своя ширина у такого блока — его
       самая длинная строка, а строка тут длиннее экрана, то есть во весь
       экран, — и под «программам» оставалось полплашки пустой синевы.
       Строчная плашка режется по каждой строке (box-decoration-break: clone),
       и каждый кусок выходит ровно по словам, которые на нем стоят. Рваными
       кусками это было до того, как выделение начали переносить на свою
       строку: кусков тогда было три, теперь два. Отступы сверху и снизу
       скромнее блочных: у строчной они наслаиваются на соседние строки —
       воздух под это дает line-height экрана. */
    #study .viz-lead-value .study-lead-mark {
      padding: 0.1em 0.3em;
    }
  }
</style>`;

export const meta = {
  id: 'study',
  // Short enough for the strip at the top of a phone — see meta.short in CLAUDE.md.
  short: 'Годы учебы',
  // Hands the reader over from the buildings: what they are all for, said at
  // once and shown at once — a square for every programme. The squares give
  // way to how long it would take to sit through them one after another, and
  // that to the year such a student would have had to start in. The last line
  // runs into the heading.
  lead: {
    // Уезжает тем же тактом, которым приходит титульная карточка: порознь
    // первый такт только убирал экран, не показывая ничего нового.
    together: true,
    // The screen grows by a whole block at a time, so it holds the middle of
    // the screen rather than the top edge of the title card to come.
    fit: 'center',
    // На телефоне выделенная фраза начинается со своей строки. Иначе плашка
    // цепляется хвостом за «обучаться», первый ее кусок выходит в два слова, а
    // три прямоугольника разной длины читаются как брак верстки. Перенос
    // инлайновый: каркас рисует экран до того, как приедут стили блока.
    value: 'Все эти здания нужны для того, чтобы студенты могли обучаться'
      + (PHONE ? '<br>' : ' ')
      + mark(`по ${nf(PROGRAMS_TOTAL)} образовательным программам`),
    text: LEAD_STYLE
      + '<span class="study-lead-swap">'
      + '<span class="study-lead-beat"><span class="study-lead-gone">'
      +   `${dotsOf(LEVELS[0], 1, true)}${dotsOf(LEVELS[1], 1, false)}`
      + '</span></span>'
      // The question stands where the answer will: a figure of its own, still
      // unknown, and one line asking for it. The scale to put a mark on is
      // under the screen — see below.
      + '<span class="study-lead-beat intro-stage" data-stage="2"><span class="study-lead-ask">'
      +   '<span class="study-lead-years" aria-hidden="true"><span data-el="guessValue">?</span>'
      +     '<span class="study-lead-years-unit" data-el="guessUnit">лет</span>'
      +   '</span>'
      +   '<span class="study-lead-say">уйдет, чтобы пройти их все одну за другой. '
      +     '<span data-el="askTail">Как думаешь, сколько?</span></span>'
      + '</span></span>'
      // The answer, in the place the question held: the figure first — it is
      // what the screen turns on — and the sentence it answers under it.
      + '<span class="study-lead-beat study-lead-beat-answer intro-stage" data-stage="3"><span class="study-lead-answer">'
      +   `<span class="study-lead-years">${nf(YEARS_TOTAL)}`
      +     `<span class="study-lead-years-unit">${plural(YEARS_TOTAL, 'год', 'года', 'лет')}</span>`
      +   '</span>'
      +   '<span class="study-lead-say">потребуется, чтобы последовательно обучиться на каждой из них</span>'
      + '</span></span>'
      // The answer stays above the year it leads to: one thought completed on
      // the next beat, with both parts visible together.
      + '<span class="study-lead-beat study-lead-beat-then intro-stage" data-stage="4"><span class="study-lead-then">'
      +   `<span class="study-lead-card" data-el="leadCard"></span>`
      + '</span></span></span>'
      // The scale stands under the screen rather than inside the swap: the
      // mark the reader put down stays where it was while the answer lands
      // beside it, and the two are read against each other.
      + '<span class="study-lead-guess intro-stage" data-stage="2"><span class="study-lead-guess-in">'
      +   `<span class="study-scale" data-el="scale" role="slider" tabindex="0" aria-label="Сколько лет, по-твоему" aria-valuemin="0" aria-valuemax="${GUESS_MAX}" aria-valuetext="Ответ еще не выбран">`
      +     '<span class="study-scale-bar" data-el="track">'
      +       '<span class="study-scale-fill" data-el="fill"></span>'
      +       '<span class="study-scale-mark" data-el="markGuess"></span>'
      +       '<span class="study-tip is-yours" data-el="tipGuess" aria-hidden="true" hidden></span>'
      +       '<span class="study-tip is-true" data-el="tipTrue" aria-hidden="true" hidden></span>'
      +     '</span>'
      +     RULER
      +   '</span>'
      +   '<span class="study-lead-verdict" data-el="verdict" aria-hidden="true">Нажми на шкалу, чтобы выбрать число</span>'
      +   '<span class="sr-only" role="status" data-el="said"></span>'
      +   '<span class="study-lead-send">'
      +     '<button type="button" class="btn study-lead-check" data-el="check" disabled>Ответить</button>'
      +     '<button type="button" class="btn study-lead-skip" data-el="skip">Показать ответ</button>'
      +   '</span>'
      + '</span></span>'
      + '<span class="study-lead-outro intro-stage" data-stage="4">В общем нужно…</span>'
  },
  title: 'Учиться, учиться и еще раз учиться',
  // Заголовок с подзаголовком приходят вместе с блоком — см. card ниже.
  subtitle: `Вышка обучает по ${nf(PROGRAMS_TOTAL)} образовательным программам`,
  // Открывается тем самым экраном — с вопросом, ответом и годом.
  intro: true,
  // А титульной карточки нет. Экран перед заголовком и так читается четырьмя
  // тактами, и последним из них «В общем нужно…» подводит прямо к нему:
  // отдельный кадр, на котором заголовок стоит крупно по центру, чтобы следом
  // уехать наверх и уменьшиться, был пятым тактом без картинки. Заголовок
  // приходит сразу на свое место и в своем кегле, вместе с блоком.
  card: false
};
