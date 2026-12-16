# PeopleDesk public homepage (React + TypeScript)

## Add it to your Vite React project

1. Copy `src/pages/Home.tsx` and `src/pages/Home.css` into your frontend project.
2. The page has no icon-library dependency; icons are inline SVGs. It uses Google Fonts and an Unsplash hero photo over the internet.
3. Add a route for `/` that renders `Home` and keep your existing `/login`, `/careers`, `/about`, and `/contact` routes.

Example with React Router:

```tsx
import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Keep your existing routes here */}
    </Routes>
  );
}
```

If your app does not use React Router, render `<Home />` where you currently render your page content. Update the links if your route paths differ.

All organization statements are general marketing copy. Replace any claims with verified PeopleDesk details before publishing.
