const colorData = {
    digits: [
        { name: 'Black', color: '#000000', value: 0 },
        { name: 'Brown', color: '#8B4513', value: 1 },
        { name: 'Red', color: '#FF0000', value: 2 },
        { name: 'Orange', color: '#FF8C00', value: 3 },
        { name: 'Yellow', color: '#FFFF00', value: 4 },
        { name: 'Green', color: '#008000', value: 5 },
        { name: 'Blue', color: '#0000FF', value: 6 },
        { name: 'Violet', color: '#EE82EE', value: 7 },
        { name: 'Grey', color: '#808080', value: 8 },
        { name: 'White', color: '#FFFFFF', value: 9 }
    ],
    multipliers: [
        { name: 'Black', color: '#000000', value: 1 },
        { name: 'Brown', color: '#8B4513', value: 10 },
        { name: 'Red', color: '#FF0000', value: 100 },
        { name: 'Orange', color: '#FF8C00', value: 1000 },
        { name: 'Yellow', color: '#FFFF00', value: 10000 },
        { name: 'Green', color: '#008000', value: 100000 },
        { name: 'Blue', color: '#0000FF', value: 1000000 },
        { name: 'Gold', color: '#CFB53B', value: 0.1 },
        { name: 'Silver', color: '#C0C0C0', value: 0.01 }
    ],
    tolerances: [
        { name: 'Brown', color: '#8B4513', value: 1 },
        { name: 'Red', color: '#FF0000', value: 2 },
        { name: 'Green', color: '#008000', value: 0.5 },
        { name: 'Blue', color: '#0000FF', value: 0.25 },
        { name: 'Violet', color: '#EE82EE', value: 0.1 },
        { name: 'Grey', color: '#808080', value: 0.05 },
        { name: 'Gold', color: '#CFB53B', value: 5 },
        { name: 'Silver', color: '#C0C0C0', value: 10 }
    ],
    temps: [
        { name: 'Brown', color: '#8B4513', value: 100 },
        { name: 'Red', color: '#FF0000', value: 50 },
        { name: 'Orange', color: '#FF8C00', value: 15 },
        { name: 'Yellow', color: '#FFFF00', value: 25 },
        { name: 'Blue', color: '#0000FF', value: 10},
        { name: 'Violet', color: '#EE82EE', value: 5 }
    ]
};

let currentBands = 4;

/**
 * switch the calculator mode (4, 5, or 6 bands)
 * @param {number} num 
 */
function setBands(num) {
    currentBands = num;
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.toggle('active', parseInt(btn.innerText) === num);
    });
    renderSelectors();
    calculate();
}

/**
 * generates the dropdown menus dynamically based on currentBands
 */
function renderSelectors() {
    const container = document.getElementById('selectors-container');
    if (!container) return;

    let html = '';
    const configs = {
        4: ['1st Band', '2nd Band', 'Multiplier', 'Tolerance'],
        5: ['1st Band', '2nd Band', '3rd Band', 'Multiplier', 'Tolerance'],
        6: ['1st Band', '2nd Band', '3rd Band', 'Multiplier', 'Tolerance', 'Temp. Coefficient']
    };

    configs[currentBands].forEach((label, idx) => {
        let options = [];
        if (label.includes('Band')) options = colorData.digits;
        else if (label === 'Multiplier') options = colorData.multipliers;
        else if (label === 'Tolerance') options = colorData.tolerances;
        else options = colorData.temps;

        html += `
            <div class="input-group">
                <label>${label}</label>
                <select onchange="calculate()">
                    <option value="" disabled selected>Select a Color</option>
                    ${options.map(opt => `<option value="${opt.value}" data-color="${opt.color}">${opt.name}</option>`).join('')}
                </select>
            </div>
        `;
    });
    container.innerHTML = html;
}

/**
 * performs the resistance calculation and updates the UI/SVG
 */
function calculate() {
    const selects = document.querySelectorAll('select');
    let resistance = 0;
    let tolerance = "";
    let temp = "";

    // clear all bands in SVG first
    for(let i=1; i<=6; i++) {
        const band = document.getElementById(`band${i}-rect`);
        if (band) band.style.fill = 'transparent';
    }

    // check if all displayed dropdowns have a selection
    const allSelected = Array.from(selects).every(s => s.value !== "");
    if (!allSelected) return;

    if (currentBands === 4) {
        resistance = (parseInt(selects[0].value) * 10 + parseInt(selects[1].value)) * parseFloat(selects[2].value);
        tolerance = selects[3].options[selects[3].selectedIndex].text;
        updateBandColors([selects[0], selects[1], selects[2], selects[3]]);
    } else if (currentBands === 5) {
        resistance = (parseInt(selects[0].value) * 100 + parseInt(selects[1].value) * 10 + parseInt(selects[2].value)) * parseFloat(selects[3].value);
        tolerance = selects[4].options[selects[4].selectedIndex].text;
        updateBandColors([selects[0], selects[1], selects[2], selects[3], selects[4]]);
    } else {
        resistance = (parseInt(selects[0].value) * 100 + parseInt(selects[1].value) * 10 + parseInt(selects[2].value)) * parseFloat(selects[3].value);
        tolerance = selects[4].options[selects[4].selectedIndex].text;
        temp = selects[5].options[selects[5].selectedIndex].value + " ppm/K";
        updateBandColors([selects[0], selects[1], selects[2], selects[3], selects[4], selects[5]]);
    }

    const resDisplay = document.getElementById('total-resistance');
    const tolDisplay = document.getElementById('tolerance-value');
    
    if (resDisplay) resDisplay.innerText = formatValue(resistance);
    if (tolDisplay) tolDisplay.innerText = `± ${tolerance} ${temp ? '| ' + temp : ''}`;
}

/**
 * updates the fill color of the SVG rectangles
 * @param {HTMLSelectElement[]} selectElements 
 */
function updateBandColors(selectElements) {
    selectElements.forEach((el, i) => {
        const color = el.options[el.selectedIndex].getAttribute('data-color');
        const bandRect = document.getElementById(`band${i+1}-rect`);
        if (bandRect) bandRect.style.fill = color;
    });
}

/**
 * formats number into ohm, kilo ohm, or mega ohm strings
 * @param {number} num 
 */
function formatValue(num) {
    if (num >= 1000000) return (num/1000000).toFixed(2).replace(/\.00$/, '') + " MΩ";
    if (num >= 1000) return (num/1000).toFixed(2).replace(/\.00$/, '') + " kΩ";
    return num.toFixed(2).replace(/\.00$/, '') + " Ω";
}

// initial setup
window.onload = () => {
    if (typeof setBands === 'function') {
        setBands(4);
    }
};