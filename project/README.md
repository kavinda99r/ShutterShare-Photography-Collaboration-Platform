# ShutterShare frontend

React 19, Vite, JavaScript/JSX, and MUI. This is a frontend UI preview without a backend or authentication.

## Setup

Use Node.js 20.19+ or 22.12+ (a current LTS release is recommended).

1. Run `npm ci` from this directory.
2. Run `npm run dev` and open http://localhost:5173.

No environment configuration is required. Login and signup forms are display-only. Both dashboards are available directly at `/client-dashboard` and `/photographer-dashboard`, with preview links on the account pages. Account changes, file uploads, bookings, image sharing, and notification updates are disabled. No user data is stored or sent anywhere. Navigation, dialogs, and other presentation interactions remain available.

## Commands

- `npm run dev` or `npm start`: Vite development server with Fast Refresh.
- `npm run build`: production bundle in `dist/`.
- `npm run preview`: local production preview.
- `npm test`: run Vitest and React Testing Library tests once.
- `npm run test:watch`: test watch mode.

## Deployment and migration notes

Deploy `dist/` to your static host. Configure route rewrites to `index.html` for direct links such as /login and /client-dashboard. Vite preview is only for local checks.

For subpath hosting, set Vite's base and BrowserRouter's basename to the same path. Components use .jsx; ordinary JavaScript modules use .js. The HTML entry is at the project root; static assets stay in public/.

## Source structure and styling

```text
src/
  components/       Shared components: About.jsx, Navbar.jsx, etc.
  Pages/            Route pages and dashboards
  Assets/           Images imported by the app
  App.jsx           Routes
  main.jsx          Entry point and the single CSS import
  styles.css        All custom styles
```

Add shared components directly to `components/` as `.jsx` files. No component subfolders or separate component stylesheets are needed.

Edit `:root` at the top of `styles.css` to customize colors, spacing, font, and navigation height. The remaining rules are grouped into base layout, home sections, shared forms and dashboards, authentication, and albums. Reuse existing descriptive classes such as `panel`, `heading-spaced`, `image-square`, and `nav-button` before adding new rules to the relevant section.

Custom styles use ordinary CSS classes, including conditional classes for availability and gallery spacing. MUI still provides its built-in component styles; `body` prefixes on custom rules let them override MUI defaults without `!important` or inline `sx` objects.

The home page uses the project logo and a light theme with its exact blue (`#527cd9`). Edit the `--home-*` variables at the top of `styles.css` to customize the palette, Inter typography, and header height. Its hero uses a full-width photograph under a black overlay, with left-aligned content. It fills the available viewport height and grows naturally on smaller screens. About, Features, and the footer follow in that order. Styles are grouped under `HOME`, followed by responsive breakpoints. Bootstrap Icons are installed locally and imported once in `main.jsx`; use decorative icons with `aria-hidden="true"` and give icon-only buttons accessible labels.
