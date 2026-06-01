let currentRoot = null;

function preprocessCode(raw) {
  let code = raw;
  let exportName = null;

  // Remove: import React from 'react'
  code = code.replace(/import\s+React\s*from\s*['"]react['"]\s*;?\n?/g, '');

  // Convert: import { useState, ... } from 'react'  →  const { useState, ... } = React;
  code = code.replace(
    /import\s*\{([^}]+)\}\s*from\s*['"]react['"]\s*;?\n?/g,
    (_, names) => `const {${names.trim()}} = React;\n`
  );

  // Capture: export default function Name → function Name  (save name)
  code = code.replace(/\bexport\s+default\s+function\s+(\w+)/g, (_, name) => {
    if (!exportName) exportName = name;
    return `function ${name}`;
  });

  // Capture: export default class Name → class Name  (save name)
  code = code.replace(/\bexport\s+default\s+class\s+(\w+)/g, (_, name) => {
    if (!exportName) exportName = name;
    return `class ${name}`;
  });

  // Capture: export default SomeName;  (already declared above)
  if (!exportName) {
    code = code.replace(/\bexport\s+default\s+(\w+)\s*;?\s*\n/gm, (_, name) => {
      exportName = name;
      return '\n';
    });
  }

  // Strip all remaining imports (e.g. local files, third-party libs not bundled)
  code = code.replace(/^import\s+.*?['"][^'"]+['"]\s*;?\n?/gm, '');

  return { code, exportName };
}

window.addEventListener('message', (e) => {
  if (e.data?.type !== 'run') return;

  const container = document.getElementById('root');

  try {
    const { code: preprocessed, exportName } = preprocessCode(e.data.code);

    const result = Babel.transform(preprocessed, {
      presets: ['react'],
      filename: 'component.jsx',
    });

    // Append: expose the exported name via __exports
    const suffix = exportName
      ? `\n;if(typeof ${exportName}!=="undefined")__exports.default=${exportName};`
      : '';

    const fn = new Function('React', 'ReactDOM', '__exports', result.code + suffix);
    const __exports = {};
    fn(React, ReactDOM, __exports);

    const Component = __exports.default;
    if (!Component) {
      throw new Error(
        'No default export found. Make sure your file has: export default function App() { ... }'
      );
    }

    if (currentRoot) { currentRoot.unmount(); currentRoot = null; }
    currentRoot = ReactDOM.createRoot(container);
    currentRoot.render(React.createElement(React.StrictMode, null, React.createElement(Component)));

    window.parent.postMessage({ type: 'ready' }, '*');
  } catch (err) {
    if (currentRoot) { currentRoot.unmount(); currentRoot = null; }
    container.innerHTML = '';
    window.parent.postMessage({ type: 'error', message: err.message }, '*');
  }
});
