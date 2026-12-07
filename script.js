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

function evaluateExpression(expr) {
  const tokens = expr.match(/\d*\.?\d+|[+\-*/%]/g);
  if (!tokens || tokens.join('') !== expr.replace(/\s+/g, '')) {
    throw new Error('Invalid expression');
  }

  // Handle leading negative sign
  if (tokens[0] === '-' && tokens.length >= 2) {
    tokens.splice(0, 2, String(-parseFloat(tokens[1])));
  }

  // Pass 1: *, /, %
  const pass1 = [];
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok === '*' || tok === '/' || tok === '%') {
      const left = parseFloat(pass1.pop());
      const right = parseFloat(tokens[++i]);
      if (Number.isNaN(left) || Number.isNaN(right)) throw new Error('Syntax error');
      if ((tok === '/' || tok === '%') && right === 0) throw new Error('Division by zero');
      if (tok === '*') pass1.push(left * right);
      else if (tok === '/') pass1.push(left / right);
      else pass1.push(left % right);
    } else {
      pass1.push(tok);
    }
  }

  // Pass 2: +, -
  let total = parseFloat(pass1[0]);
  if (Number.isNaN(total)) throw new Error('Syntax error');
  for (let i = 1; i < pass1.length; i += 2) {
    const op = pass1[i];
    const num = parseFloat(pass1[i + 1]);
    if (Number.isNaN(num)) throw new Error('Syntax error');
    total = op === '+' ? total + num : total - num;
  }

  return total;
}

function calculate() {
  if (!currentInput) return;
  const cleaned = currentInput.replace(/[+\-*/%]+$/, '');
  if (!cleaned) return;
  try {
    const evaluated = evaluateExpression(cleaned);
    if (!Number.isFinite(evaluated)) {
      resultEl.textContent = 'Error';
      currentInput = '';
      return;
    }
    const formatted = Number(evaluated.toFixed(8)).toString();
    expressionEl.textContent = cleaned + ' =';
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
