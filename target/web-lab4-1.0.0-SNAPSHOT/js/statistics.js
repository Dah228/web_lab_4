"use strict";

const totalCount = document.getElementById("total-count");
const hitCount = document.getElementById("hit-count");
const missCount = document.getElementById("miss-count");
const hitPercentage = document.getElementById("hit-percentage");
const refreshButton = document.getElementById("refresh-statistics");
const message = document.getElementById("statistics-message");

function showMessage(text = "", error = false) {
    message.textContent = text;
    message.classList.toggle("error", error);
}

async function loadStatistics() {
    refreshButton.disabled = true;
    showMessage("Загрузка статистики…");

    try {
        const response = await fetch(refreshButton.dataset.url || "./api/statistics", { cache: "no-store" });

        if (!response.ok) {
            throw new Error("Ошибка сервера: HTTP " + response.status);
        }

        const data = await response.json();
        const { total, hits, misses } = data;

        if (![total, hits, misses].every(value =>
            Number.isInteger(value) && value >= 0
        ) || hits + misses !== total) {
            throw new Error("Некорректные данные статистики.");
        }

        totalCount.textContent = total;
        hitCount.textContent = hits;
        missCount.textContent = misses;
        hitPercentage.textContent = total === 0
            ? "0%"
            : (hits / total * 100).toFixed(1) + "%";

        showMessage();
    } catch (error) {
        showMessage("Не удалось загрузить статистику. " + error.message, true);
    } finally {
        refreshButton.disabled = false;
    }
}

refreshButton.addEventListener("click", loadStatistics);
loadStatistics();
