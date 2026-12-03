import { hydrateRoot } from 'react-dom/client';
import './styles.css';
import { App } from './app';
import type { AppData } from './types';

const element = document.getElementById('app-data');
const root = document.getElementById('root');
if (root && element?.textContent) {
  hydrateRoot(root, <App {...JSON.parse(element.textContent) as AppData} />);
}
