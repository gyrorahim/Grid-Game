// Ask user for match length on page load
let MATCH_LENGTH = parseInt(prompt("Enter match length (e.g., 3):", "3"));
if (isNaN(MATCH_LENGTH) || MATCH_LENGTH < 3) MATCH_LENGTH = 3;

const elements =   ['🍎','🍌','🍇','🍒','🍑','🥭','🥝'];
let size = 6; // adjust grid size as needed
let grid = Array.from({ length: size }, () => Array(size).fill(null));
let score = 0;

// ===== Utility for random safe element =====
function getRandomElementAvoiding(row, col) {
    let element;
    do {
        element = elements[Math.floor(Math.random() * elements.length)];
    } while (createsMatch(row, col, element));
    return element;
}

function createsMatch(row, col, element) {
    // Check horizontal left side
    if (col >= MATCH_LENGTH - 1) {
        let match = true;
        for (let k = 1; k < MATCH_LENGTH; k++) {
            if (grid[row][col - k] !== element) { match = false; break; }
        }
        if (match) return true;
    }
    // Check vertical up side
    if (row >= MATCH_LENGTH - 1) {
        let match = true;
        for (let k = 1; k < MATCH_LENGTH; k++) {
            if (grid[row - k][col] !== element) { match = false; break; }
        }
        if (match) return true;
    }
    return false;
}

// ===== Initial Board Fill (Safe) =====
function initializeGrid() {
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            grid[i][j] = getRandomElementAvoiding(i, j);
        }
    }
}

// Draw the grid with row and column labels
function drawGrid() {
    const container = document.getElementById('grid-container');
    container.innerHTML = '';

    for (let i = size - 1; i >= 0; i--) {
        const rowDiv = document.createElement('div');
        rowDiv.classList.add('row');

        // Row label
        const label = document.createElement('div');
        label.classList.add('row-label');
        label.textContent = i + 1;
        rowDiv.appendChild(label);

        // Tiles
        for (let j = 0; j < size; j++) {
            const tile = document.createElement('div');
            tile.classList.add('tile');
            tile.textContent = grid[i][j] || '';
            rowDiv.appendChild(tile);
        }

        container.appendChild(rowDiv);
    }

    // Column labels below the grid
    const colRow = document.createElement('div');
    colRow.classList.add('row');
    const corner = document.createElement('div');
    corner.classList.add('row-label');
    colRow.appendChild(corner);

    for (let j = 0; j < size; j++) {
        const colLabel = document.createElement('div');
        colLabel.classList.add('column-label');
        colLabel.textContent = String.fromCharCode(97 + j); // a,b,c...
        colRow.appendChild(colLabel);
    }
    container.appendChild(colRow);

    document.getElementById('score').textContent = score;
}

// Convert letter to column/row
function letterToCol(c) { return c.charCodeAt(0) - 97; }
function letterToRow(r) { return parseInt(r) - 1; }

// Arrow key handling
document.addEventListener("keydown", e => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
        handleMove(e.key);
    }
});

function handleMove(key) {
    let moved = false;
    if (key === 'ArrowLeft') moved = move('left');
    if (key === 'ArrowRight') moved = move('right');
    if (key === 'ArrowUp') moved = move('up');
    if (key === 'ArrowDown') moved = move('down');

    if (moved) {
        addNewTile();
        while (removeMatches()) { drawGrid(); }
        drawGrid();
        if (!grid.flat().includes(null)) alertEnd();
    }
}

// Move tiles
function move(dir) {
    let moved = false;
    if (dir === 'left' || dir === 'right') {
        for (let i = 0; i < size; i++) {
            let row = grid[i].slice();
            if (dir === 'right') row.reverse();
            let newRow = slide(row);
            if (dir === 'right') newRow.reverse();
            grid[i] = newRow;
        }
        moved = true;
    }
    if (dir === 'up' || dir === 'down') {
        for (let j = 0; j < size; j++) {
            let col = [];
            for (let i = 0; i < size; i++) col.push(grid[i][j]);
            if (dir === 'down') col.reverse();
            col = slide(col);
            if (dir === 'down') col.reverse();
            for (let i = 0; i < size; i++) grid[i][j] = col[i];
        }
        moved = true;
    }
    return moved;
}

// Slide and mark matches
function slide(arr) {
    let filtered = arr.filter(x => x);
    for (let i = 0; i <= filtered.length - MATCH_LENGTH; i++) {
        let match = true;
        for (let k = 1; k < MATCH_LENGTH; k++) {
            if (filtered[i] !== filtered[i + k]) { match = false; break; }
        }
        if (match) {
            for (let k = 0; k < MATCH_LENGTH; k++) filtered[i + k] = null;
            score += MATCH_LENGTH;
        }
    }
    let newArr = filtered.filter(x => x);
    while (newArr.length < size) newArr.push(null);
    return newArr;
}

// Remove matches (horizontal and vertical)
function removeMatches() {
    let removed = false;

    // Horizontal
    for (let i = 0; i < size; i++) {
        for (let j = 0; j <= size - MATCH_LENGTH; j++) {
            let match = true;
            for (let k = 1; k < MATCH_LENGTH; k++) {
                if (grid[i][j + k] === null || grid[i][j + k] !== grid[i][j + k - 1]) match = false;
            }
            if (match) {
                for (let k = 0; k < MATCH_LENGTH; k++)
                    grid[i][j + k] = getRandomElementAvoiding(i, j + k);
                score += MATCH_LENGTH;
                removed = true;
            }
        }
    }

    // Vertical
    for (let j = 0; j < size; j++) {
        for (let i = 0; i <= size - MATCH_LENGTH; i++) {
            let match = true;
            for (let k = 1; k < MATCH_LENGTH; k++) {
                if (grid[i + k][j] === null || grid[i + k][j] !== grid[i + k - 1][j]) match = false;
            }
            if (match) {
                for (let k = 0; k < MATCH_LENGTH; k++)
                    grid[i + k][j] = getRandomElementAvoiding(i + k, j);
                score += MATCH_LENGTH;
                removed = true;
            }
        }
    }

    return removed;
}

// Add new tile randomly
function addNewTile() {
    let empty = [];
    for (let i = 0; i < size; i++) {
        for (let j = 0; j < size; j++) {
            if (!grid[i][j]) empty.push([i, j]);
        }
    }
    if (empty.length > 0) {
        let [i, j] = empty[Math.floor(Math.random() * empty.length)];
        grid[i][j] = getRandomElementAvoiding(i, j);
    }
}

// Game over
function alertEnd() {
    alert("Game Over! Score: " + score);
    fetch("/save-score/", {
        method: "POST",
        headers: { "X-CSRFToken": getCookie("csrftoken") },
        body: new URLSearchParams({ score })
    });
}

// CSRF cookie
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (const c of cookies) {
            const cTrim = c.trim();
            if (cTrim.startsWith(name + '=')) {
                cookieValue = decodeURIComponent(cTrim.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

// ===== Initialize grid safely before drawing =====
initializeGrid();
drawGrid();

// Input field support
document.getElementById('moveInput')?.addEventListener('keypress', function (e) {
    if (e.key === 'Enter') document.getElementById('moveBtn').click();
});
document.getElementById('moveBtn')?.addEventListener('click', function () {
    const move = document.getElementById('moveInput').value.toLowerCase();
    if (!isValidMove(move)) { alert('Invalid move'); return; }
    swapMove(move);
    while (removeMatches()) { drawGrid(); }
    drawGrid();
});

// Validate move
function isValidMove(move) {
    if (move.length < 3) return false;
    const col = move[0];
    const row = move.slice(1, -1);
    const d = move.slice(-1);
    const letters = Array.from({ length: size }, (_, i) => String.fromCharCode(97 + i));
    const rows = Array.from({ length: size }, (_, i) => String(i + 1));
    if (!letters.includes(col)) return false;
    if (!rows.includes(row)) return false;
    if (!'udlr'.includes(d)) return false;
    if (col === letters[0] && d === 'l') return false;
    if (col === letters[letters.length - 1] && d === 'r') return false;
    if (row === '1' && d === 'd') return false;
    if (row === rows[rows.length - 1] && d === 'u') return false;
    return true;
}

// Swap move from input
function swapMove(move) {
    const col = move[0].charCodeAt(0) - 97;
    const row = parseInt(move.slice(1, -1)) - 1;
    const d = move.slice(-1);
    let newRow = row, newCol = col;
    if (d === 'u') newRow += 1;
    else if (d === 'd') newRow -= 1;
    else if (d === 'l') newCol -= 1;
    else if (d === 'r') newCol += 1;
    [grid[row][col], grid[newRow][newCol]] = [grid[newRow][newCol], grid[row][col]];
}
