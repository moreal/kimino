/**
 * The widths the layout turns on, named once. `app.css` writes the viewport ones as the
 * `phone:`, `wide:` and `gutter:` variants and components write the container steps as `@max-[...]`
 * variants; `styles.test.ts` checks that both use only the numbers from here.
 */

/** Viewport breakpoints, in CSS px. */
export const BREAKPOINTS = {
  /** From here the conversation opens beside the timeline instead of replacing it. */
  wide: 1100,
  /** From here the layout uses the gutter so the thread column fits a full action row. */
  gutter: 1280,
  /** Up to here the app is one column with the navigation as a bottom tab bar. */
  phone: 650,
} as const;

/**
 * Container steps: the first width, in CSS px, at which a layout is *not* folded, measured on
 * the content box of the container named in the key (`card` is `.note-card`, `column` is a
 * reading column). A note card is its own container so a reply nested three levels deep folds
 * as a card of its own width, never as its column would.
 */
export const CONTAINER_STEPS = {
  card: {
    /**
     * Under this width my own action row folds 수정 and 삭제 behind 관리 and packs tighter, so
     * an own card with counts is one row of actions tall.
     */
    fold: 512,
    /**
     * Under this width a counted 공유, 좋아요 or 대화 keeps its number and folds its word. The
     * full words need about 430px with Linux's wider Korean glyphs, so the focused card of the
     * 1440 thread panel (426px) folds.
     */
    counted: 440,
    /** Under this width the row goes to the smallest type step. */
    tight: 388,
    /** Under this width 저장 folds into the 관리 row too. */
    saveFold: 350,
    /** Under this width someone else's row folds 공유, 좋아요 and 저장 to their icons. */
    icons: 300,
  },
  column: {
    /** Under this width the visibility picker folds from a row to an even 2x2. */
    picker: 420,
  },
} as const;

/** The `matchMedia` query for the desktop layout, from the same number the stylesheet uses. */
export const WIDE_QUERY = `(min-width: ${BREAKPOINTS.wide}px)`;

/**
 * The ceilings the composer draws (content and warning length) are the domain's; views
 * take domain values through presentation only, so they are handed on from here.
 */
export { NOTE_LIMITS } from '../domain/note-content';
