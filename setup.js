import { copyFileSync, mkdirSync } from 'fs';

mkdirSync('vendor', { recursive: true });
copyFileSync('node_modules/@babel/standalone/babel.min.js', 'vendor/babel.min.js');
copyFileSync('node_modules/react/umd/react.development.js', 'vendor/react.js');
copyFileSync('node_modules/react-dom/umd/react-dom.development.js', 'vendor/react-dom.js');
console.log('✓ vendor files ready in vendor/');
