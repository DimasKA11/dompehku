/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: require('./src/lib/colors'),
      // Android needs one font family per weight.
      fontFamily: {
        body: ['Nunito_600SemiBold'],
        strong: ['Nunito_700Bold'],
        heavy: ['Nunito_800ExtraBold'],
      },
    },
  },
};
