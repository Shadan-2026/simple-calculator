const expressionEl = document.getElementById('expression');
const resultEl = document.getElementById('result');

let currentInput = '';

function updateDisplay(preview = '') {
  expressionEl.textContent = currentInput || '\u00A0';
  resultEl.textContent = preview || currentInput || '0';
}

function appendValue(val) {
  const operators = ['+', '-', '*', '/', '%'];
  const lastChar = currentInput.slice(-1);

  if (operators.includes(val) && (currentInput === '' || operators.includes(lastChar))) {
    if (currentInput !== '') {
      currentInput = currentInput.slice(0, -1) + val;
    }
    updateDisplay();
    return;
  }

  currentInput += val;
  updateDisplay();
}

function calculate() {
  if (!currentInput) return;
  try {
    if (!/^[0-9+\-*/%.()\s]+$/.test(currentInput)) {
      throw new Error('Invalid expression');
    }
    const evaluated = Function('"use strict"; return (' + currentInput + ')')();
    if (!Number.isFinite(evaluated)) {
      resultEl.textContent = 'Error';
      currentInput = '';
      return;
    }
    const formatted = Number(evaluated.toFixed(8)).toString();
    expressionEl.textContent = currentInput + ' =';
    resultEl.textContent = formatted;
    currentInput = formatted;
  } catch {
    resultEl.textContent = 'Error';
    currentInput = '';
  }
}

function clearAll() {
  currentInput = '';
  updateDisplay('0');
}

function backspace() {
  currentInput = currentInput.slice(0, -1);
  updateDisplay();
}

document.querySelectorAll('.key').forEach((btn) => {
  btn.addEventListener('click', () => {
    const { value, action } = btn.dataset;
    if (action === 'clear') clearAll();
    else if (action === 'backspace') backspace();
    else if (action === 'equals') calculate();
    else if (value) appendValue(value);
  });
});

document.addEventListener('keydown', (e) => {
  if (/^[0-9+\-*/%.]$/.test(e.key)) appendValue(e.key);
  else if (e.key === 'Enter' || e.key === '=') {
    e.preventDefault();
    calculate();
  } else if (e.key === 'Backspace') backspace();
  else if (e.key === 'Escape') clearAll();
});
