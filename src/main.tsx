import { ViteReactSSG } from 'vite-react-ssg'
import { routes } from './App'
import '@fontsource-variable/nunito/wght.css'
import '@fontsource/caveat/latin-500.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/caveat/cyrillic-500.css'
import '@fontsource/caveat/cyrillic-700.css'
import './styles/site.css'
import './i18n'

/* vite-react-ssg entry: statically pre-renders every route to HTML at
   build time and hydrates the same React app on the client. */
export const createRoot = ViteReactSSG({ routes })
