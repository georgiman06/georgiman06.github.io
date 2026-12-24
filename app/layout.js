import '@fontsource/anton/latin-400.css';
import '@fontsource/instrument-serif/latin-400-italic.css';
import './globals.css';
import {siteConfig} from '../src/config/siteConfig';
export const metadata={title:siteConfig.brand.title,description:siteConfig.brand.description};
export default function Layout({children}) { return <html lang="en"><body>{children}</body></html>; }
