const resultDisplay = document.querySelector("#result");
const expressionDisplay = document.querySelector("#expression");
const keys = document.querySelector(".keys");

const operatorLabels = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
};

let currentValue = "0";
let storedValue = null;
let currentOperator = null;
let waitingForNextValue = false;
let justCalculated = false;

function updateDisplay() {
  resultDisplay.textContent = currentValue;

  if (currentOperator && storedValue !== null) {
    expressionDisplay.textContent = `${formatValue(storedValue)} ${operatorLabels[currentOperator]}`;
    return;
  }

  expressionDisplay.innerHTML = "&nbsp;";
}

function formatValue(value) {
  return Number.parseFloat(value).toLocaleString("en-US", {
    maximumFractionDigits: 10,
  });
}

function inputNumber(number) {
  if (waitingForNextValue || justCalculated) {
    currentValue = number === "." ? "0." : number;
    waitingForNextValue = false;
    justCalculated = false;
    updateDisplay();
    return;
  }

  if (number === "." && currentValue.includes(".")) {
    return;
  }

  if (currentValue === "0" && number !== ".") {
    currentValue = number;
  } else {
    currentValue += number;
  }

  updateDisplay();
}

function chooseOperator(operator) {
  if (currentOperator && waitingForNextValue) {
    currentOperator = operator;
    updateDisplay();
    return;
  }

  if (storedValue === null) {
    storedValue = currentValue;
  } else if (currentOperator) {
    const result = calculate(storedValue, currentValue, currentOperator);

    if (result === "Error") {
      resetCalculator("Error");
      return;
    }

    currentValue = result;
    storedValue = result;
  }

  currentOperator = operator;
  waitingForNextValue = true;
  justCalculated = false;
  updateDisplay();
}

function calculate(firstValue, secondValue, operator) {
  const first = Number(firstValue);
  const second = Number(secondValue);
  let result;

  if (operator === "+") result = first + second;
  if (operator === "-") result = first - second;
  if (operator === "*") result = first * second;
  if (operator === "/") {
    if (second === 0) return "Error";
    result = first / second;
  }

  return Number.parseFloat(result.toFixed(10)).toString();
}

function performCalculation() {
  if (!currentOperator || storedValue === null || waitingForNextValue) {
    return;
  }

  const expression = `${formatValue(storedValue)} ${operatorLabels[currentOperator]} ${formatValue(currentValue)} =`;
  const result = calculate(storedValue, currentValue, currentOperator);

  if (result === "Error") {
    resetCalculator("Error");
    return;
  }

  currentValue = result;
  storedValue = null;
  currentOperator = null;
  waitingForNextValue = false;
  justCalculated = true;
  resultDisplay.textContent = currentValue;
  expressionDisplay.textContent = expression;
}

function clearCalculator() {
  resetCalculator("0");
}

function resetCalculator(value) {
  currentValue = value;
  storedValue = null;
  currentOperator = null;
  waitingForNextValue = false;
  justCalculated = false;
  updateDisplay();
}

function deleteDigit() {
  if (waitingForNextValue || justCalculated) {
    return;
  }

  currentValue = currentValue.length > 1 ? currentValue.slice(0, -1) : "0";
  updateDisplay();
}

function flashKey(selector) {
  const key = document.querySelector(selector);
  if (!key) return;

  key.classList.add("active");
  window.setTimeout(() => key.classList.remove("active"), 120);
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.number) {
    inputNumber(button.dataset.number);
    return;
  }

  if (button.dataset.operator) {
    chooseOperator(button.dataset.operator);
    return;
  }

  if (button.dataset.action === "clear") clearCalculator();
  if (button.dataset.action === "delete") deleteDigit();
  if (button.dataset.action === "equals") performCalculation();
});

document.addEventListener("keydown", (event) => {
  const { key } = event;

  if (/^\d$/.test(key) || key === ".") {
    event.preventDefault();
    inputNumber(key);
    flashKey(`[data-number="${key}"]`);
    return;
  }

  if (["+", "-", "*", "/"].includes(key)) {
    event.preventDefault();
    chooseOperator(key);
    flashKey(`[data-operator="${CSS.escape(key)}"]`);
    return;
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    performCalculation();
    flashKey('[data-action="equals"]');
    return;
  }

  if (key === "Backspace") {
    event.preventDefault();
    deleteDigit();
    flashKey('[data-action="delete"]');
    return;
  }

  if (key === "Escape" || key.toLowerCase() === "c") {
    event.preventDefault();
    clearCalculator();
    flashKey('[data-action="clear"]');
  }
});

updateDisplay();
