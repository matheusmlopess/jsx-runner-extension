const fileInput = document.getElementById('file-input');
const filenameEl = document.getElementById('filename');
const errorEl = document.getElementById('error');
const emptyState = document.getElementById('empty-state');
const sandboxFrame = document.getElementById('sandbox-frame');

let sandboxReady = false;

sandboxFrame.addEventListener('load', () => { sandboxReady = true; });

fileInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  filenameEl.textContent = file.name;
  errorEl.textContent = '';

  const reader = new FileReader();
  reader.onload = (ev) => {
    emptyState.style.display = 'none';
    sandboxFrame.style.display = 'block';

    const send = () => sandboxFrame.contentWindow.postMessage({ type: 'run', code: ev.target.result }, '*');
    if (sandboxReady) {
      send();
    } else {
      sandboxFrame.addEventListener('load', send, { once: true });
    }
  };
  reader.readAsText(file);
});

window.addEventListener('message', (e) => {
  if (e.data?.type === 'error') {
    errorEl.textContent = '⚠ ' + e.data.message;
  } else if (e.data?.type === 'ready') {
    errorEl.textContent = '';
  }
});
