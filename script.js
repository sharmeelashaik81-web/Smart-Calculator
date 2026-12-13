let currentInput = "0";
let previousInput = "";
let operator = "";
let shouldReset = false;

const display = document.getElementById("display");
const history = document.getElementById("history");

function updateDisplay() {
    display.value = currentInput;
}

function appendNumber(number) {

    if (shouldReset) {
        currentInput = "0";
        shouldReset = false;
    }

    if (number === "." && currentInput.includes(".")) {
        return;
    }

    if (currentInput === "0" && number !== ".") {
        currentInput = number;
    } else {
        currentInput += number;
    }

    updateDisplay();
}

function appendOperator(op) {

    if (operator !== "" && !shouldReset) {
        calculate();
    }

    previousInput = currentInput;
    operator = op;
    shouldReset = true;
}

function calculate() {

    if (operator === "" || previousInput === "") {
        return;
    }

    let first = parseFloat(previousInput);
    let second = parseFloat(currentInput);
    let result;

    switch (operator) {

        case "+":
            result = first + second;
            break;

        case "-":
            result = first - second;
            break;

        case "*":
            result = first * second;
            break;

        case "/":
            if (second === 0) {
                currentInput = "Cannot divide by zero";
                previousInput = "";
                operator = "";
                updateDisplay();
                shouldReset = true;
                return;
            }

            result = first / second;
            break;
    }

    history.textContent =
        previousInput + " " + operator + " " + currentInput + " =";

    currentInput = String(Number(result.toFixed(8)));

    previousInput = "";
    operator = "";
    shouldReset = true;

    updateDisplay();
}

function clearDisplay() {

    currentInput = "0";
    previousInput = "";
    operator = "";
    shouldReset = false;

    history.textContent = "";

    updateDisplay();
}

function deleteLast() {

    if (shouldReset) {
        return;
    }

    currentInput = currentInput.slice(0, -1);

    if (currentInput === "" || currentInput === "-") {
        currentInput = "0";
    }

    updateDisplay();
}

function percentage() {

    currentInput = String(parseFloat(currentInput) / 100);

    updateDisplay();
}

function toggleSign() {

    if (currentInput === "0") {
        return;
    }

    currentInput = String(parseFloat(currentInput) * -1);

    updateDisplay();
}

// Keyboard support

document.addEventListener("keydown", function(event) {

    const key = event.key;

    if (key >= "0" && key <= "9") {
        appendNumber(key);
    }
    else if (key === ".") {
        appendNumber(".");
    }
    else if (["+", "-", "*", "/"].includes(key)) {
        appendOperator(key);
    }
    else if (key === "Enter" || key === "=") {
        calculate();
    }
    else if (key === "Backspace") {
        deleteLast();
    }
    else if (key === "Escape") {
        clearDisplay();
    }
    else if (key === "%") {
        percentage();
    }
});