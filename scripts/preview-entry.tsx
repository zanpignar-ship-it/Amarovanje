import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/archivo/wdth-italic.css';
import '@fontsource-variable/jetbrains-mono/index.css';
import '../src/app/globals.css';
import { createRoot } from 'react-dom/client';
import Site from '../src/components/Site';

createRoot(document.getElementById('root')!).render(<Site />);
