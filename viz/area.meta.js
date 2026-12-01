import { nf, plural } from '../lib/format.js';
import { BUILDINGS } from '../data/buildings.js';

const PHONE = window.matchMedia('(max-width: 860px)').matches;

export const meta = {
  id: 'area',
  short: 'Здания',
  lead: {
    exit: 'top',
    together: true,
    value: 'Для расположения всех студентов и сотрудников у Вышки нет своего стадиона <span class="area-soon">(пока)</span>',
    text: `<span class="area-lead-line" style="display: block">Но есть <span class="area-mark">${nf(BUILDINGS)} ${plural(BUILDINGS, 'здание', 'здания', 'зданий')}</span>. А это уже целый город</span>`
  },
  title: 'В тесноте да не в обиде',
  subtitle: 'На сколько это много?',
  intro: true,
  steps: PHONE ? 7 : 5,
  opensOnStep: true,
  handoff: 'area'
};
