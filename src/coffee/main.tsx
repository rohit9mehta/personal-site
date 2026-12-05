import '@fontsource-variable/instrument-sans/wdth.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import '@fontsource-variable/jetbrains-mono';
import '../shared/base.css';
import './coffee.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import dataset from 'virtual:coffee-data';
import { App } from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App dataset={dataset} />
  </StrictMode>,
);
