let expression = "";

const display = document.getElementById("display");
const history = document.getElementById("history");

function updateDisplay() {
display.value = expression || "0";
}

function appendNumber(number) {
expression += number;
updateDisplay();
}

function appendOperator(operator) {
if (!expression) {
if (operator === "-") {
expression = "-";
}
updateDisplay();
return;
}

if (/[+\-*/.]$/.test(expression)) {
    expression = expression.slice(0, -1);
}

expression += operator;
updateDisplay();

}

function appendBracket(bracket) {
expression += bracket;
updateDisplay();
}

function clearDisplay() {
expression = "";
history.textContent = "";
updateDisplay();
}

function deleteLast() {
expression = expression.slice(0, -1);
updateDisplay();
}

function percentage() {
expression += "%";
updateDisplay();
}

function toggleSign() {
if (!expression) return;

expression = "-(" + expression + ")";
updateDisplay();

}

function calculate() {
if (!expression) return;

try {
    let result = evaluateExpression(expression);

    if (!Number.isFinite(result)) {
        throw new Error("Invalid calculation");
    }

    history.textContent = expression + " =";
    expression = String(Number(result.toFixed(10)));
    updateDisplay();

} catch (error) {
    display.value = "Error";
    expression = "";
}

}

function evaluateExpression(input) {
let tokens = input.match(/\d*.?\d+%?|[+-*/()]|./g);

if (!tokens) throw new Error("Invalid");

tokens = tokens.map(token => token.trim()).filter(Boolean);

let position = 0;

function parseExpression() {
    let value = parseTerm();

    while (tokens[position] === "+" || tokens[position] === "-") {
        let operator = tokens[position++];
        let next = parseTerm();

        value = operator === "+" ? value + next : value - next;
    }

    return value;
}

function parseTerm() {
    let value = parseFactor();

    while (tokens[position] === "*" || tokens[position] === "/") {
        let operator = tokens[position++];
        let next = parseFactor();

        value = operator === "*" ? value * next : value / next;
    }

    return value;
}

function parseFactor() {
    let token = tokens[position++];

    if (token === "+") return parseFactor();
    if (token === "-") return -parseFactor();

    let value;

    if (token === "(") {
        value = parseExpression();

        if (tokens[position++] !== ")") {
            throw new Error("Missing bracket");
        }
    } else if (/^\d*\.?\d+%?$/.test(token || "")) {
        value = parseFloat(token);

        if (token.endsWith("%")) {
            value /= 100;
        }
    } else {
        throw new Error("Invalid input");
    }

    return value;
}

let result = parseExpression();

if (position !== tokens.length) {
    throw new Error("Invalid expression");
}

return result;

}

updateDisplay();

document.addEventListener("keydown", function(event) {
const key = event.key;

if (/^[0-9.]$/.test(key)) {
    appendNumber(key);
} else if (key === "+" || key === "-" || key === "*" || key === "/") {
    appendOperator(key);
} else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
} else if (key === "Backspace") {
    deleteLast();
} else if (key === "Escape") {
    clearDisplay();
} else if (key === "(" || key === ")") {
    appendBracket(key);
} else if (key === "%") {
    percentage();
}

});