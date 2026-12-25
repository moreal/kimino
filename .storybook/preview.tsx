import type { Decorator, Preview } from 'storybook-solidjs-vite';
import '../src/app.css';
import './preview.css';
import { forcePseudoStates } from './pseudo-states';

/**
 * The app follows `prefers-color-scheme` by putting `dark` on the root element (index.html);
 * a story pins one theme the same way, so both can be captured from one browser.
 */
const withTheme: Decorator = (Story, context) => {
  const theme = (context.globals.theme as string) ?? 'light';
  const dark =
    theme === 'dark' || (theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
  return <Story />;
};

/**
 * `parameters.pseudo` forces interaction states for a whole story: `{ hover: true }` draws
 * every control in it as hovered. Single elements can carry `class="pseudo-hover"` instead.
 */
const withPseudo: Decorator = (Story, context) => {
  forcePseudoStates();
  const pseudo = (context.parameters.pseudo ?? {}) as Record<string, boolean>;
  const classes = Object.entries(pseudo)
    .filter(([, on]) => on)
    .map(([state]) => `pseudo-${state === 'focusVisible' ? 'focus-visible' : state}-all`)
    .join(' ');
  return classes ? (
    <div class={classes}>
      <Story />
    </div>
  ) : (
    <Story />
  );
};

const preview: Preview = {
  decorators: [withPseudo, withTheme],
  globalTypes: {
    theme: {
      description: 'Colour theme',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'system', title: 'System' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: 'light' },
  parameters: {
    layout: 'padded',
    a11y: { test: 'todo' },
    viewport: {
      options: {
        phone: { name: 'Phone 390', styles: { width: '390px', height: '844px' } },
        laptop: { name: 'Laptop 1280', styles: { width: '1280px', height: '800px' } },
        desktop: { name: 'Desktop 1440', styles: { width: '1440px', height: '900px' } },
      },
    },
  },
};
export default preview;
