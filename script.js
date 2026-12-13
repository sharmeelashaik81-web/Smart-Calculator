
let currentInput = "0";
let shouldReset = false;

const display = document.getElementById("display");
const history = document.getElementById("history");

function updateDisplay() {
    display.value = currentInput;
}

// Numbers
function appendNumber(number) {
    if (shouldReset || currentInput === "Error") {
        currentInput = "0";
        shouldReset = false;
    }

    if (number === ".") {
        const lastNumber = currentInput.match(/(\d+\.?\d*|\.\d+)$/);
        if (lastNumber && lastNumber[0].includes(".")) return;
        if (!lastNumber) currentInput += "0";
    }

    if (currentInput === "0" && number !== ".") {
        currentInput = number;
    } else {
        currentInput += number;
    }

    updateDisplay();
}

// Operators
function appendOperator(op) {
    if (shouldReset) shouldReset = false;

    if (currentInput === "Error") currentInput = "0";

    if (/[+\-*/.]$/.test(currentInput)) {
        if (op === "-" && /[+*/]$/.test(currentInput)) {
            currentInput += op;
        } else {
            currentInput = currentInput.slice(0, -1) + op;
        }
    } else {
        currentInput += op;
    }

    updateDisplay();
}

// Brackets
function appendBracket(bracket) {
    if (shouldReset || currentInput === "Error") {
        currentInput = "0";
        shouldReset = false;
    }

    if (currentInput === "0") {
        currentInput = bracket;
    } else {
        currentInput += bracket;
    }

    updateDisplay();
}

// BODMAS calculation without eval()
function evaluateExpression(expression) {
    const tokens = expression.match(
        /\d*\.?\d+|[()+\-*/]/g
    );

    if (!tokens || tokens.join("") !== expression.replace(/\s/g, "")) {
        throw new Error("Invalid expression");
    }

    let position = 0;

    function factor() {
        const token = tokens[position];

        if (token === "+") {
            position++;
            return factor();
        }

        if (token === "-") {
            position++;
            return -factor();
        }

        if (token === "(") {
            position++;
            const value = expressionPart();

            if (tokens[position] !== ")") {
                throw new Error("Missing bracket");
            }

            position++;
            return value;
        }

        if (token !== undefined && !isNaN(Number(token))) {
            position++;
            return Number(token);
        }

        throw new Error("Invalid number");
    }

    function term() {
        let value = factor();

        while (tokens[position] === "*" || tokens[position] === "/") {
            const op = tokens[position++];
            const next = factor();

            if (op === "*") {
                value *= next;
            } else {
                if (next === 0) throw new Error("Division by zero");
                value /= next;
            }
        }

        return value;
    }

    function expressionPart() {
        let value = term();

        while (tokens[position] === "+" || tokens[position] === "-") {
            const op = tokens[position++];
            const next = term();

            value = op === "+" ? value + next : value - next;
        }

        return value;
    }

    const result = expressionPart();

    if (position !== tokens.length || !Number.isFinite(result)) {
        throw new Error("Invalid expression");
    }

    return result;
}

// Calculate
function calculate() {
    try {
        const expression = currentInput;
        const result = evaluateExpression(expression);

        history.textContent = expression + " =";
        currentInput = String(Number(result.toFixed(8)));
        shouldReset = true;

    } catch (error) {
        currentInput = "Error";
        shouldReset = true;
        history.textContent = error.message;
    }

    updateDisplay();
}

// Clear
function clearDisplay() {
    currentInput = "0";
    shouldReset = false;
    history.textContent = "";
    updateDisplay();
}

// Delete
function deleteLast() {
    if (shouldReset || currentInput === "Error") {
        currentInput = "0";
        shouldReset = false;
    } else {
        currentInput = currentInput.slice(0, -1);
        if (currentInput === "") currentInput = "0";
    }

    updateDisplay();
}

// Percentage: converts the last number to percentage
function percentage() {
    if (shouldReset || currentInput === "Error") return;

    currentInput = currentInput.replace(
        /(\d*\.?\d+)$/,
        number => String(Number(number) / 100)
    );

    updateDisplay();
}

// Toggle sign of the last number
function toggleSign() {
    if (currentInput === "0" || currentInput === "Error") return;

    const match = currentInput.match(/(\d*\.?\d+)$/);

    if (match) {
        const number = match[0];
        const start = match.index;
        const before = currentInput.slice(0, start);

        if (before.endsWith("-") && 
            (before.length === 1 || /[+\-*/(]$/.test(before.slice(0, -1)))) {
            currentInput = before.slice(0, -1) + number;
        } else {
            currentInput = before + "(-" + number + ")";
        }
    }

    updateDisplay();
}

// Keyboard support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (key >= "0" && key <= "9") {
        appendNumber(key);
    } else if (key === ".") {
        appendNumber(".");
    } else if (["+", "-", "*", "/"].includes(key)) {
        appendOperator(key);
    } else if (key === "(" || key === ")") {
        appendBracket(key);
    } else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculate();
    } else if (key === "Backspace") {
        deleteLast();
    } else if (key === "Escape") {
        clearDisplay();
    } else if (key === "%") {
        percentage();
    }
});

updateDisplay();
