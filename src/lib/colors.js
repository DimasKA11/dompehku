/**
 * Every theme color. Change one here and it changes everywhere:
 * - Tailwind classes read it through tailwind.config.js, so `leaf` becomes `bg-leaf` and `text-leaf`.
 * - Code that cannot use classes (headers, switches, SVG icons) imports this file.
 *
 * DEFAULT is for text and buttons, soft for backgrounds, mark for bars in charts.
 * After a change, restart with `npx expo start --clear`.
 */
module.exports = {
  cream: '#f3eddf', // screen background
  paper: '#fffdf7', // card background
  line: '#e0d5be', // borders
  sand: '#b3a88f', // things that are off or neutral
  ink: '#3d3a34', // main text
  muted: '#6b6455', // secondary text
  leaf: { DEFAULT: '#1a7552', dark: '#12543a', soft: '#dcefe6' }, // main action, income
  clay: { DEFAULT: '#a3452a', dark: '#7a321d', soft: '#f9e6dc', mark: '#da754c' }, // expense, delete
  honey: { DEFAULT: '#855a0c', mark: '#e0a83a' }, // budget almost used up
};
