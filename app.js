/**
 * 8-Bit Binary Calculator - Core Application Logic
 * 
 * Gestiona l'estat dels operands (A i B) com a arrays de 8 bits (0 i 1),
 * on l'índex 0 correspon al bit menys significatiu (LSB, 2^0) i l'índex 7
 * correspon al bit més significatiu (MSB, 2^7).
 */

document.addEventListener('DOMContentLoaded', () => {
    // ==========================================================================
    // ESTAT DE L'APLICACIÓ
    // ==========================================================================
    const state = {
        operandA: [0, 0, 0, 0, 0, 0, 0, 0], // [b0, b1, b2, b3, b4, b5, b6, b7]
        operandB: [0, 0, 0, 0, 0, 0, 0, 0],
        operator: 'sum', // 'sum', 'and', 'or', 'xor'
        theme: 'dark'
    };

    // Mapeig de noms i símbols d'operadors
    const operatorsConfig = {
        sum: { symbol: '+', name: 'SUMA' },
        and: { symbol: '&', name: 'AND' },
        or: { symbol: '|', name: 'OR' },
        xor: { symbol: '^', name: 'XOR' }
    };

    // ==========================================================================
    // ELEMENTS DEL DOM
    // ==========================================================================
    // Pantalla LCD
    const lcdBinA = document.getElementById('lcd-bin-a');
    const lcdDecA = document.getElementById('lcd-dec-a');
    const lcdHexA = document.getElementById('lcd-hex-a');
    
    const lcdBinB = document.getElementById('lcd-bin-b');
    const lcdDecB = document.getElementById('lcd-dec-b');
    const lcdHexB = document.getElementById('lcd-hex-b');
    
    const lcdBinRes = document.getElementById('lcd-bin-res');
    const lcdDecRes = document.getElementById('lcd-dec-res');
    const lcdHexRes = document.getElementById('lcd-hex-res');
    
    const lcdOperatorSymbol = document.getElementById('lcd-operator-symbol');
    const lcdOperatorName = document.getElementById('lcd-operator-name');
    const overflowBadge = document.getElementById('overflow-badge');

    // Indicadors ràpids en targetes de control
    const badgeDecA = document.getElementById('badge-dec-a');
    const badgeHexA = document.getElementById('badge-hex-a');
    const badgeDecB = document.getElementById('badge-dec-b');
    const badgeHexB = document.getElementById('badge-hex-b');

    // Taula pas a pas
    const stepRowA = document.getElementById('step-row-a');
    const stepRowOp = document.getElementById('step-row-op');
    const stepRowB = document.getElementById('step-row-b');
    const stepRowCarry = document.getElementById('step-row-carry');
    const stepRowResult = document.getElementById('step-row-result');
    const stepOpLabel = document.getElementById('step-op-label');

    // Controls generals
    const themeToggleBtn = document.getElementById('theme-toggle');

    // ==========================================================================
    // FUNCIONS AUXILIARS DE CONVERSIÓ
    // ==========================================================================
    /**
     * Converteix un array de 8 bits a un valor decimal sencer.
     * @param {Array<number>} bitArray - Array [b0, b1, ..., b7]
     * @returns {number} Valor decimal [0-255]
     */
    function bitArrayToDecimal(bitArray) {
        return bitArray.reduce((acc, bit, idx) => acc + bit * Math.pow(2, idx), 0);
    }

    /**
     * Converteix un valor decimal a una cadena hexadecimal de dos dígits en majúscules.
     * @param {number} decimal - Valor decimal
     * @returns {string} Hexadecimal de dos dígits
     */
    function decimalToHex(decimal) {
        let hex = decimal.toString(16).toUpperCase();
        return hex.padStart(2, '0');
    }

    /**
     * Converteix un array de 8 bits a una cadena de text binària de 8 caràcters (MSB a LSB).
     * @param {Array<number>} bitArray - Array [b0, ..., b7]
     * @returns {string} Cadena estil "10101010"
     */
    function bitArrayToString(bitArray) {
        // L'array s'emmagatzema LSB a MSB (b0 a b7), així que el girem per mostrar-lo de MSB a LSB.
        return [...bitArray].reverse().join('');
    }

    /**
     * Converteix un valor decimal en un array de 8 bits.
     * @param {number} val - Decimal [0-255]
     * @returns {Array<number>} Array [b0, ..., b7]
     */
    function decimalToBitArray(val) {
        const arr = [];
        let temp = val;
        for (let i = 0; i < 8; i++) {
            arr.push(temp & 1);
            temp = temp >> 1;
        }
        return arr;
    }

    // ==========================================================================
    // LÒGICA DE CÀLCUL I PAS A PAS
    // ==========================================================================
    /**
     * Realitza els càlculs segons l'operador actual, i genera les dades del pas a pas.
     */
    function calculate() {
        const decA = bitArrayToDecimal(state.operandA);
        const decB = bitArrayToDecimal(state.operandB);
        
        let resultBits = [0, 0, 0, 0, 0, 0, 0, 0];
        let carryBits = [0, 0, 0, 0, 0, 0, 0, 0]; // Només per a la suma
        let carryOut = false;
        let finalDec = 0;

        switch (state.operator) {
            case 'sum':
                // Suma binària manual bit a bit per extreure els carries visuals
                let carry = 0;
                for (let i = 0; i < 8; i++) {
                    const bitA = state.operandA[i];
                    const bitB = state.operandB[i];
                    
                    // Suma lògica de 3 bits (Full Adder)
                    const sum = bitA ^ bitB ^ carry;
                    const nextCarry = (bitA & bitB) | (carry & (bitA ^ bitB));
                    
                    resultBits[i] = sum;
                    carryBits[i] = carry;
                    carry = nextCarry;
                }
                carryOut = carry === 1;
                finalDec = decA + decB;
                break;
                
            case 'and':
                for (let i = 0; i < 8; i++) {
                    resultBits[i] = state.operandA[i] & state.operandB[i];
                }
                finalDec = decA & decB;
                break;
                
            case 'or':
                for (let i = 0; i < 8; i++) {
                    resultBits[i] = state.operandA[i] | state.operandB[i];
                }
                finalDec = decA | decB;
                break;
                
            case 'xor':
                for (let i = 0; i < 8; i++) {
                    resultBits[i] = state.operandA[i] ^ state.operandB[i];
                }
                finalDec = decA ^ decB;
                break;
        }

        return {
            resultBits,
            carryBits,
            carryOut,
            decResult: finalDec,
            hexResult: decimalToHex(finalDec & 0xFF) // En cas de desbordament, representem només els 8 bits inferiors en hex
        };
    }

    // ==========================================================================
    // RENDERITZACIÓ DE LA INTERFÍCIE (UI UPDATE)
    // ==========================================================================
    /**
     * Actualitza completament tots els elements visuals segons l'estat actual.
     */
    function updateUI() {
        const decA = bitArrayToDecimal(state.operandA);
        const decB = bitArrayToDecimal(state.operandB);
        const calcRes = calculate();

        // 1. Actualitzar pantalla LCD (Operand A i B)
        lcdBinA.textContent = bitArrayToString(state.operandA);
        lcdDecA.textContent = decA;
        lcdHexA.textContent = decimalToHex(decA);

        lcdBinB.textContent = bitArrayToString(state.operandB);
        lcdDecB.textContent = decB;
        lcdHexB.textContent = decimalToHex(decB);

        // Símbol d'operador
        const opCfg = operatorsConfig[state.operator];
        lcdOperatorSymbol.textContent = opCfg.symbol;
        lcdOperatorName.textContent = opCfg.name;

        // Resultat
        lcdBinRes.textContent = bitArrayToString(calcRes.resultBits);
        lcdDecRes.textContent = calcRes.decResult;
        lcdHexRes.textContent = calcRes.hexResult;

        // Gestionar l'indicador de carry out (desbordament)
        if (state.operator === 'sum' && calcRes.carryOut) {
            overflowBadge.classList.remove('badge-hidden');
        } else {
            overflowBadge.classList.add('badge-hidden');
        }

        // 2. Actualitzar targetes de control (valors de capçalera)
        badgeDecA.textContent = decA;
        badgeHexA.textContent = decimalToHex(decA);
        badgeDecB.textContent = decB;
        badgeHexB.textContent = decimalToHex(decB);

        // 3. Sincronitzar l'estat dels botons de bits (A i B) interactius
        syncBitButtons('a', state.operandA);
        syncBitButtons('b', state.operandB);

        // 4. Renderitzar la taula del pas a pas detallat
        renderBitwiseTable(calcRes, decA, decB);
    }

    /**
     * Sincronitza les classes visuals de cadascun dels 8 botons interactius d'un operand.
     * @param {string} operandName - 'a' o 'b'
     * @param {Array<number>} bitArray - Estat de l'operand
     */
    function syncBitButtons(operandName, bitArray) {
        for (let i = 0; i < 8; i++) {
            const btn = document.getElementById(`bit-${operandName}-${i}`);
            if (btn) {
                btn.textContent = bitArray[i];
                if (bitArray[i] === 1) {
                    btn.classList.add('btn-one');
                    btn.classList.remove('btn-zero');
                } else {
                    btn.classList.add('btn-zero');
                    btn.classList.remove('btn-one');
                }
            }
        }
    }

    /**
     * Actualitza dinàmicament la taula interactiva pas a pas bit a bit.
     */
    function renderBitwiseTable(calcRes, decA, decB) {
        const opCfg = operatorsConfig[state.operator];
        
        // Símbol de l'operador
        stepOpLabel.textContent = opCfg.symbol;

        // Files de la taula (de bit 7 a bit 0, d'esquerra a dreta en la taula)
        const columns = [7, 6, 5, 4, 3, 2, 1, 0];

        // 1. Fila Operand A
        columns.forEach((bitIdx, colIdx) => {
            stepRowA.cells[colIdx + 1].textContent = state.operandA[bitIdx];
        });
        stepRowA.querySelector('.row-summary').textContent = decA;

        // 2. Fila Operand B
        columns.forEach((bitIdx, colIdx) => {
            stepRowB.cells[colIdx + 1].textContent = state.operandB[bitIdx];
        });
        stepRowB.querySelector('.row-summary').textContent = decB;

        // 3. Fila de Carry (només visible per la suma)
        if (state.operator === 'sum') {
            stepRowCarry.classList.remove('carry-row-hidden');
            columns.forEach((bitIdx, colIdx) => {
                const carryVal = calcRes.carryBits[bitIdx];
                stepRowCarry.cells[colIdx + 1].textContent = carryVal;
                // Donar un estil tènue als carries zero, i ressaltar els actius (1)
                if (carryVal === 1) {
                    stepRowCarry.cells[colIdx + 1].style.color = 'hsl(45, 100%, 55%)';
                    stepRowCarry.cells[colIdx + 1].style.fontWeight = 'bold';
                } else {
                    stepRowCarry.cells[colIdx + 1].style.color = 'hsla(45, 100%, 55%, 0.2)';
                    stepRowCarry.cells[colIdx + 1].style.fontWeight = 'normal';
                }
            });
            // Si hi ha desbordament final, mostrem carry out com a prefix del sumari
            stepRowCarry.querySelector('.row-summary').textContent = calcRes.carryOut ? 'Carry out: 1' : 'Carry out: 0';
        } else {
            stepRowCarry.classList.add('carry-row-hidden');
        }

        // 4. Fila Resultat
        columns.forEach((bitIdx, colIdx) => {
            stepRowResult.cells[colIdx + 1].textContent = calcRes.resultBits[bitIdx];
        });
        stepRowResult.querySelector('.row-summary').textContent = calcRes.decResult;
    }

    // ==========================================================================
    // CONTROLADORS D'EVENTS (EVENT LISTENERS)
    // ==========================================================================
    
    // 1. Controladors per als botons de bits interactius
    function setupBitButtonsListeners() {
        const operands = ['a', 'b'];
        
        operands.forEach(op => {
            for (let i = 0; i < 8; i++) {
                const btn = document.getElementById(`bit-${op}-${i}`);
                if (btn) {
                    btn.addEventListener('click', () => {
                        // Alternar el bit
                        const currentVal = op === 'a' ? state.operandA[i] : state.operandB[i];
                        const newVal = currentVal === 1 ? 0 : 1;
                        
                        if (op === 'a') {
                            state.operandA[i] = newVal;
                        } else {
                            state.operandB[i] = newVal;
                        }

                        // Sutil animació local de click al botó
                        btn.style.transform = 'scale(0.85)';
                        setTimeout(() => {
                            btn.style.transform = '';
                        }, 100);

                        updateUI();
                    });
                }
            }
        });
    }

    // 2. Controladors per als botons d'acció ràpida (Neteja, Omple, Invertir, Atzar)
    function setupQuickControlsListeners() {
        const quickBtns = document.querySelectorAll('.quick-btn');
        
        quickBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const action = btn.getAttribute('data-action');
                const operand = btn.getAttribute('data-operand');
                const targetArray = operand === 'a' ? state.operandA : state.operandB;

                switch (action) {
                    case 'zero':
                        // Netejar a 0
                        for (let i = 0; i < 8; i++) targetArray[i] = 0;
                        break;
                    case 'one':
                        // Omplir a 1
                        for (let i = 0; i < 8; i++) targetArray[i] = 1;
                        break;
                    case 'invert':
                        // Invertir bit a bit
                        for (let i = 0; i < 8; i++) targetArray[i] = targetArray[i] === 1 ? 0 : 1;
                        break;
                    case 'random':
                        // Valor aleatori entre 0 i 255
                        const randomVal = Math.floor(Math.random() * 256);
                        const randomBits = decimalToBitArray(randomVal);
                        for (let i = 0; i < 8; i++) targetArray[i] = randomBits[i];
                        break;
                }

                updateUI();
            });
        });
    }

    // 3. Controladors per al selector d'operador
    function setupOperatorListeners() {
        const opButtons = document.querySelectorAll('.operator-btn');
        
        opButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Eliminar classe activa dels altres botons
                opButtons.forEach(b => b.classList.remove('active'));
                
                // Activar el botó actual
                btn.classList.add('active');
                
                // Actualitzar estat de l'operador
                state.operator = btn.getAttribute('data-op');
                
                // Efecte visual a la pantalla LCD indicant canvi
                const screen = document.getElementById('calculator-screen');
                screen.style.borderColor = 'var(--color-primary)';
                setTimeout(() => {
                    screen.style.borderColor = '';
                }, 300);

                updateUI();
            });
        });
    }

    // 4. Controlador per al mode fosc/clar
    function setupThemeListener() {
        // Comprovar si hi ha tema desat a localStorage
        const savedTheme = localStorage.getItem('binary-calc-theme');
        if (savedTheme === 'light') {
            state.theme = 'light';
            document.body.classList.remove('dark-theme');
            document.body.classList.add('light-theme');
        } else {
            state.theme = 'dark';
            document.body.classList.add('dark-theme');
            document.body.classList.remove('light-theme');
        }

        themeToggleBtn.addEventListener('click', () => {
            if (state.theme === 'dark') {
                state.theme = 'light';
                document.body.classList.remove('dark-theme');
                document.body.classList.add('light-theme');
                localStorage.setItem('binary-calc-theme', 'light');
            } else {
                state.theme = 'dark';
                document.body.classList.add('dark-theme');
                document.body.classList.remove('light-theme');
                localStorage.setItem('binary-calc-theme', 'dark');
            }
        });
    }

    // ==========================================================================
    // INICIALITZACIÓ
    // ==========================================================================
    function init() {
        setupThemeListener();
        setupBitButtonsListeners();
        setupQuickControlsListeners();
        setupOperatorListeners();
        
        // Establir valors de prova per defecte (A = 170 (10101010), B = 85 (01010101))
        state.operandA = [0, 1, 0, 1, 0, 1, 0, 1]; // b0=0, b1=1... representa 170 en decimal invertit (MSB=1, LSB=0)
        state.operandB = [1, 0, 1, 0, 1, 0, 1, 0]; // representa 85 en decimal
        
        updateUI();
    }

    init();
});
