// Every HSE programme taken one after another — how long a single student
// would sit through all of them.

import { CITIES } from '../data/hse.js';
import { HISTORY } from '../data/history.js';
import { nf, plural } from '../lib/format.js';
import { onResize, placeTips, choices } from '../lib/ui.js';

import { LEVELS, SPECIALIST, countOf, PROGRAMS_TOTAL, YEARS_TOTAL, NOW, START, GUESS_MAX } from '../data/study.js';
import { meta, PHONE } from './study.meta.js';

export { meta };

// The scale under the picture: from the earliest year the section can reach
// (all the programmes at once) to today, with a tick every half century.
const FOUNDED = 1992;              // the year the university itself started
const TICK = 50;

// Half-century ticks on round years, every second one taller. The lead-in
// screen shows the same scale, so they are laid out once and drawn twice —
// as markup there, as elements in the block itself.
const TICKS = [];
for (let y = Math.ceil(START / TICK) * TICK; y < NOW; y += TICK) {
  TICKS.push({ major: y % 100 === 0, at: ((y - START) / YEARS_TOTAL) * 100 });
}

// What was happening in the world in the year the studies would have to start
// in. The events are pinned to their own years, and the year asked about moves
// with the calendar, so an exact answer is only there while the two agree —
// otherwise the closest event stands in, and the line says which year it comes
// from instead of «тогда». The gap is a year for every year since the events
// were written down, so what the card shows stays true to the day.
const YEARS_KNOWN = Object.keys(HISTORY).map(Number).sort((a, b) => a - b);

const eventOf = (year) => {
  const at = YEARS_KNOWN.reduce(
    (best, y) => (best === null || Math.abs(y - year) < Math.abs(best - year) ? y : best),
    null
  );
  return at === null ? null : { year: at, ...HISTORY[at] };
};

// How the card tells the event: «Тогда …» only when the event really is from
// that year, and how far off it is otherwise. A second date next to the big
// one would read as a contradiction — the distance between them does not.
const toldAs = (event, year) => {
  const gap = Math.abs(event.year - year);
  if (!gap) return `Тогда ${event.text}`;
  // «За 1 год» nobody says — a single year goes without the figure.
  const span = gap === 1 ? 'год' : `${nf(gap)} ${plural(gap, 'год', 'года', 'лет')}`;
  return event.year < year
    ? `За ${span} до этого ${event.text}`
    : `Через ${span} после этого ${event.text}`;
};

// The far end of the scale — all the programmes at once.
const FIRST = eventOf(START);

// The picture the second beat stands on: the year the studies would have to
// start in, and what was happening in the world then. The scale under it is
// the block's own business — here it would only be one thing too many.
const LEAD_CARD = `
  <span class="study-art"><svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">${FIRST.art}</svg></span>
  <span class="study-lead-col">
    <span class="study-since">Начинать пришлось бы</span>
    <span class="study-lead-year"><span class="study-lead-year-unit">в</span><b>${START}</b><span class="study-lead-year-unit">году</span></span>
    <span class="study-event">${toldAs(FIRST, START)}</span>
    <span class="study-yours" data-el="yours"></span>
  </span>
`;

export function init(root) {
  'use strict';

  // Историческая иллюстрация нужна только при входе в эту главу.
  const leadCard = root.closest('.viz-section')?.querySelector('[data-el="leadCard"]');
  if (leadCard) leadCard.innerHTML = LEAD_CARD;

  // Узкий экран решает и раскладку, и то, какие имена у городов в карточках:
  // разметка строится раньше, чем доходит до самой истории, поэтому
  // спрашивается он здесь, до всего остального.
  const stacked = window.matchMedia('(max-width: 860px)');

  // ---------- Markup ----------
  // The stage with the big number is specific to this visualisation, so its
  // styles live here and not in layout.css.
  root.innerHTML = `
    <style>
      /* The filter card shares the row with the meter. Keep it inside the
         city column and allow the full level names to wrap if needed. */
      @media (min-width: 861px) {
        #study .choice-group { width: 100%; max-width: 100%; }
        #study .choice-row { flex-wrap: nowrap; }
        #study .choice { min-width: 0; }
        #study .choice:last-child { flex: 0 0 auto; }
      }

      /* Leave space for the whole city list and its buttons on short screens. */
      @media (min-width: 861px) and (max-height: 760px) {
        #study .city-card { padding-top: 6px; padding-bottom: 6px; }
        #study .city-list { gap: 6px; }
        #study .study-stage { gap: 6px; padding: 4px; }
        #study .study-years { font-size: clamp(3rem, 13vh, 6rem); }
        #study .study-history { gap: 12px; margin-top: 10px; padding: 10px 16px; }
        #study .study-stage .study-art { width: 56px; height: 56px; }
        #study .study-timeline { margin-top: 10px; }
        #study .study-track { height: 30px; }
        #study .study-note { padding: 2px 8px; }
      }

      @media (min-width: 861px) and (max-height: 680px) {
        #study .col-left { gap: 8px; }
        #study .city-card { padding-top: 4px; padding-bottom: 4px; }
        #study .city-info { gap: 2px; }
        #study .city-stats { gap: 0; min-height: 0; }
        #study .city-list { gap: 4px; }
        #study .study-stage { gap: 4px; padding: 0; }
        #study .study-years { font-size: clamp(3rem, 10vh, 4.5rem); }
        #study .study-history { margin-top: 6px; padding: 8px 12px; }
        #study .study-stage .study-art { width: 48px; height: 48px; }
        #study .study-timeline { margin-top: 6px; }
        #study .study-track { height: 24px; }
      }

      .study-stage {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 10px;
        padding: 12px;
        text-align: center;
      }

      .study-years {
        display: flex;
        align-items: baseline;
        gap: 0.18em;
        line-height: 1;
        letter-spacing: -0.04em;
        font-weight: 700;
        font-size: clamp(3rem, 11vw, 8.5rem);
        font-variant-numeric: tabular-nums;
        color: var(--hse-blue);
      }

      .study-years-unit {
        font-size: 0.36em;
        font-weight: 600;
        letter-spacing: -0.01em;
        color: var(--text-secondary);
      }

      /* Three lines are always reserved: the text is two or three lines long
         depending on the number in it, and without the floor everything below
         would jump on every switch. */
      .study-caption {
        max-width: 30ch;
        font-size: 0.9375rem;
        line-height: 1.35;
        min-height: 4.05em;
        color: var(--text-secondary);
      }

      /* The date the studies would have to start at, with a picture of what
         was happening then. A card of its own, so it reads as a separate
         thought and not as a third line of the caption. */
      .study-history {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-top: 26px;
        padding: 18px 26px 18px 20px;
        border-radius: var(--r-canvas-card);
        background: var(--bg);
        max-width: 540px;
        text-align: left;
        opacity: 0;
        transition: opacity 260ms ease;
      }

      .study-history.in { opacity: 1; }

      .study-history-text {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }

      /* The same span of time as a line: 1114 on the left, today on the
         right, and a pointer that slides to the year in question. */
      .study-timeline {
        width: 100%;
        max-width: 540px;
        margin-top: 24px;
        padding: 0 24px;
      }

      .study-track {
        position: relative;
        height: 42px;
      }

      .study-line {
        position: absolute;
        left: 0;
        right: 0;
        bottom: 10px;
        height: 2px;
        border-radius: 1px;
        background: var(--empty);
      }

      .study-tick {
        position: absolute;
        bottom: 12px;
        width: 1px;
        height: 5px;
        background: var(--empty);
      }

      .study-tick.major {
        height: 9px;
        background: var(--legend-swatch);
      }

      /* Sits on the line and is moved along it frame by frame, together with
         the count — hence no transition of its own. */
      .study-mark {
        position: absolute;
        bottom: 6px;
        left: 0;
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 3px;
      }

      .study-mark-label {
        font-size: 0.75rem;
        font-weight: 700;
        line-height: 1;
        color: var(--hse-blue);
        font-variant-numeric: tabular-nums;
        transition: opacity 160ms ease;
      }

      .study-mark-pin {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--hse-blue);
        box-shadow: 0 0 0 3px var(--card);
      }

      /* The footnote at the very bottom of the card, in the same voice as the
         line about the event. */
      .study-note {
        flex: none;
        padding: 6px 12px 4px;
        text-align: center;
        font-size: 0.9375rem;
        color: var(--text-secondary);
      }

      .study-ends {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        margin-top: 2px;
        font-size: 0.75rem;
        color: var(--text-caption);
        font-variant-numeric: tabular-nums;
      }

      @media (max-width: 860px) {
        /* Блок целиком — одна картинка и управление под ней, и на телефоне он
           должен уместиться в экран: карточка с числом залипает наверху, а
           переключатели городов читаются под ней. На коротком экране
           («увеличенный» экран айфона — это 320 на 634) он не умещался:
           картинка занимала столько же, сколько на высоком, и кнопки «Снять
           все» уезжали под нижний край.

           Поэтому все, что в карточке меряется в пикселях, меряется еще и
           долей экрана. На высоком телефоне доля больше предела, и числа
           остаются прежними; на коротком блок садится ровно настолько, чтобы
           управление осталось на экране.

           Доли с тех пор подросли: кнопок на телефоне больше нет, и под
           городами оставалась полоса пустого экрана высотой с них. Она ушла
           году, замку и ленте лет — тому, ради чего блок и читают. На
           коротком экране их по-прежнему держат нижние границы. */
        .study-years { font-size: clamp(2.25rem, min(15vw, 7.6svh), 4.5rem); }
        .study-caption { font-size: 0.875rem; }
        .study-history {
          gap: clamp(8px, 2.4svh, 16px);
          margin-top: clamp(8px, 2.6svh, 20px);
          padding: clamp(8px, 2.4svh, 18px) 16px;
        }
        .study-art { width: clamp(40px, 8.8svh, 72px); height: clamp(40px, 8.8svh, 72px); }
        .study-timeline { margin-top: clamp(8px, 2.6svh, 20px); padding: 0 20px; }
        .study-track { height: clamp(24px, 6svh, 44px); }
        /* Строки «До создания Вышки еще 878 лет» на телефоне нет. Под лентой
           лет она была третьим подряд пересказом одного и того же: год уже
           назван крупно в карточке с замком, а лента под ним показывает, где
           этот год стоит между 1114 и сегодняшним. Места же строка занимала
           столько, что второй ряд городов уходил под нижний край экрана. */
        .study-note { display: none; }

        /* Своих полей у сцены на телефоне нет: карточка вокруг нее уже отбила
           их, и вторые двенадцать пикселей сверху и снизу — это полоса в
           городскую карточку высотой, отнятая у того же второго ряда городов. */
        .study-stage { gap: 6px; padding: 0; }

        /* The picture has no fixed height of its own, unlike the canvases in
           the other sections: a long event text must not be cut off. */
        #study .canvas-card { height: auto; min-height: 40dvh; padding: clamp(10px, 2.6svh, 20px); }
        #study .meter-card { padding: clamp(10px, 2svh, 16px); }
        #study .col-left { gap: clamp(6px, 1.6svh, 12px); }

        /* Картинка блока не залипает наверху. Общее правило держит правую
           колонку на месте, пока под ней листается левая, — но левая здесь не
           список, а само управление, и залипшая карточка накрывала бы его
           собой. На телефоне, где блок все-таки не уместился, он читается
           двумя кадрами: сначала счет и число, следующим ходом — число,
           год и переключатели под ним. Там, где блок умещается целиком,
           правило ничего не меняет: прилипать не к чему. */
        #study .col-right { position: static; }

        /* Числа под именем города — «80 программ, бакалавриат и специалитет»,
           «154 программы, магистратура» — на телефоне уходят: сверху уже
           сказано, сколько программ выбрано и сколько их всего, а в карточке
           важно, какой это город и включен ли он. Без них карточка садится на
           высоту переключателя, и города встают по двое в ряд, как везде. */
        #study .city-stats { display: none; }
      }

    </style>

    <div class="col-left">
      <div data-el="kindRow"></div>
      <div class="city-list" data-el="cityList"></div>
      <div class="actions">
        <button type="button" class="btn" data-el="clearAll">Снять все</button>
        <button type="button" class="btn" data-el="restoreAll">Вернуть все</button>
      </div>
    </div>

    <div class="col-right">
      <div class="meter-card">
        <div class="meter-header">
          <div class="meter-title">Образовательных программ</div>
          <div class="meter-value"><strong data-el="programs"></strong> из ${nf(PROGRAMS_TOTAL)}</div>
        </div>
        <div class="meter-bar" data-el="bar"></div>
      </div>

      <div class="canvas-card">
        <div class="study-stage">
          <div class="study-years">
            <span data-el="years">0</span>
            <span class="study-years-unit" data-el="yearsWord">лет</span>
          </div>
          <div class="study-caption" data-el="caption"></div>
          <div class="study-history" data-el="history" aria-hidden="true">
            <span class="study-art" data-el="art" aria-hidden="true"></span>
            <span class="study-history-text">
              <span class="study-since" data-el="since"></span>
              <span class="study-event" data-el="event"></span>
            </span>
          </div>

          <div class="study-timeline">
            <div class="study-track" data-el="track">
              <div class="study-line"></div>
              <div class="study-mark" data-el="mark">
                <span class="study-mark-label" data-el="markYear"></span>
                <span class="study-mark-pin"></span>
              </div>
            </div>
            <div class="study-ends">
              <span>${START}</span>
              <span>${NOW}</span>
            </div>
          </div>
        </div>

        <div class="study-note" data-el="note"></div>
      </div>
    </div>
  `;

  const $ = (name) => root.querySelector(`[data-el="${name}"]`);

  // ---------- State ----------
  const state = {
    active: { msk: true, spb: true, nn: true, perm: true },
    levels: { bachelor: true, master: true }
  };

  const selected = (city, level) =>
    state.active[city.key] && state.levels[level.key] ? countOf(city, level) : 0;

  const totals = () => {
    let programs = 0, years = 0;
    CITIES.forEach((c) => LEVELS.forEach((l) => {
      const n = selected(c, l);
      programs += n;
      years += n * l.years;
    }));
    return { programs, years };
  };

  // ---------- Counting animation ----------
  // Both numbers run to their new value together, on the same curve as the
  // rest of the page.
  const shown = { programs: 0, years: 0 };
  let tween = null;
  let frame = null;

  function animateTo(target, instant) {
    if (instant) {
      Object.assign(shown, target);
      tween = null;
      paint();
      paintHistory();
      return;
    }
    // The year runs together with the count, so the picture waits for both.
    historyEl.classList.remove('in');
    tween = { from: { ...shown }, to: target, t0: performance.now() };
    if (frame === null) frame = requestAnimationFrame(tick);
  }

  function tick(now) {
    frame = null;
    if (!tween) return;
    const raw = Math.min(1, Math.max(0, (now - tween.t0) / 620));
    const p = 1 - Math.pow(1 - raw, 3);
    Object.keys(shown).forEach((key) => {
      shown[key] = tween.from[key] + (tween.to[key] - tween.from[key]) * p;
    });
    if (raw >= 1) tween = null; else frame = requestAnimationFrame(tick);
    paint();
    if (tween === null) paintHistory();
  }

  const yearsEl = $('years');
  const yearsWordEl = $('yearsWord');
  const programsEl = $('programs');
  const captionEl = $('caption');
  const historyEl = $('history');
  const artEl = $('art');
  const sinceEl = $('since');
  const eventEl = $('event');
  const markEl = $('mark');
  const markYearEl = $('markYear');
  const noteEl = $('note');

  function paint() {
    const years = Math.round(shown.years);
    const programs = Math.round(shown.programs);

    yearsEl.textContent = nf(years);
    yearsWordEl.textContent = plural(years, 'год', 'года', 'лет');
    programsEl.textContent = nf(programs);

    captionEl.textContent = programs
      ? `непрерывной учебы, чтобы пройти ${nf(programs)} ${plural(programs, 'выбранную программу', 'выбранные программы', 'выбранных программ')} одну за другой`
      : 'Выбери города и уровни обучения';

    // The pointer follows the count itself, not the rounded number, so it
    // slides smoothly while the years run.
    const pos = (1 - shown.years / YEARS_TOTAL) * 100;
    markEl.style.left = `${pos}%`;
    markYearEl.textContent = NOW - years;
    // At the very ends the label would just repeat the caption under the line.
    markYearEl.style.opacity = pos < 4 || pos > 96 ? '0' : '1';

    // How far that year is from the university itself.
    const from = NOW - years;
    const gap = Math.abs(from - FOUNDED);
    const word = plural(gap, 'год', 'года', 'лет');
    noteEl.textContent = from === FOUNDED ? 'Вышка как раз появилась'
      : from < FOUNDED ? `До создания Вышки еще ${gap} ${word}`
      : `Вышке уже ${gap} ${word}`;
  }

  // The same span of time, counted backwards — a number of years is easier to
  // feel as a date, and even easier with something that happened in it.
  // Updated once the count has settled, not on every frame of it.
  function paintHistory() {
    const years = Math.round(shown.years);
    const from = NOW - years;
    const event = eventOf(from);
    // With nothing selected there is no year to show, but the block keeps its
    // place: otherwise the scale under it would jump up.
    if (years < 5 || !event) {
      historyEl.classList.remove('in');
      historyEl.setAttribute('aria-hidden', 'true');
      return;
    }
    historyEl.setAttribute('aria-hidden', 'false');
    artEl.innerHTML = `<svg viewBox="0 0 64 64" focusable="false">${event.art}</svg>`;
    sinceEl.innerHTML = `Начинать пришлось бы в <b>${from}</b> году`;
    eventEl.textContent = toldAs(event, from);
    historyEl.classList.add('in');
  }

  // ---------- DOM rendering ----------
  let kindRow = $('kindRow');
  const cityList = $('cityList');
  const bar = $('bar');

  // Уровни — плашки с чекбоксом, общие для всей страницы (choices() в
  // lib/ui.js). Одно изменение — один пересчет.
  //
  // На телефоне первая плашка — просто «Бакалавриат»: обе плашки стоят там в
  // одну строку, и «Бакалавриат и специалитет» ломался на две. Считается под
  // ней по-прежнему все — специалитет тоже; на широком экране подпись полная.
  const levelDefs = LEVELS.map((l) => (stacked.matches && l.key === 'bachelor'
    ? { ...l, label: 'Бакалавриат' }
    : l));
  const levels = choices('Уровни образования', levelDefs, (key, on) => {
    state.levels[key] = on;
    render();
  });
  kindRow.replaceWith(levels.el);
  kindRow = levels.el;

  const cityEls = {};
  CITIES.forEach((c) => {
    const card = document.createElement('div');
    card.className = 'city-card';
    card.innerHTML = `
      <div class="city-info">
        <div class="city-name">${stacked.matches ? c.short : c.name}</div>
        <div class="city-stats">
          ${LEVELS.map((l) => `
            <span class="city-stat" data-level="${l.key}">
              <span class="city-dot" style="background:${l.shade(c)}"></span>
              <span class="city-stat-text"></span>
            </span>
          `).join('')}
        </div>
      </div>
      <button type="button" class="toggle" role="switch"><span class="toggle-knob"></span></button>
    `;
    const toggleBtn = card.querySelector('.toggle');
    toggleBtn.addEventListener('click', () => {
      state.active[c.key] = !state.active[c.key];
      render();
    });
    cityList.appendChild(card);
    cityEls[c.key] = {
      toggle: toggleBtn,
      rows: LEVELS.map((l) => card.querySelector(`.city-stat[data-level="${l.key}"]`))
    };
  });

  const track = $('track');
  TICKS.forEach((t) => {
    const tick = document.createElement('div');
    tick.className = 'study-tick' + (t.major ? ' major' : '');
    tick.style.left = `${t.at}%`;
    track.insertBefore(tick, markEl);
  });

  $('clearAll').addEventListener('click', () => {
    CITIES.forEach((c) => { state.active[c.key] = false; });
    LEVELS.forEach((l) => { state.levels[l.key] = false; });
    render();
  });
  $('restoreAll').addEventListener('click', () => {
    CITIES.forEach((c) => { state.active[c.key] = true; });
    LEVELS.forEach((l) => { state.levels[l.key] = true; });
    render();
  });

  // The bar is one segment per city per level, in the order of the cards.
  const barSegs = [];
  CITIES.forEach((c) => LEVELS.forEach((l) => {
    const seg = document.createElement('div');
    seg.className = 'meter-bar-seg';
    seg.style.background = l.shade(c);
    bar.appendChild(seg);
    barSegs.push({ city: c, level: l, el: seg });
  }));

  function render(instant) {
    // Плашка показывает то, что на самом деле в фильтре: после возврата в
    // раздел (recall) и после «Снять все» / «Вернуть все» тоже.
    LEVELS.forEach((l) => levels.set(l.key, !!state.levels[l.key]));

    CITIES.forEach((c) => {
      const els = cityEls[c.key];
      const on = !!state.active[c.key];
      els.toggle.classList.toggle('on', on);
      els.toggle.style.background = on ? c.color : '';
      LEVELS.forEach((l, i) => {
        const row = els.rows[i];
        row.style.display = state.levels[l.key] ? '' : 'none';
        const n = countOf(c, l);
        const level = l.key === 'bachelor' && SPECIALIST.includes(c.key)
          ? l.label.toLowerCase()
          : l.short;
        row.querySelector('.city-stat-text').textContent =
          `${n} ${plural(n, 'программа', 'программы', 'программ')}, ${level}`;
      });
    });

    barSegs.forEach(({ city, level, el }) => {
      const n = selected(city, level);
      el.style.width = `${(n / PROGRAMS_TOTAL) * 100}%`;
    });

    animateTo(totals(), instant);
  }

  // ---------- Column alignment ----------
  const colLeft = root.querySelector('.col-left');
  const colRight = root.querySelector('.col-right');
  const actions = root.querySelector('.actions');

  function alignColumns() {
    if (stacked.matches) {
      kindRow.style.marginTop = '';
      colRight.style.paddingTop = '';
      return;
    }
    // Lower the filters to the meter's former position while leaving room for
    // every city and the buttons; both cards begin at the same height.
    const gap = parseFloat(getComputedStyle(colLeft).rowGap) || 0;
    const room = colLeft.clientHeight - kindRow.offsetHeight - cityList.scrollHeight
      - actions.offsetHeight - gap * 2;
    const offset = `${Math.max(0, Math.min(kindRow.offsetHeight + gap, room))}px`;
    if (kindRow.style.marginTop !== offset) kindRow.style.marginTop = offset;
    if (colRight.style.paddingTop !== offset) colRight.style.paddingTop = offset;
  }

  onResize(kindRow, alignColumns);
  onResize(cityList, alignColumns);
  onResize(root, alignColumns);
  stacked.addEventListener('change', alignColumns);

  render(true);
  alignColumns();

  // ---------- The guess on the lead-in screen ----------
  // Before the screen says how many years it would take, it asks. The mark,
  // the scale and the button are drawn by the shell as part of the lead-in,
  // outside this block — so they are found through the section.
  const section = root.closest('.viz-section');
  const atLead = (name) => section && section.querySelector(`[data-el="${name}"]`);
  const scaleEl = atLead('scale');
  const barEl = scaleEl && scaleEl.querySelector('.study-scale-bar');
  const markGuessEl = atLead('markGuess');
  const fillEl = atLead('fill');
  const guessValueEl = atLead('guessValue');
  const guessUnitEl = atLead('guessUnit');
  const verdictEl = atLead('verdict');
  const checkEl = atLead('check');
  const skipEl = atLead('skip');
  const askTailEl = atLead('askTail');
  const guessBoxEl = section && section.querySelector('.study-lead-guess');
  const guessInEl = section && section.querySelector('.study-lead-guess-in');
  const trackEl = atLead('track');
  const tipGuessEl = atLead('tipGuess');
  const tipTrueEl = atLead('tipTrue');
  const saidEl = atLead('said');
  const yoursEl = atLead('yours');

  // A screen with no scale on it is a screen the shell has not drawn — there
  // is nothing to ask and nothing to wait for.
  if (!scaleEl) {
    return {
      remember: () => ({ active: { ...state.active }, levels: { ...state.levels } }),
      recall: (data) => {
        if (!data) return;
        if (data.active) CITIES.forEach((c) => { state.active[c.key] = !!data.active[c.key]; });
        if (data.levels) LEVELS.forEach((l) => { state.levels[l.key] = !!data.levels[l.key]; });
        render(true);
      }
    };
  }

  // ---------- Ответ и год на одном экране ----------
  // Ответ остается, когда приходит карточка года, и они стоят друг под
  // другом — а в раскладке лежат в одной ячейке коробки подмены,
  // наложенные. Чтобы развести их, стилям нужны две высоты, и спросить их
  // можно только здесь: коробка, чей такт не пришел, закрыта каркасом, и
  // своей высоты у нее нет — есть высота содержимого.
  const ansBeat = section.querySelector('.study-lead-beat-answer');
  const thenBeat = section.querySelector('.study-lead-beat-then');
  const dotsEl = section.querySelector('.study-lead-gone');
  let мерки = '';
  let dotsH = 0;        // квадраты раскрываются такт за такт — берем высшее
  let ширина = 0;
  function measureSwap() {
    if (!ansBeat || !thenBeat) return;
    if (window.innerWidth !== ширина) {   // другая ширина — другие переносы
      ширина = window.innerWidth;
      dotsH = 0;
    }
    if (dotsEl) dotsH = Math.max(dotsH, dotsEl.offsetHeight);
    const теперь = [ansBeat.scrollHeight, thenBeat.scrollHeight, dotsH].join(':');
    if (теперь === мерки) return;       // высоты от такта не зависят
    мерки = теперь;
    section.style.setProperty('--ans-h', `${ansBeat.scrollHeight}px`);
    section.style.setProperty('--then-h', `${thenBeat.scrollHeight}px`);
    section.style.setProperty('--dots-h', `${dotsH}px`);
  }
  measureSwap();
  // Строки переносятся по-другому — меняются и высоты. Следим за квадратами:
  // они меряются живьем, пока раскрываются, и меняются от ширины окна и от
  // приехавшего шрифта вместе со всем экраном.
  if (dotsEl) onResize(dotsEl, measureSwap);

  const years = (n) => plural(n, 'год', 'года', 'лет');
  const along = (v) => `${(v / GUESS_MAX) * 100}%`;

  let guess = null;        // the reader's mark, or null while there is none
  let told = false;        // the answer is out
  let skipped = false;     // читатель попросил ответ, не угадывая

  // Beat by beat the page is read only on a wide screen. Elsewhere it simply
  // scrolls, there is no next beat to ask for, and the answer comes on its own.
  // Страницу ведет каркас, а не прокрутка: на широком экране это машина
  // тактов (класс is-stepped), на телефоне — всегда, прокрутка там у читателя
  // отобрана. Там, где страница ждет метки, кнопка ждет вместе с ней; раньше
  // телефон в это условие не попадал, и отправить догадку было нечем.
  const stepped = () => document.documentElement.classList.contains('is-stepped')
    || stacked.matches;

  // What the mark turned out to be worth. A large miss is easier to feel as a
  // multiple than as a difference, so it is said that way — and nearly
  // everyone guesses low.
  function verdict(v) {
    const diff = YEARS_TOTAL - v;
    if (diff === 0) return 'Точно!';
    if (Math.abs(diff) <= Math.round(YEARS_TOTAL * 0.1)) return 'Почти в точку';
    if (!v) return `Ни года? А их ${nf(YEARS_TOTAL)}`;
    if (diff > 0) {
      const ratio = YEARS_TOTAL / v;
      if (ratio >= 1.75) {
        const k = Math.round(ratio);
        const almost = ratio < k - 0.1 ? 'Почти в' : 'В';
        return `${almost} ${nf(k)} ${plural(k, 'раз', 'раза', 'раз')} больше, чем казалось`;
      }
      return `На ${nf(diff)} ${years(diff)} больше, чем казалось`;
    }
    return `На ${nf(-diff)} ${years(-diff)} меньше, чем казалось`;
  }

  function paintGuess() {
    guessValueEl.textContent = guess === null ? '?' : nf(guess);
    guessUnitEl.textContent = years(guess === null ? 0 : guess);
    // With a mark in place the line already says a number, and asking «how
    // many, do you think» after it would be asking about what it just said.
    if (askTailEl) askTailEl.textContent = guess === null ? 'Как думаешь, сколько?' : 'Проверим?';
    if (told) {
      verdictEl.innerHTML = guess === null
        ? ''
        : `<b>${verdict(guess)}</b> — твоя догадка ${nf(guess)}`;
    } else if (!scaleEl.classList.contains('is-nudged')) {
      verdictEl.textContent = guess === null
        ? hint()
        : `Твоя догадка — ${nf(guess)} ${years(guess)}`;
    }
    paintTips();
    // Догадка на исторической карточке — та же связка, что у ответа: сколько
    // лет и в каком году пришлось бы начинать. Только после ответа и только
    // у того, кто угадывал: на пути «Показать ответ» строки нет.
    if (yoursEl) {
      yoursEl.textContent = !told || guess === null ? ''
        : guess === YEARS_TOTAL ? 'Точно как в твоей догадке'
          : `По твоей догадке, ${nf(guess)} ${years(guess)}, начинать пришлось бы в ${NOW - guess} году`;
    }
    // Where the page waits for a mark, the button waits with it; where it
    // scrolls on regardless, there is no beat to ask for and no button.
    checkEl.disabled = guess === null;
    checkEl.hidden = told || !stepped();
    // «Ответить» ждет метку, «Показать ответ» — нет: выход из вопроса виден с
    // самого начала, а не только тогда, когда читатель уже что-то поставил.
    // Поставил — и второй кнопки больше нет: обе делали бы одно и то же.
    if (skipEl) skipEl.hidden = checkEl.hidden || guess !== null;
    // Строка под шкалой то спрашивает, то отвечает, а кнопка уходит совсем —
    // и коробка от этого то выше, то ниже. На телефоне она прибита к числу
    // (reserve), так что мерить нужно заново: по старому числу коробка
    // обрезала бы ответ, переехавший на вторую строку. Ниже число не станет —
    // reserve держит самое высокое из виденного.
    if (PHONE) reserve(guessBoxEl);
  }

  // ---------- Числа на шкале ----------
  // Четыре состояния вопроса — как у вопроса про страны. Ничего не выбрано:
  // крупно «?», над полосой пусто. Читатель ставит метку: над ней его число.
  // Ответ подтвержден: рядом правильный, над концом залитой части, а совпали —
  // одна подпись, «Точно!». Ответ открыт без догадки: подпись одна, ответ.
  function paintTips() {
    if (!trackEl) return;
    const exact = told && guess === YEARS_TOTAL;
    tipGuessEl.hidden = guess === null || exact;
    tipTrueEl.hidden = !told;
    if (guess !== null) tipGuessEl.textContent = nf(guess);
    if (told) tipTrueEl.textContent = exact ? 'Точно!' : nf(YEARS_TOTAL);
    // offsetWidth, а не прямоугольник: экран сжат масштабом.
    placeTips(trackEl.offsetWidth, [
      { el: tipGuessEl, at: (guess || 0) / GUESS_MAX },
      { el: tipTrueEl, at: YEARS_TOTAL / GUESS_MAX }
    ]);
  }

  if (trackEl) onResize(trackEl, paintTips);

  // Подсказка, пока ничего не выбрано: пришедшему табом — про стрелки.
  const HINT_TOUCH = 'Нажми на шкалу, чтобы выбрать число';
  const HINT_KEYS = 'Выбери число стрелками';
  let byKeys = false;
  const hint = () => (byKeys ? HINT_KEYS : HINT_TOUCH);
  scaleEl.addEventListener('focus', () => {
    byKeys = scaleEl.matches(':focus-visible');
    if (!told && guess === null && !scaleEl.classList.contains('is-nudged')) paintGuess();
  });
  scaleEl.addEventListener('blur', () => {
    byKeys = false;
    if (!told && guess === null && !scaleEl.classList.contains('is-nudged')) paintGuess();
  });

  // Итог словами, один раз. Путь тот же, что у стран: исчезла нажатая
  // кнопка — фокус переезжает на итог (коробку со шкалой, которая на это
  // время называется им) и экран стоит на месте; ответ пришел тактом —
  // итог говорит строка состояния. Прыжок по полоске в прочитанную главу
  // итог не повторяет: о нем не просили.
  let pressed = null;
  let asked = false;          // читатель сам попросил ответ: кнопкой или ходом
  function resultText() {
    const truth = `Правильный ответ — ${nf(YEARS_TOTAL)} ${years(YEARS_TOTAL)}.`;
    if (guess === null) return truth;
    if (guess === YEARS_TOTAL) return `Точно! ${truth}`;
    return `${truth} Твоя догадка — ${nf(guess)} ${years(guess)}. ${verdict(guess)}.`;
  }
  function tell() {
    saidEl.textContent = '';
    // Шаг назад к вопросу: фокус с итога возвращается на шкалу.
    const back = !told && document.activeElement === guessInEl;
    guessInEl.removeAttribute('role');
    guessInEl.removeAttribute('aria-label');
    guessInEl.removeAttribute('tabindex');
    scaleEl.setAttribute('aria-disabled', told ? 'true' : 'false');
    scaleEl.tabIndex = told ? -1 : 0;
    if (back) scaleEl.focus({ preventScroll: true });
    if (!told) return;
    const text = resultText();
    guessInEl.setAttribute('role', 'group');
    guessInEl.setAttribute('aria-label', text);
    guessInEl.tabIndex = -1;
    const spoke = asked;
    asked = false;
    const lost = pressed && (document.activeElement === pressed
      || document.activeElement === document.body || !document.activeElement);
    pressed = null;
    if (lost) guessInEl.focus({ preventScroll: true });
    else if (spoke) saidEl.textContent = text;
  }

  function setGuess(v) {
    v = Math.round(Math.min(GUESS_MAX, Math.max(0, v)));
    if (v === guess || told) return;
    guess = v;
    markGuessEl.style.left = along(v);
    markGuessEl.classList.add('is-set');
    scaleEl.setAttribute('aria-valuenow', v);
    scaleEl.setAttribute('aria-valuetext', `${nf(v)} ${years(v)}`);
    scaleEl.classList.remove('is-nudged');
    paintGuess();
  }

  // Down to a single year: the answer is 912, and a mark that can only be put
  // down in tens could never land on it. The bar is wide enough for that — a
  // pixel of it is less than a year and a half.
  const STEP = 1;
  const valueAt = (x) => {
    const box = barEl.getBoundingClientRect();
    const part = Math.min(1, Math.max(0, (x - box.left) / box.width));
    return Math.round(part * GUESS_MAX);
  };

  // Taken by a click and by dragging, never by the wheel: on a wide screen the
  // wheel belongs to the story.
  scaleEl.addEventListener('pointerdown', (e) => {
    if (told) return;
    e.preventDefault();
    scaleEl.setPointerCapture(e.pointerId);
    scaleEl.classList.add('is-picking');
    setGuess(valueAt(e.clientX));
  });
  scaleEl.addEventListener('pointermove', (e) => {
    if (!told && scaleEl.hasPointerCapture(e.pointerId)) setGuess(valueAt(e.clientX));
  });
  const dropped = () => scaleEl.classList.remove('is-picking');
  scaleEl.addEventListener('pointerup', dropped);
  scaleEl.addEventListener('pointercancel', dropped);
  // Клавиши — как у обычного ползунка и как у вопроса про страны: стрелки
  // на год, с Shift и PageUp/PageDown на десять (тысяча лет одними
  // стрелками — долгий путь), Home и End — к краям шкалы.
  scaleEl.addEventListener('keydown', (e) => {
    if (told) return;
    const from = guess === null ? 0 : guess;
    const big = 10;
    const to = {
      ArrowRight: from + (e.shiftKey ? big : STEP),
      ArrowUp: from + (e.shiftKey ? big : STEP),
      ArrowLeft: from - (e.shiftKey ? big : STEP),
      ArrowDown: from - (e.shiftKey ? big : STEP),
      PageUp: from + big,
      PageDown: from - big,
      Home: 0,
      End: GUESS_MAX
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setGuess(to);
  });

  // The button sends the mark: the page is asked for its next beat, and that
  // beat is the one that brings the answer.
  checkEl.addEventListener('click', () => {
    pressed = checkEl;
    asked = true;
    root.dispatchEvent(new CustomEvent('story:next', { bubbles: true }));
  });

  // Тот же ответ, только без догадки. Такт его больше не придерживает:
  // читатель попросил ответ прямо, и ждать от него метку после этого незачем.
  if (skipEl) skipEl.addEventListener('click', () => {
    skipped = true;
    pressed = skipEl;
    asked = true;
    root.dispatchEvent(new CustomEvent('story:next', { bubbles: true }));
  });

  // Asked to go on without a mark: the page stays where it is, and the bar
  // says where the reader is expected.
  function nudge() {
    scaleEl.classList.remove('is-nudged');
    void scaleEl.offsetWidth;            // the same animation again, from its start
    scaleEl.classList.add('is-nudged');
    verdictEl.textContent = 'Сначала выбери число на шкале';
    scaleEl.focus({ preventScroll: true });
  }

  // The shell owns the beats of the screen and says how far each has come
  // through --lead-stage-N. The line under the bar follows the beat that
  // brings the answer — and goes back to naming the mark if the reader steps
  // back to the question.
  // The scale keeps its room from the first beat of the screen, empty until
  // its turn. The screen holds the middle of the window, so anything arriving
  // under it pushes everything above it up — and the line the reader has just
  // read would move under their eyes. min-height beats the height the shell
  // squeezes the part with, so the part still fades in, it just no longer
  // grows. Measured, because how tall it comes out depends on the window.
  // На телефоне коробка шкалы не только держит свое место, но и отдает его
  // ответу на последнем такте экрана — см. --swap-took выше. Держит и отдает
  // она одним и тем же числом: инлайновый calc идет за тактом сам. Высота
  // здесь и верхняя, и нижняя — иначе коробка осталась бы стоять во весь свой
  // рост, место бы взялось, а шкала никуда не ушла. На широком экране
  // --swap-took не объявлен вовсе, и остается ровно прежнее: место под шкалу.
  const ROOM = (h) => `max(0px, calc(${h}px - var(--swap-took, 0px)))`;
  const outroEl = section.querySelector('.study-lead-outro');
  // Самое высокое из виденного: строка под шкалой то спрашивает, то отвечает,
  // и кнопка уходит совсем. Держать место по сегодняшнему росту значило бы
  // двигать экран под читателем — а он стоит по центру окна, и уехало бы все,
  // что над шкалой.
  let guessRoom = 0;
  const reserve = (el) => {
    if (!el) return;
    // Только на телефоне: на широком экране кегль экрана едет от --intro-k,
    // пока экран уходит, и своей высоты у коробки нет вовсе — число,
    // отмеренное в одном кегле, в другом срезало бы шкалу.
    if (PHONE && el === guessBoxEl) {
      // Край ставится до мерки, а не после: коробка без него отдает наружу
      // нижний отступ кнопки, и содержимое оказывается ниже померенного —
      // ровно на него потом и срезало. По той же причине меряется своя
      // высота, а не scrollHeight: отступ последнего ребенка в нее входит, а
      // в прокручиваемую высоту — нет. Высоту, которой каркас сжимает часть,
      // на время мерки снимаем: иначе померили бы ее.
      el.style.overflow = 'hidden';
      const сжато = el.style.height;
      el.style.height = '';
      el.style.minHeight = '';
      el.style.maxHeight = '';
      // offsetHeight, а не прямоугольник: экран сжат масштабом, и в
      // прямоугольнике высота уже умножена на --lead-squeeze.
      guessRoom = Math.max(guessRoom, el.offsetHeight);
      const room = ROOM(guessRoom);
      el.style.height = сжато;
      el.style.minHeight = room;
      el.style.maxHeight = room;
      return;
    }
    el.style.minHeight = '';
    el.style.minHeight = `${el.scrollHeight}px`;
  };
  const reserveParts = () => { guessRoom = 0; reserve(guessBoxEl); reserve(outroEl); };
  reserveParts();
  window.addEventListener('resize', reserveParts);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(reserveParts);

  fillEl.style.width = `calc(${along(YEARS_TOTAL)} * var(--lead-stage-3, 0))`;
  const followAnswer = () => {
    const at = parseFloat(section.style.getPropertyValue('--lead-stage-3')) || 0;
    if ((at > 0.5) === told) return;
    told = at > 0.5;
    // Фокус на шкале или на кнопке, которая сейчас исчезнет, — тоже повод
    // перевести его на итог: Enter на шкале отправляет ответ, как и кнопка.
    if (told && [scaleEl, checkEl, skipEl].includes(document.activeElement)) {
      pressed = pressed || document.activeElement;
      asked = true;
    }
    paintGuess();
    tell();
  };
  new MutationObserver(followAnswer)
    .observe(section, { attributes: true, attributeFilter: ['style'] });

  paintGuess();

  // Only the beat that opens the answer waits, and only until there is a mark.
  return {
    // Через границу узкого и широкого экрана страница перечитывается заново
    // (keep() в lib/stepper.js) — метка на шкале, «Показать ответ» без нее,
    // выбранные города и уровни переезжают вместе с читателем. Пустой выбор
    // тоже выбор. Такт экрана — вопрос, ответ, год — каркас помнит сам.
    remember: () => ({
      guess, skipped, active: { ...state.active }, levels: { ...state.levels }
    }),
    recall: (data) => {
      if (!data) return;
      if (data.active) CITIES.forEach((c) => { state.active[c.key] = !!data.active[c.key]; });
      if (data.levels) LEVELS.forEach((l) => { state.levels[l.key] = !!data.levels[l.key]; });
      render(true);
      skipped = !!data.skipped;
      if (Number.isInteger(data.guess)) setGuess(data.guess);
    },
    holdIntro: (stage, { quiet = false } = {}) => {
      // Ход читателя к ответу (колесом, клавишей, пальцем) — тоже просьба
      // об итоге: его скажет строка состояния, когда ответ придет.
      if (stage === 3 && !quiet && (guess !== null || skipped)) asked = true;
      if (stage !== 3 || guess !== null || skipped) return false;
      if (!quiet) nudge();
      return true;
    }
  };
}
