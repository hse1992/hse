import { nf, plural } from '../lib/format.js';
import { KINDS_TOTAL, PROFESSIONS_TOTAL } from '../data/profession-counts.js';

// The figure a line turns on, picked out by weight alone: HSE Sans Black on
// the plain text colour, against the grey the rest of the line is set in.
// Painted inline — the shell draws the line before the styles of the module
// arrive.
const mark = (text) =>
  `<span class="prof-mark" style="font-weight: 900; color: var(--text)">${text}</span>`;

// Строка под заголовком раздела. На телефоне она же встает заголовком над
// списком, когда карточка садится (см. leadCopy в init).
export const LEAD = `${mark(`${nf(KINDS_TOTAL)} ${plural(KINDS_TOTAL, 'специализация', 'специализации', 'специализаций')}`)}, где раскрываются таланты. Укрупненно из них можно выделить ${mark(`${PROFESSIONS_TOTAL} профессии`)}`;

// The styles of the card itself travel with the heading, not with the block:
// the shell draws the heading and the line under it several beats before the
// block is built, and the block is where a module's stylesheet lives. Left
// there, these parts stand unstyled while the card plays — both headings at
// once, and a line the shell cannot squeeze shut, because an inline span takes
// no height. The card then does not grow into place: it simply appears.
const CARD_STYLE = `<style>
  /* A line of air over the line under the logo while the card holds: without
     it the two read as one block. Once the card settles it is the subtitle of
     a heading again and needs none — so the air goes away with the card, by
     --intro-body. A block, not a span: the shell opens a part of the card by
     its height, and height is something only a block has. */
  .prof-lead {
    display: block;
    margin-top: calc(1em * (1 - var(--intro-body, 1)));
  }

  /* На карточке подпись центрируется под словом и знаком, а при посадке
     плавно возвращается к левому краю заголовка раздела. */
  @media (min-width: 861px) {
    .prof-lead-line {
      display: block;
      position: relative;
      width: fit-content;
      max-width: 100%;
      left: calc((1 - var(--intro-body, 1)) * 50%);
      transform: translateX(calc((var(--intro-body, 1) - 1) * 50%));
      text-align: center;
    }
  }

  /* The patch under two words of the heading. Colour comes inline with the
     markup; what is left here is the shape of it. */
  .prof-accent {
    padding: 0.06em 0.3em;
    border-radius: 0.2em;
    -webkit-box-decoration-break: clone;
    box-decoration-break: clone;
  }

  /* The two headings of the card hand over to each other: each holds as much
     height as the other has given up, so the card is one thing all the way
     down and the shell can centre it at both ends. Both heights are measured —
     see measureHeads() below. */
  .prof-open,
  .prof-settled {
    display: block;
    overflow: hidden;
  }

  .prof-open {
    /* Everything on this card is measured against the logo: it is the one
       thing on the screen, and the words beside it are its size. */
    --prof-logo: min(26vh, 16vw, 240px);
    height: calc(var(--prof-open-h, 0px) * (1 - var(--intro-body, 1)));
    opacity: calc(1 - var(--intro-body, 1));
  }

  /* Слово и знак стоят рядом и вместе центрируются на экране. Размер знака
     ограничен шириной окна, чтобы строка не переносилась на узком десктопе. */
  .prof-open-row {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: calc(var(--prof-logo) * 0.1);
  }

  .prof-settled {
    height: calc(var(--prof-settled-h, 1.2em) * var(--intro-body, 1));
    opacity: var(--intro-body, 1);
  }

  .prof-open-we {
    /* Буквы крупные, но оставляют знаку главное место в паре. */
    font-size: calc(var(--prof-logo) * 0.72);
    line-height: 1;
    letter-spacing: -0.03em;
    white-space: nowrap;
  }

  /* The logo is laid out at the size it settles at and blown up with the card,
     like everything else in the heading. */
  .prof-open-logo {
    display: block;
    position: relative;
    flex: 0 0 var(--prof-logo);
    width: var(--prof-logo);
    height: var(--prof-logo);
    aspect-ratio: 1;
  }

  .prof-open-logo svg,
  .prof-open-logo img {
    position: absolute;
    inset: 0;
    display: block;
    width: 100%;
    height: 100%;
  }

  /* На телефоне слово всегда над знаком. При переносе flex-строки высота
     измерялась до увеличения карточки, и знак обрезался. Здесь колонка
     остается колонкой в любом масштабе и сохраняет круглые пропорции. */
  @media (max-width: 860px) {
    .prof-open { --prof-logo: min(24vh, 44vw, 240px); }
    .prof-open-row { flex-direction: column; }
    .prof-open-we { font-size: calc(var(--prof-logo) * 0.48); }

    /* Место для следующей строки есть с первого кадра, хотя сама строка
       еще прозрачна. Поэтому «Мы» и знак не поднимаются, когда она приходит.
       Высоту строки меряет каркас; при посадке она складывается как обычно. */
    #professions.viz-intro .viz-header > p {
      height: calc(var(--sub-h, 0px) * var(--sub-gone, 1));
    }
  }
</style>`;

export const meta = {
  id: 'professions',
  // Short enough for the strip at the top of a phone — see meta.short in CLAUDE.md.
  short: 'Профессии',
  // The card and the section have different headings. While the card holds,
  // it is «Мы» and the logo, and the logo opens up on a beat of its
  // own to let «не только» into its ring. Once the card settles, the heading of
  // the section takes its place — the same one the block is read under.
  title: CARD_STYLE
    + '<span class="prof-open" aria-hidden="true">'
    +   '<span class="prof-open-row">'
    +     '<span class="prof-open-we">Мы</span>'
    +     '<span class="prof-open-logo" data-el="logo"></span>'
    +   '</span>'
    + '</span>'
    + '<span class="prof-settled">Мы — Высшая школа '
    +   '<span class="prof-accent" style="background: var(--hse-blue); color: var(--card)">не только</span>'
    + ' экономики</span>',
  // Что за стена под карточкой — приходит тем же тактом, которым логотип
  // раскрывает кольцо и впускает в него «не только»: одна мысль, одно
  // движение. Отдельного такта эта строка не просит — текст без картинки.
  subtitle: `<span class="prof-lead intro-stage" data-stage="1" style="display: block"><span class="prof-lead-line">${LEAD}</span></span>`,
  intro: true,
  // У карточки со знаком своя композиция: ее размер не должен менять общий
  // масштаб обычных заголовков, когда каркас подбирает его под экран.
  introScale: 1.54,
  // Two beats before the block: the logo as it is, and the logo opening up
  // with the line about the wall under it.
  introStages: 2
};
