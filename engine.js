class CellularEngine {
    constructor(width, height, ruleName = 'life') {
        this.width = width;
        this.height = height;
        this.grid = this.createEmptyGrid();
        this.buffer = this.createEmptyGrid();
        this.generation = 0;
        this.setRule(ruleName);
    }

    createEmptyGrid() {
        return new Uint8Array(this.width * this.height);
    }

    resize(newWidth, newHeight) {
        const newGrid = new Uint8Array(newWidth * newHeight);
        const minW = Math.min(this.width, newWidth);
        const minH = Math.min(this.height, newHeight);

        for (let y = 0; y < minH; y++) {
            for (let x = 0; x < minW; x++) {
                newGrid[y * newWidth + x] = this.grid[y * this.width + x];
            }
        }

        this.width = newWidth;
        this.height = newHeight;
        this.grid = newGrid;
        this.buffer = this.createEmptyGrid();
    }

    setRule(ruleName) {
        this.ruleName = ruleName;
        switch (ruleName) {
            case 'life':
                this.ruleFunc = (state, neighbors) => {
                    if (state === 1) {
                        return (neighbors === 2 || neighbors === 3) ? 1 : 0;
                    } else {
                        return (neighbors === 3) ? 1 : 0;
                    }
                };
                this.statesCount = 2;
                break;
            case 'brians-brain':
                // States: 0 = Off, 1 = On, 2 = Dying
                this.ruleFunc = (state, neighbors) => {
                    if (state === 0) return (neighbors === 2) ? 1 : 0;
                    if (state === 1) return 2;
                    return 0;
                };
                this.statesCount = 3;
                break;
            case 'wireworld':
                // States: 0 = Empty, 1 = Conductor, 2 = Electron Head, 3 = Electron Tail
                this.ruleFunc = (state, neighbors) => {
                    if (state === 0) return 0;
                    if (state === 1) return (neighbors === 1 || neighbors === 2) ? 2 : 1;
                    if (state === 2) return 3;
                    if (state === 3) return 1;
                    return 0;
                };
                this.statesCount = 4;
                break;
            case 'seeds':
                this.ruleFunc = (state, neighbors) => {
                    if (state === 0) return (neighbors === 2) ? 1 : 0;
                    return 0;
                };
                this.statesCount = 2;
                break;
            default:
                this.setRule('life');
        }
    }

    countNeighbors(x, y) {
        let count = 0;
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = (x + dx + this.width) % this.width;
                const ny = (y + dy + this.height) % this.height;
                const val = this.grid[ny * this.width + nx];

                if (this.ruleName === 'wireworld') {
                    if (val === 2) count++;
                } else {
                    if (val === 1) count++;
                }
            }
        }
        return count;
    }

    step() {
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                const idx = y * this.width + x;
                const currentState = this.grid[idx];
                const neighbors = this.countNeighbors(x, y);
                this.buffer[idx] = this.ruleFunc(currentState, neighbors);
            }
        }

        const temp = this.grid;
        this.grid = this.buffer;
        this.buffer = temp;
        this.generation++;
    }

    clear() {
        this.grid.fill(0);
        this.generation = 0;
    }

    randomize(probability = 0.2) {
        for (let i = 0; i < this.grid.length; i++) {
            this.grid[i] = Math.random() < probability ? 1 : 0;
        }
        this.generation = 0;
    }

    setCell(x, y, state) {
        if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
            this.grid[y * this.width + x] = state;
        }
    }

    getActiveCount() {
        let count = 0;
        for (let i = 0; i < this.grid.length; i++) {
            if (this.grid[i] > 0) count++;
        }
        return count;
    }

    exportState() {
        return JSON.stringify({
            width: this.width,
            height: this.height,
            rule: this.ruleName,
            generation: this.generation,
            grid: Array.from(this.grid)
        });
    }

    importState(jsonString) {
        try {
            const data = JSON.parse(jsonString);
            if (data.width && data.height && data.grid) {
                this.width = data.width;
                this.height = data.height;
                this.grid = new Uint8Array(data.grid);
                this.buffer = this.createEmptyGrid();
                if (data.rule) this.setRule(data.rule);
                this.generation = data.generation || 0;
                return true;
            }
        } catch (e) {
            console.error('Failed to parse grid state', e);
        }
        return false;
    }
}
