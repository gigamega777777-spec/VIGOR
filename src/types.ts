export type View =
  | { name: 'home' }
  | { name: 'block'; blockId: string }
  | { name: 'lesson'; blockId: string; lessonId: string }
  | { name: 'stats' }
  | { name: 'settings' };

export function viewKey(view: View): string {
  switch (view.name) {
    case 'home':
      return 'home';
    case 'stats':
      return 'stats';
    case 'settings':
      return 'settings';
    case 'block':
      return `block:${view.blockId}`;
    case 'lesson':
      return `lesson:${view.lessonId}`;
  }
}