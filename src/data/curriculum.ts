export interface Task {
  id: string;
  text: string;
}

export interface Lesson {
  id: string;
  number: number;
  title: string;
  tasks: Task[];
}

export interface Block {
  id: string;
  numeral: string;
  title: string;
  lessons: Lesson[];
  finale?: string;
}

interface RawLesson {
  title: string;
  tasks: string[];
}

interface RawBlock {
  numeral: string;
  title: string;
  lessons: RawLesson[];
  finale?: string;
}

const RAW: RawBlock[] = [
  {
    numeral: 'I',
    title: 'Основы React',
    lessons: [
      {
        title: 'JSX и JavaScript внутри JSX',
        tasks: [
          'Что такое JSX и во что он компилируется',
          'Выражения в фигурных скобках {}',
          'Условия внутри JSX (тернарный оператор, &&)',
          'Вывод массивов элементов',
          'Ограничения: один корневой элемент, Fragment, обязательное закрытие тегов',
          'Отличия от HTML: className, htmlFor, camelCase-атрибуты, style как объект',
        ],
      },
      {
        title: 'Компоненты',
        tasks: [
          'Функциональный компонент как функция, возвращающая JSX',
          'Правила именования (имя с заглавной буквы)',
          'Вложенность компонентов',
          'Переиспользование одного компонента с разными данными',
          'Экспорт и импорт, один компонент в одном файле',
          'Чистота компонента: одинаковые входные данные дают одинаковый результат',
        ],
      },
      {
        title: 'Props',
        tasks: [
          'Передача данных через атрибуты',
          'Деструктуризация props',
          'Значения по умолчанию',
          'Однонаправленный поток данных (сверху вниз)',
          'Передача функций и объектов как props',
          'Почему props нельзя изменять внутри компонента',
        ],
      },
      {
        title: 'Рендеринг и жизненный цикл',
        tasks: [
          'Что такое рендеринг',
          'Две фазы: рендеринг и коммит',
          'Что запускает повторный рендеринг',
          'Рендеринг родительского компонента вызывает рендеринг дочерних компонентов',
          'Виртуальный DOM и согласование',
          'Монтирование, обновление, размонтирование',
        ],
      },
      {
        title: 'Условный рендеринг, списки и ключи',
        tasks: [
          'Оператор && и ловушка с 0 && ...',
          'Тернарные операторы',
          'Ранний return как способ избежать рендеринга',
          'Рендеринг списков через map()',
          'Роль key и как React сопоставляет элементы',
          'Почему индекс массива не всегда является хорошим ключом',
        ],
      },
    ],
  },
  {
    numeral: 'II',
    title: 'Управление приложением',
    lessons: [
      {
        title: 'useState — глубокое понимание',
        tasks: [
          'Синтаксис и работа хука',
          'Обновление состояния',
          'Асинхронность обновлений (состояние меняется не сразу)',
          'Функциональные обновления setX(prev => ...)',
          'Пакетная обработка (группировка обновлений)',
          'Ленивая инициализация состояния',
        ],
      },
      {
        title: 'Иммутабельность',
        tasks: [
          'Почему нельзя мутировать state',
          'Обновление объектов через spread',
          'Обновление массивов: добавление, удаление, изменение',
          'Вложенные структуры',
          'Методы, которые мутируют, и их безопасные аналоги',
          'Подходы к упрощению (structuredClone, Immer — обзорно)',
        ],
      },
      {
        title: 'События',
        tasks: [
          'onClick, onChange, onSubmit',
          'Обработчик как функция, а не ее вызов',
          'Передача аргументов в обработчики',
          'Синтетические события и объект event',
          'preventDefault и stopPropagation',
          'Всплывающие события',
        ],
      },
      {
        title: 'Формы',
        tasks: [
          'Контролируемые поля ввода',
          'Неконтролируемые поля ввода и ref',
          'Работа с несколькими полями через один объект состояния',
          'Чекбоксы, радиокнопки, select, textarea',
          'Валидация (на change, на blur, на submit)',
          'Отправка данных и сброс формы',
        ],
      },
      {
        title: 'Поднятие состояния (Lifting State Up)',
        tasks: [
          'Проблема: двум компонентам нужны одни и те же данные',
          'Поиск общего родителя',
          'Передача данных вниз и функций вверх',
          'Взаимодействие соседних компонентов',
          'Разделение ответственности: кто отвечает за состояние',
          'Признаки того, что состояние поднято слишком высоко',
        ],
      },
    ],
  },
  {
    numeral: 'III',
    title: 'Хуки и логика',
    lessons: [
      {
        title: 'useEffect — глубокое понимание',
        tasks: [
          'Назначение эффектов и побочные эффекты',
          'Массив зависимостей (отсутствует, пустой, со значениями)',
          'Функция очистки (cleanup)',
          'Жизненный цикл эффекта',
          'Причины повторных вызовов и бесконечных циклов',
          'Строгий режим и двойной запуск эффектов',
        ],
      },
      {
        title: 'useRef',
        tasks: [
          'Ссылки на DOM-элементы',
          'Фокус, скролл, измерения',
          'Хранение значений между рендерами',
          'Отличие от useState (нет перерисовки)',
          'Хранение идентификаторов таймеров и предыдущих значений',
          'Типичные ошибки при работе с ref.current',
        ],
      },
      {
        title: 'useCallback и useMemo',
        tasks: [
          'Что такое мемоизация',
          'useMemo для сложных вычислений',
          'useCallback для стабильных функций',
          'Массив зависимостей и устаревшие замыкания',
          'Связь с React.memo',
          'Когда они нужны, а когда бесполезны',
        ],
      },
      {
        title: 'Создание собственных хуков',
        tasks: [
          'Зачем выносить логику из компонента',
          'Правила хуков',
          'Пример: useLocalStorage, useFetch, useToggle',
          'Проектирование API хука (что принимает, что возвращает)',
          'Переиспользование между компонентами',
          'Когда кастомный хук не нужен',
        ],
      },
      {
        title: 'useReducer',
        tasks: [
          'Reducer как чистая функция',
          'Actions и dispatch',
          'Начальное состояние и ленивая инициализация',
          'Сложное состояние с несколькими связанными полями',
          'Сравнение с useState',
          'Комбинирование useReducer и Context',
        ],
      },
    ],
  },
  {
    numeral: 'IV',
    title: 'Архитектура',
    lessons: [
      {
        title: 'Context API',
        tasks: [
          'Создание контекста через createContext',
          'Provider и передача значения',
          'useContext в потребители',
          'Что хранить в контексте',
          'Ограничения: лишние рендеры при смене значения',
          'Разделение контекстов и вынос в кастомный хук',
        ],
      },
      {
        title: 'Композиция компонентов',
        tasks: [
          'children как основа композиции',
          'Слоты через props',
          'Компоненты-обертки (Layout, Card, Modal)',
          'Разделение логики и представления',
          'Композиция против наследования',
          'Избегание сверления props через композицию',
        ],
      },
      {
        title: 'Структура React-проекта',
        tasks: [
          'Организация папок',
          'components, hooks, services, utils, constants',
          'Структура по типу файлов и по фичам',
          'Именование файлов и компонентов',
          'Barrel-файлы и абсолютный импорт',
          'Признаки плохой структуры',
        ],
      },
      {
        title: 'React Router',
        tasks: [
          'Установка и настройка роутера',
          'Описание маршрутов',
          'Параметры URL и useParams',
          'Вложенные маршруты и Outlet',
          'Навигация: Link, NavLink, useNavigate',
          'Страница 404 и защищённые маршруты',
        ],
      },
      {
        title: 'Управление состоянием приложения',
        tasks: [
          'Локальное и глобальное состояние',
          'Состояние сервера и клиента',
          'Как выбрать, где хранить данные',
          'Состояние в URL',
          'Обзор подходов: Context, Redux, Zustand',
          'Архитектурные решения и их цена',
        ],
      },
    ],
  },
  {
    numeral: 'V',
    title: 'Реальное взаимодействие с данными',
    lessons: [
      {
        title: 'Асинхронный JavaScript в React',
        tasks: [
          'Promise',
          'async/await',
          'Обработка ошибок через try/catch',
          'Конкурентные запросы: Promise.all, Promise.allSettled',
          'Отмена запросов (AbortController)',
          'Гонка запросов (состояние гонки)',
        ],
      },
      {
        title: 'Получение данных',
        tasks: [
          'fetch и работа с API',
          'Запрос внутри useEffect',
          'Состояния: загрузка, успех, ошибка',
          'Обработка пустых результатов',
          'Вынесение запросов в services и кастомный хук',
          'Очистка и защита от обновления размонтированного компонента',
        ],
      },
      {
        title: 'Отправка и изменение данных',
        tasks: [
          'POST: создание',
          'PUT и PATCH: обновление',
          'DELETE: удаление',
          'Обновление интерфейса после запроса',
          'Оптимистичные обновления',
          'Обработка ошибок и откат изменений',
        ],
      },
      {
        title: 'Авторизация и Firebase',
        tasks: [
          'Подключение и настройка Firebase',
          'Регистрация и вход пользователя',
          'Подписка на состояние авторизации (onAuthStateChanged)',
          'Firestore: чтение и запись документов',
          'Правила безопасности',
          'Защита маршрутов по авторизации',
        ],
      },
      {
        title: 'Синхронизация и сложные сценарии',
        tasks: [
          'Реальное время и подписки (onSnapshot)',
          'Очистка подписок',
          'Синхронизация данных между компонентами',
          'Дедупликация запросов и кэширование',
          'Обработка потери соединения',
          'Сложные сценарии: пагинация, бесконечный скроллинг, поиск с debounce',
        ],
      },
    ],
  },
  {
    numeral: 'VI',
    title: 'Уровень разработчика',
    finale:
      'ФИНАЛЬНЫЙ БОСС: THE FINAL PROJECT (musicmake.ai). Это не MVP, а полноценный проект: продуманная архитектура, большое количество компонентов, собственные хуки, сложное состояние, маршрутизация, API и асинхронная логика, обработка ошибок и оптимизация.',
    lessons: [
      {
        title: 'Производительность React',
        tasks: [
          'Откуда берутся лишние рендеры',
          'React.memo',
          'Стабильные ссылки на объекты и функции',
          'Профилирование с помощью React Profiler',
          'Разбиение компонентов и отложенная загрузка (lazy, Suspense)',
          'Виртуализация длинных списков',
        ],
      },
      {
        title: 'Отладка',
        tasks: [
          'React DevTools: вкладки Components и Profiler',
          'Чтение стека ошибок и сообщений React',
          'Анализ состояния и props',
          'Выяснение причин повторных рендеров',
          'Типичные баги: устаревшие замыкания, бесконечные эффекты',
          'Error Boundaries',
        ],
      },
      {
        title: 'Тестирование',
        tasks: [
          'Виды тестов и что тестировать',
          'Настройка Vitest или Jest и React Testing Library',
          'Тестирование компонентов',
          'Имитация действий пользователя',
          'Тестирование хуков',
          'Моки-запросов к API',
        ],
      },
      {
        title: 'Архитектурные задачи',
        tasks: [
          'Разбор чужого кода',
          'Поиск проблем: дублирование, лишние состояния, утечки',
          'Рефакторинг крупного компонента',
          'Проектирование взаимодействия компонентов',
          'Выбор места для состояния и логики',
          'Обоснование принятых решений',
        ],
      },
      {
        title: 'Контрольная без подсказок',
        tasks: [
          'Анализ требований и план приложения',
          'Проектирование структуры компонентов',
          'Реализация с нуля без подсказок',
          'Работа с состоянием, формами и данными',
          'Самопроверка кода',
          'Защита: объяснение собственных решений',
        ],
      },
    ],
  },
];

let lessonCounter = 0;

export const BLOCKS: Block[] = RAW.map((rawBlock, blockIndex) => {
  const blockId = `b${blockIndex + 1}`;
  return {
    id: blockId,
    numeral: rawBlock.numeral,
    title: rawBlock.title,
    finale: rawBlock.finale,
    lessons: rawBlock.lessons.map((rawLesson, lessonIndex) => {
      lessonCounter += 1;
      const lessonId = `${blockId}-l${lessonIndex + 1}`;
      return {
        id: lessonId,
        number: lessonCounter,
        title: rawLesson.title,
        tasks: rawLesson.tasks.map((text, taskIndex) => ({
          id: `${lessonId}-t${taskIndex}`,
          text,
        })),
      };
    }),
  };
});

export const ALL_LESSONS: Lesson[] = BLOCKS.flatMap((b) => b.lessons);

export const ALL_TASKS: Task[] = ALL_LESSONS.flatMap((l) => l.tasks);

export const TOTAL_TASKS = ALL_TASKS.length;

/**
 * Loose validation: any non-empty id is accepted. Progress is a flat map of
 * taskId -> timestamp and may contain ids from imported courses, so we must
 * never drop unknown ids here (that would break old saves and custom courses).
 */
export function isValidTaskId(id: unknown): id is string {
  return typeof id === 'string' && id.length > 0 && id.length <= 200;
}

export function findBlock(blockId: string): Block | undefined {
  return BLOCKS.find((b) => b.id === blockId);
}

export function findLesson(
  blockId: string,
  lessonId: string,
): Lesson | undefined {
  return findBlock(blockId)?.lessons.find((l) => l.id === lessonId);
}

export function blockTasks(block: Block): Task[] {
  return block.lessons.flatMap((l) => l.tasks);
}

export function lessonDoneCount(
  lesson: Lesson,
  completed: Record<string, number>,
): number {
  return lesson.tasks.reduce(
    (acc, t) => acc + (completed[t.id] ? 1 : 0),
    0,
  );
}

export function blockDoneCount(
  block: Block,
  completed: Record<string, number>,
): number {
  return blockTasks(block).reduce(
    (acc, t) => acc + (completed[t.id] ? 1 : 0),
    0,
  );
}

export function totalDoneCount(completed: Record<string, number>): number {
  return ALL_TASKS.reduce((acc, t) => acc + (completed[t.id] ? 1 : 0), 0);
}

/** First lesson that is not 100% complete, or null when everything is done. */
export function firstIncompleteLesson(
  completed: Record<string, number>,
): Lesson | null {
  for (const lesson of ALL_LESSONS) {
    if (lessonDoneCount(lesson, completed) < lesson.tasks.length) {
      return lesson;
    }
  }
  return null;
}

export function blockOfLesson(lessonId: string): Block | undefined {
  return BLOCKS.find((b) => b.lessons.some((l) => l.id === lessonId));
}

/* ============================================================
   Courses (built-in default + imported custom courses)
   ============================================================ */

export interface Course {
  id: string;
  title: string;
  author?: string;
  description?: string;
  blocks: Block[];
  builtIn?: boolean;
}

export const DEFAULT_COURSE_ID = 'default';

export const DEFAULT_COURSE: Course = {
  id: DEFAULT_COURSE_ID,
  title: 'React: полный курс',
  author: 'VIGOR',
  description: '6 блоков · 30 уроков · 180+ задач',
  blocks: BLOCKS,
  builtIn: true,
};

export function courseLessons(course: Course): Lesson[] {
  return course.blocks.flatMap((b) => b.lessons);
}

export function courseTasks(course: Course): Task[] {
  return courseLessons(course).flatMap((l) => l.tasks);
}

export function courseTotalTasks(course: Course): number {
  return courseTasks(course).length;
}

export function courseDoneCount(
  course: Course,
  completed: Record<string, number>,
): number {
  return courseTasks(course).reduce(
    (acc, t) => acc + (completed[t.id] ? 1 : 0),
    0,
  );
}

export function courseFirstIncomplete(
  course: Course,
  completed: Record<string, number>,
): Lesson | null {
  for (const lesson of courseLessons(course)) {
    if (lessonDoneCount(lesson, completed) < lesson.tasks.length) {
      return lesson;
    }
  }
  return null;
}

export function courseBlockOfLesson(
  course: Course,
  lessonId: string,
): Block | undefined {
  return course.blocks.find((b) => b.lessons.some((l) => l.id === lessonId));
}

export function courseFindBlock(
  course: Course,
  blockId: string,
): Block | undefined {
  return course.blocks.find((b) => b.id === blockId);
}