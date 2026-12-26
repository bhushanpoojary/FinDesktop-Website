# FinDesktop Documentation Website

A professional, modern documentation website for FinDesktop - built with React, TypeScript, and plain CSS.

## 🚀 Features

- **Interactive Workspace Preview**: Draggable, dockable windows with channel linking and saved layouts on the home page
- **Light and Dark Themes**: Follows the system preference, with a remembered manual toggle
- **Full-Text Search**: Press `Ctrl K` / `⌘K` (or `/`) to jump to any documentation section
- **Fully Responsive**: Optimized for desktop, tablet, and mobile devices
- **Plain CSS**: No frameworks - uses CSS variables and BEM methodology
- **Complete Documentation**: 8 comprehensive pages with sidebar, page outline and previous/next links
- **Deep Links**: The build emits an HTML file per docs route (with its own title and canonical URL) plus `404.html`. When adding a page, list it in `src/nav.ts` and `public/sitemap.xml`

## 🛠️ Development

### Prerequisites
- Node.js 18.x or higher
- npm 9.x or higher

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

The site will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

Production files will be in the `dist/` folder

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
