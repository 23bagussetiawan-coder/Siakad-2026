import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { SiakadProvider } from './context/SiakadContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SiakadProvider>
      <App />
    </SiakadProvider>
  </StrictMode>,
);

