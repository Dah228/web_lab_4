"use strict";

const form = document.getElementById("point-form");
const xInput = document.getElementById("x");
const yInput = document.getElementById("y");
const radiusInputs = [...form.querySelectorAll('input[name="r"]')];
const message = document.getElementById("form-message");
const resultsBody = document.getElementById("results-body");
const emptyResults = document.getElementById("empty-results");
const canvas = document.getElementById("area-canvas");
const ctx = canvas.getContext("2d");
const submitButton = form.querySelector('button[type="submit"]');

const apiUrl = form.dataset.url || "./api/points";
const centerX = canvas.width / 2;
const centerY = canvas.height / 2;
const pixelsPerUnit = Math.min(canvas.width, canvas.height) / 12;

let results = [];
let busy = false;

function showMessage(text = "", error = false) {
    message.textContent = text;
    message.classList.toggle("error", error);
}

function validatePoint(x, y, r) {
    if (![x, y, r].every(Number.isFinite)) {
        throw new Error("Введите числовые значения X, Y и R.");
    }

    if (x < -5 || x > 3) {
        throw new Error("X должен быть от -5 до 3.");
    }

    if (y <= -5 || y >= 5) {
        throw new Error("Y должен принадлежать интервалу (-5; 5).");
    }

    if (!Number.isInteger(r) || r < 1 || r > 5) {
        throw new Error("Выберите R от 1 до 5.");
    }
}

async function requestResults(url = apiUrl) {
    const response = await fetch(url, { cache: "no-store" });

    if (!response.ok) {
        throw new Error("Ошибка сервера: HTTP " + response.status);
    }

    return response.json();
}

function setBusy(value) {
    busy = value;
    submitButton.disabled = value;
}

function appendResult(result) {
    const row = document.createElement("tr");
    const time = new Date(result.timestamp);
    const values = [
        result.x,
        result.y,
        result.r,
        result.hit ? "Попадание" : "Промах",
        Number.isNaN(time.getTime()) ? "—" : time.toLocaleString("ru-RU")
    ];

    values.forEach((value, index) => {
        const cell = document.createElement("td");
        cell.textContent = value;

        if (index === 3) {
            cell.className = result.hit ? "hit" : "miss";
        }

        row.appendChild(cell);
    });

    resultsBody.appendChild(row);
}

function renderResults() {
    resultsBody.replaceChildren();
    results.forEach(appendResult);
    emptyResults.hidden = results.length > 0;
    drawGraph();
}

async function loadResults() {
    setBusy(true);

    try {
        results = await requestResults();

        if (!Array.isArray(results)) {
            results = [];
            throw new Error("Сервер вернул некорректную историю.");
        }

        renderResults();
    } catch (error) {
        showMessage("Не удалось загрузить историю. " + error.message, true);
    } finally {
        setBusy(false);
    }
}

async function submitPoint(x, y, r) {
    if (busy) {
        return;
    }

    try {
        validatePoint(x, y, r);
        setBusy(true);
        showMessage("Отправка запроса…");

        const params = new URLSearchParams({ x, y, r });
        const result = await requestResults(apiUrl + "/check?" + params);

        results.push(result);
        renderResults();
        showMessage(result.hit ? "Точка попала в область." : "Точка не попала в область.");
    } catch (error) {
        showMessage(error.message, true);
    } finally {
        setBusy(false);
    }
}

function drawArea(r) {
    if (!Number.isFinite(r) || r <= 0) {
        return;
    }

    const length = r * pixelsPerUnit;
    ctx.fillStyle = "#75b9f3";

    // I четверть: четверть круга радиуса R.
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, length, -Math.PI / 2, 0);
    ctx.closePath();
    ctx.fill();

    // III четверть: прямоугольник шириной R и высотой R/2.
    ctx.fillRect(centerX - length, centerY, length, length / 2);

    // IV четверть: треугольник с вершинами (0, 0), (R, 0), (0, -R/2).
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(centerX + length, centerY);
    ctx.lineTo(centerX, centerY + length / 2);
    ctx.closePath();
    ctx.fill();
}

function drawAxes(r) {
    ctx.strokeStyle = "#18263a";
    ctx.fillStyle = "#18263a";
    ctx.lineWidth = 1.5;
    ctx.font = "12px Arial";

    ctx.beginPath();
    ctx.moveTo(12, centerY);
    ctx.lineTo(canvas.width - 12, centerY);
    ctx.lineTo(canvas.width - 20, centerY - 4);
    ctx.moveTo(canvas.width - 12, centerY);
    ctx.lineTo(canvas.width - 20, centerY + 4);

    ctx.moveTo(centerX, canvas.height - 12);
    ctx.lineTo(centerX, 12);
    ctx.lineTo(centerX - 4, 20);
    ctx.moveTo(centerX, 12);
    ctx.lineTo(centerX + 4, 20);
    ctx.stroke();

    ctx.fillText("X", canvas.width - 15, centerY + 16);
    ctx.fillText("Y", centerX + 10, 15);
    ctx.fillText("0", centerX + 5, centerY + 15);

    if (Number.isFinite(r) && r > 0) {
        for (const fraction of [-1, -0.5, 0.5, 1]) {
            const offset = fraction * r * pixelsPerUnit;
            const label = String(Number((fraction * r).toPrecision(6)));

            ctx.beginPath();
            ctx.moveTo(centerX + offset, centerY - 4);
            ctx.lineTo(centerX + offset, centerY + 4);
            ctx.moveTo(centerX - 4, centerY - offset);
            ctx.lineTo(centerX + 4, centerY - offset);
            ctx.stroke();

            ctx.fillText(label, centerX + offset - 8, centerY + 18);
            ctx.fillText(label, centerX + 8, centerY - offset + 4);
        }
    }
}

function getRadius() {
    const selected = radiusInputs.find(input => input.checked);
    return selected ? Number(selected.value) : NaN;
}

function getX() {
    return xInput.value === "" ? NaN : Number(xInput.value);
}

function getY() {
    const text = yInput.value.trim().replace(",", ".");
    return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) ? Number(text) : NaN;
}

function drawGraph() {
    const r = getRadius();
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawArea(r);
    drawAxes(r);

    if (!Number.isFinite(r) || r <= 0) {
        return;
    }

    const scale = pixelsPerUnit;

    for (const result of results) {
        if (Number(result.r) !== r) {
            continue;
        }

        const pixelX = centerX + result.x * scale;
        const pixelY = centerY - result.y * scale;

        ctx.fillStyle = result.hit ? "#14663c" : "#b42318";
        ctx.beginPath();
        ctx.arc(pixelX, pixelY, 4, 0, Math.PI * 2);
        ctx.fill();
    }
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitPoint(getX(), getY(), getRadius());
});

radiusInputs.forEach(input => {
    input.addEventListener("change", () => {
        if (input.checked) {
            radiusInputs.forEach(other => {
                if (other !== input) {
                    other.checked = false;
                }
            });
        }
        drawGraph();
    });
});

canvas.addEventListener("click", (event) => {
    const r = getRadius();

    if (!Number.isFinite(r) || r <= 0) {
        showMessage("Сначала введите положительный радиус R.", true);
        return;
    }

    const rect = canvas.getBoundingClientRect();
    const pixelX = (event.clientX - rect.left - canvas.clientLeft) *
        canvas.width / canvas.clientWidth;
    const pixelY = (event.clientY - rect.top - canvas.clientTop) *
        canvas.height / canvas.clientHeight;
    const x = Number(((pixelX - centerX) / pixelsPerUnit).toFixed(3));
    const y = Number(((centerY - pixelY) / pixelsPerUnit).toFixed(3));

    submitPoint(x, y, r);
});

drawGraph();
loadResults();
