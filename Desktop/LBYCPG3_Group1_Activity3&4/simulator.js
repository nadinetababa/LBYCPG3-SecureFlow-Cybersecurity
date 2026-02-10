/**
 * Ohm's Law Simulator - calculates current (I) based on voltage (V) and resistance (R).
 * Formulas: I = V / R
 */

function calculateCurrent() {
    const vInput = document.getElementById('sim-v');
    const rInput = document.getElementById('sim-r');
    const display = document.getElementById('sim-result');

    const V = parseFloat(vInput.value);
    const R = parseFloat(rInput.value);

    // error handling for invalid inputs or division by zero
    if (isNaN(V) || isNaN(R) || R <= 0) {
        display.innerHTML = "<em>Waiting for valid inputs...</em>";
        return;
    }

    // calculation: I = V / R
    const I = V / R;

    // formatting the output for better UX
    let outputText = "";
    if (I >= 1) {
        outputText = `Current (I) = <strong>${I.toFixed(3)} A</strong>`;
    } else if (I >= 0.001) {
        outputText = `Current (I) = <strong>${(I * 1000).toFixed(2)} mA</strong>`;
    } else {
        outputText = `Current (I) = <strong>${(I * 1000000).toFixed(2)} µA</strong>`;
    }

    display.innerHTML = outputText;
}

// ensure the calculation runs when values are changed
window.onload = () => {
    const inputs = document.querySelectorAll('.sim-input');
    inputs.forEach(input => {
        input.addEventListener('input', calculateCurrent);
    });
    // initial calculation
    calculateCurrent();
};