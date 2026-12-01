import { SPECIALIZATION_COUNTS } from './profession-counts.js';
import { SPECIALIZATION_NAMES } from './profession-specializations.js';

const kindsByIcon = {};
let start = 0;
for (const [icon, count] of Object.entries(SPECIALIZATION_COUNTS)) {
  kindsByIcon[icon] = SPECIALIZATION_NAMES.slice(start, start + count).join(', ');
  start += count;
}
if (start !== SPECIALIZATION_NAMES.length) throw new Error('Specialization count mismatch');

// Кем становятся выпускники Вышки: 44 укрупненные профессии и что входит в
// каждую из них. Профессии и специализации — из assets/proff.xlsx.
// `icon` — имя файла в assets/professions без расширения; список файлов и
// того, кому какой принадлежит, лежит в README той же папки.
//
// `area` — укрупненное направление подготовки из assets/programs.xlsx (там
// все 329 программ Вышки с их направлениями). Профессия стоит в том
// направлении, к которому относятся программы, готовящие к ней, а если их
// несколько — в том, где их больше.
//
// У четырех профессий специализаций в таблице нет, и карточке нечего было
// показать. Им добавлено поле `programs` — программы Вышки по тому же
// направлению, из того же assets/programs.xlsx. Остальным этого не нужно:
// у них есть `kinds`.
//
// Порядок — порядок стены: профессии идут направлениями, от цифровых и
// естественных наук через экономику, право и общество к гуманитарным наукам
// и искусству, и модуль собирает из них группы, не сортируя.
export const PROFESSIONS = [
  {
    area: 'Информатика и вычислительная техника',
    name: 'Программист',
    icon: 'programmer',
  },
  {
    area: 'Информатика и вычислительная техника',
    name: 'Специалист по ИТ-инфраструктуре',
    icon: 'it-infrastructure',
  },

  {
    area: 'Информационная безопасность',
    name: 'Специалист по информационной безопасности',
    icon: 'infosec',
  },

  {
    area: 'Математика и механика',
    name: 'Математик',
    icon: 'mathematician',
  },
  {
    area: 'Математика и механика',
    name: 'Специалист по данным / Data Scientist',
    icon: 'data-scientist',
  },

  {
    area: 'Физика и астрономия',
    name: 'Физик',
    icon: 'physicist',
    programs: 'Физика'
  },

  {
    area: 'Химия',
    name: 'Химик',
    icon: 'chemist',
  },

  {
    area: 'Биологические науки',
    name: 'Биолог',
    icon: 'biologist',
  },

  {
    area: 'Науки о Земле',
    name: 'Географ',
    icon: 'geographer',
  },

  {
    area: 'Электроника, радиотехника и системы связи',
    name: 'Инженер электронных и телекоммуникационных систем',
    icon: 'engineer-electronics',
  },

  {
    area: 'Экономика и управление',
    name: 'Экономист',
    icon: 'economist',
  },
  {
    area: 'Экономика и управление',
    name: 'Финансист',
    icon: 'financier',
  },
  {
    area: 'Экономика и управление',
    name: 'Менеджер',
    icon: 'manager',
  },
  {
    area: 'Экономика и управление',
    name: 'Маркетолог',
    icon: 'marketer',
  },
  {
    area: 'Экономика и управление',
    name: 'Продакт-менеджер',
    icon: 'product-manager',
  },
  {
    area: 'Экономика и управление',
    name: 'Системный аналитик',
    icon: 'system-analyst',
  },
  {
    area: 'Экономика и управление',
    name: 'Бизнес-консультант',
    icon: 'business-consultant',
  },
  {
    area: 'Экономика и управление',
    name: 'HR-менеджер',
    icon: 'hr-manager',
  },
  {
    area: 'Экономика и управление',
    name: 'Государственный служащий',
    icon: 'civil-servant',
  },
  {
    area: 'Экономика и управление',
    name: 'Менеджер образования',
    icon: 'education-manager',
  },

  {
    area: 'Юриспруденция',
    name: 'Юрист',
    icon: 'lawyer',
  },
  {
    area: 'Юриспруденция',
    name: 'Специалист по комплаенсу и устойчивому развитию',
    icon: 'compliance',
  },

  {
    area: 'Социология и социальная работа',
    name: 'Социолог',
    icon: 'sociologist',
  },

  {
    area: 'Политические науки и регионоведение',
    name: 'Политолог',
    icon: 'political-scientist',
  },
  {
    area: 'Политические науки и регионоведение',
    name: 'Специалист по международным отношениям',
    icon: 'international-relations',
  },

  {
    area: 'Психологические науки',
    name: 'Психолог',
    icon: 'psychologist',
  },

  {
    area: 'Образование и педагогические науки',
    name: 'Педагог',
    icon: 'teacher',
  },

  {
    area: 'История и археология',
    name: 'Историк',
    icon: 'historian',
  },

  {
    area: 'Востоковедение и африканистика',
    name: 'Востоковед',
    icon: 'orientalist',
  },

  {
    area: 'Языкознание и литературоведение',
    name: 'Филолог',
    icon: 'philologist',
  },
  {
    area: 'Языкознание и литературоведение',
    name: 'Лингвист',
    icon: 'linguist',
  },
  {
    area: 'Языкознание и литературоведение',
    name: 'Писатель',
    icon: 'writer',
  },

  {
    area: 'Философия, этика и религиоведение',
    name: 'Философ',
    icon: 'philosopher',
    programs: 'Философия, Философские исследования, Религия и общество'
  },

  {
    area: 'Культуроведение и социокультурные проекты',
    name: 'Культуролог',
    icon: 'culturologist',
  },

  {
    area: 'Искусствознание',
    name: 'Искусствовед',
    icon: 'art-historian',
  },
  {
    area: 'Искусствознание',
    name: 'Художник',
    icon: 'artist',
  },

  {
    area: 'Изобразительное и прикладные виды искусств',
    name: 'Дизайнер',
    icon: 'designer',
  },

  {
    area: 'Архитектура',
    name: 'Архитектор',
    icon: 'architect',
    programs: 'Архитектура, Городское планирование, Управление пространственным развитием городов, Цифровая урбанистика и аналитика города'
  },
  {
    area: 'Архитектура',
    name: 'Урбанист',
    icon: 'urbanist',
  },

  {
    area: 'Сценические искусства и литературное творчество',
    name: 'Актер',
    icon: 'actor',
    programs: 'Актер'
  },

  {
    area: 'Средства массовой информации',
    name: 'Режиссер',
    icon: 'director',
  },
  {
    area: 'Средства массовой информации',
    name: 'Продюсер',
    icon: 'producer',
  },
  {
    area: 'Средства массовой информации',
    name: 'Журналист',
    icon: 'journalist',
  },
  {
    area: 'Средства массовой информации',
    name: 'Специалист по рекламе и связям с общественностью',
    icon: 'pr-advertising',
  }
].map((profession) => ({ ...profession, kinds: kindsByIcon[profession.icon] || '' }));
