document.addEventListener('DOMContentLoaded', function() {
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    const midpointBtn = document.getElementById('midpointBtn');
    const resultDiv = document.getElementById('result');
    const errorDiv = document.getElementById('error');
    const canvas = document.getElementById('graphCanvas');
    const ctx = canvas.getContext('2d');

    let currentMethod = 'left';
    const n = 10; // número de particiones

    function setCanvasSize() {
        canvas.width = canvas.clientWidth || 600;
        canvas.height = 400;
    }
    function sin(x) {
        let result = 0;
        for (let i = 0; i < 10; i++) {
            const term = ((-1) ** i) * (x ** (2 * i + 1)) / factorial(2 * i + 1);
            result += term;
        }
        return result;
    }

    function cos(x) {
        let result = 0;
        for (let i = 0; i < 10; i++) {
            const term = ((-1) ** i) * (x ** (2 * i)) / factorial(2 * i);
            result += term;
        }
        return result;
    }

    function exp(x) {
        let result = 0;
        for (let i = 0; i < 15; i++) {
            result += (x ** i) / factorial(i);
        }
        return result;
    }

    function ln(x) {
        if (x <= 0) return NaN;
        let result = 0;
        const term = (x - 1) / (x + 1);
        for (let i = 0; i < 20; i++) {
            const n = 2 * i + 1;
            result += (term ** n) / n;
        }
        return 2 * result;
    }

    function factorial(n) {
        if (n === 0 || n === 1) return 1;
        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    }

    function f(funcStr, x) {
        funcStr = funcStr.replace(/\s+/g, '').toLowerCase();
        funcStr = funcStr.replace(/sin\(/g, 'sin(');
        funcStr = funcStr.replace(/cos\(/g, 'cos(');
        funcStr = funcStr.replace(/exp\(/g, 'exp(');
        funcStr = funcStr.replace(/ln\(/g, 'ln(');
        

        return evalExpression(funcStr, x);
    }

    function evalExpression(expr, x) {
        if (!isNaN(expr)) return parseFloat(expr);
        if (expr === 'x') return x;
        if (expr === 'e') return 2.71828;
        if (expr === 'pi') return 3.14159;
        
        // Manejar paréntesis
        while (expr.includes('(')) {
            const start = expr.lastIndexOf('(');
            const end = expr.indexOf(')', start);
            if (end === -1) throw new Error('Paréntesis desbalanceados');
            
            const inner = expr.substring(start + 1, end);
            const innerResult = evalExpression(inner, x);
            
            // Verificar si hay una función antes del paréntesis
            const beforeParen = expr.substring(0, start).trim();
            let functionName = '';
            let functionStart = -1;
            
            if (beforeParen.endsWith('sin')) {
                functionName = 'sin';
                functionStart = start - 3;
            } else if (beforeParen.endsWith('cos')) {
                functionName = 'cos';
                functionStart = start - 3;
            } else if (beforeParen.endsWith('exp')) {
                functionName = 'exp';
                functionStart = start - 3;
            } else if (beforeParen.endsWith('ln')) {
                functionName = 'ln';
                functionStart = start - 2;
            }
            
            if (functionName !== '') {
                let functionResult;
                switch (functionName) {
                    case 'sin': functionResult = sin(innerResult); break;
                    case 'cos': functionResult = cos(innerResult); break;
                    case 'exp': functionResult = exp(innerResult); break;
                    case 'ln': functionResult = ln(innerResult); break;
                }
                expr = expr.substring(0, functionStart) + functionResult + expr.substring(end + 1);
            } else {
                expr = expr.substring(0, start) + innerResult + expr.substring(end + 1);
            }
        }
        return evalBasic(expr, x);
    }

    function evalBasic(expr, x) {
        if (!isNaN(expr)) return parseFloat(expr);
        if (expr === 'x') return x;
        if (expr === 'e') return 2.71828;
        if (expr === 'pi') return 3.14159;
        
        const terms = expr.split(/(?=[+-])/);
        let total = 0;
        
        for (let term of terms) {
            if (term === '') continue;
            
            let sign = 1;
            if (term[0] === '-') { 
                sign = -1; 
                term = term.slice(1); 
            } else if (term[0] === '+') { 
                term = term.slice(1); 
            }
            
            const factors = term.split('*');
            let product = 1;
            
            for (let factor of factors) {
                if (factor.includes('/')) {
                    const [num, den] = factor.split('/');
                    product *= evalFactor(num, x) / evalFactor(den, x);
                } else {
                    product *= evalFactor(factor, x);
                }
            }
            
            total += sign * product;
        }
        
        return total;
    }

    function evalFactor(factor, x) {
        factor = factor.trim();
        if (factor === 'x') return x;
        if (factor === 'e') return 2.71828;
        if (factor === 'pi') return 3.14159;
        if (!isNaN(factor)) return parseFloat(factor);
        
        if (factor.includes('^')) {
            const [base, exp] = factor.split('^');
            return evalFactor(base, x) ** evalFactor(exp, x);
        }
        
        return parseFloat(factor) || 0;
    }

    function calcular() {
        try {
            errorDiv.textContent = '';
            const funcStr = document.getElementById('function').value;
            const a = parseFloat(document.getElementById('intervalA').value);
            const b = parseFloat(document.getElementById('intervalB').value);

            if (isNaN(a) || isNaN(b)) throw new Error('Ingresa números válidos');
            if (a >= b) throw new Error('El límite inferior debe ser menor al superior');


            const base = (b - a) / n;
            let sum = 0;

            for (let i = 1; i <= n; i++) {
                let y;
                if (currentMethod === 'left') {
                    y = a + base * (i - 1); 
                } else if (currentMethod === 'right') {
                    y = a + base * i; 
                } else if (currentMethod === 'midpoint') {
                    y = a + base * (i - 0.5); 
                }

                sum += base * f(funcStr, y); 
            }

            resultDiv.textContent = `Área aproximada = ${sum.toFixed(5)} (${nombreMetodo(currentMethod)})`;
            dibujarGrafica(funcStr, a, b, base);

        } catch (err) {
            errorDiv.textContent = 'Error: ' + err.message;
        }
    }

    function nombreMetodo(m) {
        if (m === 'left') return 'Izquierda';
        if (m === 'right') return 'Derecha';
        if (m === 'midpoint') return 'Punto medio';
        return '';
    }

   
    function dibujarGrafica(funcStr, a, b, deltaX) {
        setCanvasSize();
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        const padding = 40;
        const ancho = canvas.width - padding * 2;
        const alto = canvas.height - padding * 2;
        let minY = Infinity, maxY = -Infinity;
        for (let i = 0; i <= 200; i++) {
            const x = a + (b - a) * i / 200;
            try {
                const y = f(funcStr, x);
                if (!isNaN(y) && isFinite(y)) {
                    minY = Math.min(minY, y);
                    maxY = Math.max(maxY, y);
                }
            } catch (e) {
            }
        }
        if (minY === Infinity || maxY === -Infinity) {
            minY = -10;
            maxY = 10;
        }
        if (minY === maxY) {
            minY -= 1;
            maxY += 1;
        }
        const toX = x => padding + (x - a) / (b - a) * ancho;
        const toY = y => canvas.height - padding - (y - minY) / (maxY - minY) * alto;
        ctx.beginPath();
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 1.2;
        // Eje X
        const ejeX = toY(0);
        if (ejeX >= padding && ejeX <= canvas.height - padding) {
            ctx.moveTo(padding, ejeX);
            ctx.lineTo(canvas.width - padding, ejeX);
        }
        // Eje Y
        const ejeY = toX(0);
        if (ejeY >= padding && ejeY <= canvas.width - padding) {
            ctx.moveTo(ejeY, padding);
            ctx.lineTo(ejeY, canvas.height - padding);
        }

        ctx.stroke();
        ctx.beginPath();
        ctx.strokeStyle = 'blue';
        ctx.lineWidth = 2;
        
        let primero = true;
        for (let i = 0; i <= ancho; i++) {
            const x = a + (b - a) * i / ancho;
            try {
                const y = f(funcStr, x);
                if (!isNaN(y) && isFinite(y)) {
                    const X = toX(x);
                    const Y = toY(y);
                    if (primero) {
                        ctx.moveTo(X, Y);
                        primero = false;
                    } else {
                        ctx.lineTo(X, Y);
                    }
                } else {
                    primero = true;
                }
            } catch (e) {
                primero = true;
            }
        }
        ctx.stroke();
        ctx.fillStyle = 'rgba(255, 0, 0, 0.3)';
        ctx.strokeStyle = 'rgba(255, 0, 0, 0.6)';
        ctx.lineWidth = 1;

        for (let i = 0; i < n; i++) {
            let x;
            if (currentMethod === 'left') x = a + i * deltaX;
            else if (currentMethod === 'right') x = a + (i + 1) * deltaX;
            else if (currentMethod === 'midpoint') x = a + (i + 0.5) * deltaX;

            try {
                const y = f(funcStr, x);
                if (!isNaN(y) && isFinite(y)) {
                    const rectX = toX(a + i * deltaX);
                    const rectWidth = toX(a + (i + 1) * deltaX) - rectX;
                    const rectY = toY(Math.max(0, y));
                    const rectHeight = Math.abs(toY(y) - toY(0));

                    ctx.fillRect(rectX, rectY, rectWidth, rectHeight);
                    ctx.strokeRect(rectX, rectY, rectWidth, rectHeight);
                }
            } catch (e) {
            }
        }
        ctx.fillStyle = '#000';
        ctx.font = '12px Arial';
        ctx.fillText('x', canvas.width - 20, ejeX - 5);
        ctx.fillText('y', ejeY + 5, 15);
    }
    leftBtn.addEventListener('click', () => { 
        currentMethod = 'left'; 
        calcular(); 
    });
    
    rightBtn.addEventListener('click', () => { 
        currentMethod = 'right'; 
        calcular(); 
    });
    
    midpointBtn.addEventListener('click', () => { 
        currentMethod = 'midpoint'; 
        calcular(); 
    });
    calcular();
});