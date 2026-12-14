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
        if (operator === "-") expression = "-";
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
    if (expression) {
        expression += "%";
        updateDisplay();
    }
}

function toggleSign() {
    if (!expression) return;
    expression = "-(" + expression + ")";
    updateDisplay();
}

function calculate() {
    if (!expression) return;

    try {
        const result = evaluateExpression(expression);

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
    const tokens = input.match(/\d*\.?\d+%?|[()+\-*\/]/g);

    if (!tokens || tokens.join("") !== input) {
        throw new Error("Invalid input");
    }

    let prepared = [];

    for (let i = 0; i < tokens.length; i++) {
        const current = tokens[i];
        const previous = prepared[prepared.length - 1];

        if (
            previous &&
            (
                (current === "(" && /[\d)%]/.test(previous)) ||
                (/\d/.test(current[0]) &&
                 (previous === ")" || previous.endsWith("%")))
            )
        ) {
            prepared.push("*");
        }

        prepared.push(current);
    }

    let position = 0;

    function parseExpression() {
        let value = parseTerm();

        while (
            prepared[position] === "+" ||
            prepared[position] === "-"
        ) {
            const operator = prepared[position++];
            const next = parseTerm();

            value = operator === "+"
                ? value + next
                : value - next;
        }

        return value;
    }

    function parseTerm() {
        let value = parseFactor();

        while (
            prepared[position] === "*" ||
            prepared[position] === "/"
        ) {
            const operator = prepared[position++];
            const next = parseFactor();

            value = operator === "*"
                ? value * next
                : value / next;
        }

        return value;
    }

    function parseFactor() {
        const token = prepared[position++];

        if (token === "+") return parseFactor();
        if (token === "-") return -parseFactor();

        let value;

        if (token === "(") {
            value = parseExpression();

            if (prepared[position++] !== ")") {
                throw new Error("Missing bracket");
            }

        } else if (token && /^\d*\.?\d+%?$/.test(token)) {
            value = parseFloat(token);

            if (token.endsWith("%")) {
                value /= 100;
            }

        } else {
            throw new Error("Invalid expression");
        }

        return value;
    }

    const result = parseExpression();

    if (position !== prepared.length) {
        throw new Error("Invalid expression");
    }

    return result;
}

// Keyboard support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (/^[0-9.]$/.test(key)) {
        appendNumber(key);
    } else if (["+", "-", "*", "/"].includes(key)) {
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

updateDisplay();
