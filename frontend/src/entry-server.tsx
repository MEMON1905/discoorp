import { renderToString } from 'react-dom/server';
import { App } from './app';
import type { AppData } from './types';

export function render(data: AppData) { return renderToString(<App {...data} />); }
