const display = document.querySelector("#display");
const expression = document.querySelector("#expression");
const keypad = document.querySelector(".keypad");
const operatorButtons = document.querySelectorAll("[data-operator]");

let currentValue = "0";
let storedValue = null;
let pendingOperator = null;
let shouldStartNewValue = false;
let hasError = false;

function render() {
  display.textContent = currentValue;
  operatorButtons.forEach((button) => {
    button.classList.toggle("is-selected", button.dataset.operator === pendingOperator);
  });
}

function clearCalculator() {
  currentValue = "0";
  storedValue = null;
  pendingOperator = null;
  shouldStartNewValue = false;
  hasError = false;
  expression.textContent = "";
  render();
}

function enterDigit(digit) {
  if (hasError || shouldStartNewValue) {
    currentValue = digit;
    shouldStartNewValue = false;
    hasError = false;
  } else if (currentValue === "0") {
    currentValue = digit;
  } else if (currentValue.replace("-", "").length < 15) {
    currentValue += digit;
  }
  render();
}

function enterDecimal() {
  if (hasError || shouldStartNewValue) {
    currentValue = "0.";
    shouldStartNewValue = false;
    hasError = false;
  } else if (!currentValue.includes(".")) {
    currentValue += ".";
  }
  render();
}

function calculate(left, right, operator) {
  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      return left / right;
    default:
      return right;
  }
}

function formatResult(value) {
  if (!Number.isFinite(value)) {
    return null;
  }
  return String(Number(value.toPrecision(12)));
}

function chooseOperator(operator) {
  if (hasError) {
    return;
  }

  const inputValue = Number(currentValue);
  if (pendingOperator && !shouldStartNewValue) {
    const result = formatResult(calculate(storedValue, inputValue, pendingOperator));
    if (result === null) {
      showError();
      return;
    }
    currentValue = result;
  } else if (storedValue === null || !pendingOperator) {
    storedValue = inputValue;
  }

  pendingOperator = operator;
  shouldStartNewValue = true;
  expression.textContent = `${currentValue} ${operatorSymbol(operator)}`;
  render();
}

function calculateResult() {
  if (!pendingOperator || storedValue === null || hasError) {
    return;
  }

  const left = storedValue;
  const right = Number(currentValue);
  const operator = pendingOperator;
  const result = formatResult(calculate(left, right, operator));

  if (result === null) {
    showError();
    return;
  }

  expression.textContent = `${formatResult(left)} ${operatorSymbol(operator)} ${formatResult(right)} =`;
  currentValue = result;
  storedValue = null;
  pendingOperator = null;
  shouldStartNewValue = true;
  render();
}

function showError() {
  currentValue = "Error";
  storedValue = null;
  pendingOperator = null;
  shouldStartNewValue = true;
  hasError = true;
  expression.textContent = "Cannot divide by zero";
  render();
}

function changeSign() {
  if (hasError || currentValue === "0") {
    return;
  }
  currentValue = currentValue.startsWith("-") ? currentValue.slice(1) : `-${currentValue}`;
  render();
}

function applyPercent() {
  if (hasError) {
    return;
  }
  currentValue = formatResult(Number(currentValue) / 100);
  if (currentValue === null) {
    showError();
    return;
  }
  render();
}

function deleteLastDigit() {
  if (hasError) {
    clearCalculator();
    return;
  }
  if (shouldStartNewValue) {
    return;
  }
  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
  if (currentValue === "-") {
    currentValue = "0";
  }
  render();
}

function operatorSymbol(operator) {
  return { "/": "÷", "*": "×", "-": "−", "+": "+" }[operator];
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) {
    return;
  }

  if (button.dataset.number !== undefined) {
    enterDigit(button.dataset.number);
  } else if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
  } else {
    switch (button.dataset.action) {
      case "clear":
        clearCalculator();
        break;
      case "decimal":
        enterDecimal();
        break;
      case "equals":
        calculateResult();
        break;
      case "sign":
        changeSign();
        break;
      case "percent":
        applyPercent();
        break;
      case "delete":
        deleteLastDigit();
        break;
    }
  }
});

document.addEventListener("keydown", (event) => {
  if (/^\d$/.test(event.key)) {
    enterDigit(event.key);
  } else if (event.key === ".") {
    enterDecimal();
  } else if (["+", "-", "*", "/"].includes(event.key)) {
    chooseOperator(event.key);
  } else if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculateResult();
  } else if (event.key === "Backspace") {
    deleteLastDigit();
  } else if (event.key === "Escape") {
    clearCalculator();
  } else if (event.key === "%") {
    applyPercent();
  }
});

render();
