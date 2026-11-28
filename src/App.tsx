import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ALL_LESSONS,
  blockOfLesson,
  findBlock,
  firstIncompleteLesson,
  lessonDoneCount,
} from './data/curriculum';
import { useProgress } from './hooks/useProgress';
import { useSettings } from './hooks/useSettings';
import { scheduleDailyReminder } from './lib/notifications';
import { HomeScreen } from './screens/HomeScreen';
import { BlockScreen } from './screens/BlockScreen';
import { LessonScreen } from './screens/LessonScreen';
import { StatsScreen } from './screens/StatsScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import type { View } from './types';
import { viewKey } from './types';

export default function App() {
  const progress = useProgress();
  const { state } = progress;
  const settingsApi = useSettings();

  const [stack, setStack] = useState<View[]>([{ name: 'home' }]);
  const view = stack[stack.length - 1];

  const navigate = useCallback((next: View) => {
    setStack((s) => [...s, next]);
  }, []);

  const replaceTop = useCallback((next: View) => {
    setStack((s) => [...s.slice(0, -1), next]);
  }, []);

  const back = useCallback(() => {
    setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  }, []);

  const goHome = useCallback(() => setStack([{ name: 'home' }]), []);
  const goStats = useCallback(() => setStack([{ name: 'stats' }]), []);
  const goSettings = useCallback(
    () => setStack([{ name: 'settings' }]),
    [],
  );

  // restore the daily reminder after reboot / app update
  useEffect(() => {
    const n = settingsApi.settings.notifications;
    if (n.enabled) {
      scheduleDailyReminder(n.hour, n.minute);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openLesson = useCallback(
    (blockId: string, lessonId: string) => {
      progress.setLastLesson(lessonId);
      navigate({ name: 'lesson', blockId, lessonId });
    },
    [navigate, progress],
  );

  const handleToggle = useCallback(
    (taskId: string) => {
      try {
        navigator.vibrate?.(8);
      } catch {
        /* haptics unsupported */
      }
      progress.toggleTask(taskId);
    },
    [progress],
  );

  // scroll to top whenever the visible screen changes
  const key = viewKey(view);
  useEffect(() => {
    try {
      window.scrollTo(0, 0);
      const scroller = document.querySelector('.screen');
      if (scroller) scroller.scrollTop = 0;
    } catch {
      /* noop */
    }
  }, [key]);

  const continueTarget = useMemo(() => {
    if (state.lastLessonId) {
      const b = blockOfLesson(state.lastLessonId);
      const l = b?.lessons.find((x) => x.id === state.lastLessonId);
      if (b && l && lessonDoneCount(l, state.completed) < l.tasks.length) {
        return { blockId: b.id, lessonId: l.id };
      }
    }
    const next = firstIncompleteLesson(state.completed);
    if (next) {
      const b = blockOfLesson(next.id);
      if (b) return { blockId: b.id, lessonId: next.id };
    }
    return null;
  }, [state.lastLessonId, state.completed]);

  const handleContinue = useCallback(() => {
    if (continueTarget) {
      openLesson(continueTarget.blockId, continueTarget.lessonId);
    } else {
      goStats();
    }
  }, [continueTarget, openLesson, goStats]);

  let content: React.ReactNode = null;

  if (view.name === 'home') {
    content = (
      <HomeScreen
        completed={state.completed}
        lastLessonId={state.lastLessonId}
        continueTarget={continueTarget}
        onOpenBlock={(blockId) => navigate({ name: 'block', blockId })}
        onContinue={handleContinue}
        onStats={goStats}
        onSettings={goSettings}
      />
    );
  } else if (view.name === 'stats') {
    content = (
      <StatsScreen
        completed={state.completed}
        onHome={goHome}
        onReset={progress.reset}
        onSettings={goSettings}
      />
    );
  } else if (view.name === 'settings') {
    content = (
      <SettingsScreen
        progress={state}
        settingsApi={settingsApi}
        onImport={progress.importProgress}
        onHome={goHome}
        onStats={goStats}
      />
    );
  } else if (view.name === 'block') {
    const block = findBlock(view.blockId);
    content = block ? (
      <BlockScreen
        block={block}
        completed={state.completed}
        onBack={back}
        onOpenLesson={(lessonId) => openLesson(block.id, lessonId)}
      />
    ) : (
      <HomeScreen
        completed={state.completed}
        lastLessonId={state.lastLessonId}
        continueTarget={continueTarget}
        onOpenBlock={(blockId) => navigate({ name: 'block', blockId })}
        onContinue={handleContinue}
        onStats={goStats}
        onSettings={goSettings}
      />
    );
  } else {
    const block = findBlock(view.blockId);
    const lesson = block?.lessons.find((l) => l.id === view.lessonId);
    if (block && lesson) {
      const index = ALL_LESSONS.findIndex((l) => l.id === lesson.id);
      const prev = index > 0 ? ALL_LESSONS[index - 1] : null;
      const next =
        index >= 0 && index < ALL_LESSONS.length - 1
          ? ALL_LESSONS[index + 1]
          : null;
      const prevBlock = prev ? blockOfLesson(prev.id) : undefined;
      const nextBlock = next ? blockOfLesson(next.id) : undefined;

      content = (
        <LessonScreen
          block={block}
          lesson={lesson}
          completed={state.completed}
          onBack={back}
          onToggle={handleToggle}
          onSetMany={progress.setManyTasks}
          onPrev={
            prev && prevBlock
              ? () => replaceTop({ name: 'lesson', blockId: prevBlock.id, lessonId: prev.id })
              : null
          }
          onNext={
            next && nextBlock
              ? () => {
                  progress.setLastLesson(next.id);
                  replaceTop({ name: 'lesson', blockId: nextBlock.id, lessonId: next.id });
                }
              : null
          }
        />
      );
    } else {
      content = (
        <HomeScreen
          completed={state.completed}
          lastLessonId={state.lastLessonId}
          continueTarget={continueTarget}
          onOpenBlock={(blockId) => navigate({ name: 'block', blockId })}
          onContinue={handleContinue}
          onStats={goStats}
          onSettings={goSettings}
        />
      );
    }
  }

  return (
    <div className="app">
      <div className="bg-decor" aria-hidden="true">
        <span className="bg-decor__blob bg-decor__blob--1" />
        <span className="bg-decor__blob bg-decor__blob--2" />
        <span className="bg-decor__grid" />
      </div>
      <div className="app__inner">
        <div className="screen-wrap" key={key}>
          {content}
        </div>
      </div>
    </div>
  );
}