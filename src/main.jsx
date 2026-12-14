import { createRoot } from 'react-dom/client';
import './styles/main.scss';
import { App } from './App.jsx';

createRoot(document.querySelector('#app')).render(<App />);
