document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('sim-canvas');
    const ctx = canvas.getContext('2d');

    const btnPlay = document.getElementById('btn-play');
    const btnStep = document.getElementById('btn-step');
    const btnClear = document.getElementById('btn-clear');
    const btnRandom = document.getElementById('btn-random');
    const ruleSelect = document.getElementById('rule-select');
    const presetSelect = document.getElementById('preset-select');
    const speedRange = document.getElementById('speed-range');
    const speedVal = document.getElementById('speed-val');
    const zoomRange = document.getElementById('zoom-range');
    const zoomVal = document.getElementById('zoom-val');
    const btnExport = document.getElementById('btn-export');
    const btnImport = document.getElementById('btn-import');
    const importModal = document.getElementById('import-modal');
    const btnImportCancel = document.getElementById('btn-import-cancel');
    const btnImportConfirm = document.getElementById('btn-import-confirm');
    const importTextarea = document.getElementById('import-textarea');

    const statGen = document.getElementById('stat-gen');
    const statCells = document.getElementById('stat-cells');
    const fpsCounter = document.getElementById('fps-counter');

    let cellSize = parseInt(zoomRange.value, 10);
    let running = false;
    let targetFPS = parseInt(speedRange.value, 10);
    let lastFrameTime = performance.now();
    let frameCount = 0;
    let fpsTimer = performance.now();

    let cols = Math.floor(canvas.clientWidth / cellSize);
    let rows = Math.floor(canvas.clientHeight / cellSize);

    const engine = new CellularEngine(cols, rows, ruleSelect.value);

    const presets = {
        life: [
            { name: 'Glider', pattern: [[0,1],[1,2],[2,0],[2,1],[2,2]] },
            { name: 'Pulsar', pattern: [[2,4],[2,5],[2,6],[2,10],[2,11],[2,12],[4,2],[5,2],[6,2],[10,2],[11,2],[12,2]] }
        ],
        wireworld: [
            { name: 'Diode', pattern: [[5,5],[6,5],[7,5],[8,5],[9,5],[10,5]] }
        ]
    };

    function updatePresetDropdown() {
        presetSelect.innerHTML = '<option value="">Select preset...</option>';
        const currentRule = ruleSelect.value;
        if (presets[currentRule]) {
            presets[currentRule].forEach((p, idx) => {
                const opt = document.createElement('option');
                opt.value = idx;
                opt.textContent = p.name;
                presetSelect.appendChild(opt);
            });
        }
    }

    function resizeCanvas() {
        canvas.width = canvas.parentElement.clientWidth;
        canvas.height = canvas.parentElement.clientHeight;
        cols = Math.floor(canvas.width / cellSize);
        rows = Math.floor(canvas.height / cellSize);
        engine.resize(cols, rows);
    }

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();
    updatePresetDropdown();

    function render() {
        ctx.fillStyle = '#0f1115';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const colors = {
            0: '#0f1115',
            1: '#2ea043',
            2: '#da3633',
            3: '#d29922'
        };

        for (let y = 0; y < engine.height; y++) {
            for (let x = 0; x < engine.width; x++) {
                const state = engine.grid[y * engine.width + x];
                if (state > 0) {
                    ctx.fillStyle = colors[state] || '#2ea043';
                    ctx.fillRect(x * cellSize, y * cellSize, cellSize - 1, cellSize - 1);
                }
            }
        }

        statGen.textContent = engine.generation;
        statCells.textContent = engine.getActiveCount();
    }

    let lastUpdate = performance.now();
    function loop(now) {
        frameCount++;
        if (now - fpsTimer >= 1000) {
            fpsCounter.textContent = `${frameCount} FPS`;
            frameCount = 0;
            fpsTimer = now;
        }

        if (running) {
            const interval = 1000 / targetFPS;
            if (now - lastUpdate >= interval) {
                engine.step();
                lastUpdate = now;
            }
        }

        render();
        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);

    // Interaction
    let isDrawing = false;
    let drawState = 1;

    function getCanvasCoordinates(e) {
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((e.clientX - rect.left) / cellSize);
        const y = Math.floor((e.clientY - rect.top) / cellSize);
        return { x, y };
    }

    canvas.addEventListener('mousedown', (e) => {
        isDrawing = true;
        const { x, y } = getCanvasCoordinates(e);
        const idx = y * engine.width + x;
        drawState = engine.grid[idx] > 0 ? 0 : 1;
        engine.setCell(x, y, drawState);
        render();
    });

    canvas.addEventListener('mousemove', (e) => {
        if (!isDrawing) return;
        const { x, y } = getCanvasCoordinates(e);
        engine.setCell(x, y, drawState);
        render();
    });

    window.addEventListener('mouseup', () => {
        isDrawing = false;
    });

    // Controls
    btnPlay.addEventListener('click', () => {
        running = !running;
        btnPlay.textContent = running ? 'Pause' : 'Play';
        btnPlay.classList.toggle('primary', !running);
    });

    btnStep.addEventListener('click', () => {
        if (!running) {
            engine.step();
            render();
        }
    });

    btnClear.addEventListener('click', () => {
        engine.clear();
        render();
    });

    btnRandom.addEventListener('click', () => {
        engine.randomize(0.2);
        render();
    });

    ruleSelect.addEventListener('change', (e) => {
        engine.setRule(e.target.value);
        engine.clear();
        updatePresetDropdown();
        render();
    });

    presetSelect.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === '') return;
        const preset = presets[ruleSelect.value][val];
        engine.clear();
        const startX = Math.floor(engine.width / 2);
        const startY = Math.floor(engine.height / 2);
        preset.pattern.forEach(([px, py]) => {
            engine.setCell(startX + px, startY + py, 1);
        });
        render();
    });

    speedRange.addEventListener('input', (e) => {
        targetFPS = parseInt(e.target.value, 10);
        speedVal.textContent = targetFPS;
    });

    zoomRange.addEventListener('input', (e) => {
        cellSize = parseInt(e.target.value, 10);
        zoomVal.textContent = cellSize;
        resizeCanvas();
        render();
    });

    btnExport.addEventListener('click', () => {
        const data = engine.exportState();
        importTextarea.value = data;
        importModal.classList.remove('hidden');
    });

    btnImport.addEventListener('click', () => {
        importTextarea.value = '';
        importModal.classList.remove('hidden');
    });

    btnImportCancel.addEventListener('click', () => {
        importModal.classList.add('hidden');
    });

    btnImportConfirm.addEventListener('click', () => {
        if (engine.importState(importTextarea.value)) {
            importModal.classList.add('hidden');
            ruleSelect.value = engine.ruleName;
            updatePresetDropdown();
            render();
        } else {
            alert('Invalid grid state JSON.');
        }
    });
});
