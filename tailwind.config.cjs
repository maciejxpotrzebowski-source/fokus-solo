// Konfiguracja Tailwind do jednorazowej kompilacji stylów wbudowanych w release/Fokus.html.
// Po dodaniu nowych klas uruchom: npm run build:css
module.exports = {
  content: ['./release/Fokus.html'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Text"', '"Segoe UI"', 'Roboto', '"Helvetica Neue"', 'Arial', 'sans-serif'],
        mono: ['ui-monospace', '"SF Mono"', 'SFMono-Regular', 'Menlo', 'Consolas', '"Liberation Mono"', 'monospace']
      },
      colors: {
        apple: {
          bgLight: '#F5F5F7',
          cardLight: '#FFFFFF',
          bgDark: '#000000',
          cardDark: '#1C1C1E',
          sepDark: '#2C2C2E',
          elevatedDark: '#252528'
        }
      }
    }
  }
};
