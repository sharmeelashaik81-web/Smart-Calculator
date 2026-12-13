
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
        const parts = currentInput.split(/[+\-*/()%]/);
        if (parts[parts.length - 1].includes(".")) return;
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
    if (currentInput === "Error") return;

    shouldReset = false;

    if (/[+\-*/]$/.test(currentInput)) {
        currentInput = currentInput.slice(0, -1) + op;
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

    if (bracket === "(") {
        if (currentInput === "0") {
            currentInput = "(";
        } else if (/[0-9)%]$/.test(currentInput)) {
            currentInput += "*(";
        } else {
            currentInput += "(";
        }
    } else {
        currentInput += ")";
    }

    updateDisplay();
}

// Percentage
function percentage() {
    if (/[0-9)]$/.test(currentInput)) {
        currentInput += "%";
        updateDisplay();
    }
}

// Expression evaluation
function calculate() {
    try {
        let expression = currentInput;

        if (!/^[0-9+\-*/().%\s]+$/.test(expression)) {
            throw new Error("Invalid");
        }

        const tokens = expression.match(/\d*\.?\d+|[+\-*/()%]/g);
        if (!tokens) throw new Error("Invalid");

        let position = 0;

        function parseExpression() {
            let value = parseTerm();

            while (tokens[position] === "+" || tokens[position] === "-") {
                let op = tokens[position++];
                let right = parseTerm();
                value = op === "+" ? value + right : value - right;
            }

            return value;
        }

        function parseTerm() {
            let value = parseFactor();

            while (tokens[position] === "*" || tokens[position] === "/") {
                let op = tokens[position++];
                let right = parseFactor();

                if (op === "/" && right === 0) {
                    throw new Error("Divide by zero");
                }

                value = op === "*" ? value * right : value / right;
            }

            return value;
        }

        function parseFactor() {
            let value;

            if (tokens[position] === "-") {
                position++;
                value = -parseFactor();
            } else if (tokens[position] === "+") {
                position++;
                value = parseFactor();
            } else if (tokens[position] === "(") {
                position++;
                value = parseExpression();

                if (tokens[position] !== ")") {
                    throw new Error("Bracket error");
                }

                position++;
            } else {
                value = Number(tokens[position++]);
                if (Number.isNaN(value)) throw new Error("Invalid");
            }

            while (tokens[position] === "%") {
                position++;
                value = value / 100;
            }

            return value;
        }

        const result = parseExpression();

        if (position !== tokens.length || !Number.isFinite(result)) {
            throw new Error("Invalid");
        }

        history.textContent = expression + " =";
        currentInput = String(Number(result.toFixed(8)));
        shouldReset = true;
        updateDisplay();

    } catch (error) {
        currentInput = "Error";
        shouldReset = true;
        updateDisplay();
    }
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

// Change sign
function toggleSign() {
    if (currentInput === "0") return;

    currentInput = "-(" + currentInput + ")";
    updateDisplay();
}

// Keyboard support
document.addEventListener("keydown", function(event) {
    const key = event.key;

    if (key >= "0" && key <= "9") appendNumber(key);
    else if (key === ".") appendNumber(".");
    else if (["+", "-", "*", "/"].includes(key)) appendOperator(key);
    else if (key === "(" || key === ")") appendBracket(key);
    else if (key === "%") percentage();
    else if (key === "Enter" || key === "=") calculate();
    else if (key === "Backspace") deleteLast();
    else if (key === "Escape") clearDisplay();
});


