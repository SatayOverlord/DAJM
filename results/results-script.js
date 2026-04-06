const resultsDataUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSfhX0Vdr_TaZqGX2pedGX1ZQyA3wBpunq1QF6E4F2ffHN8GTz1PxqXt8pRgBteJw25i8T0EhY5YS5p/pub?gid=2125972032&single=true&output=csv';

function parseCsv(text) {
    const lines = text.trim().split('\n');
    const headers = lines.shift().split(',').map(h => h.trim());
    return lines.map(line => {
        const values = line.split(',').map(v => v.trim());
        return headers.reduce((obj, key, index) => {
            obj[key] = values[index] || '';
            return obj;
        }, {});
    });
}

function renderResults(data) {
    const container = document.getElementById('results-container');
    if (!container) return;

    if (!data || data.length === 0) {
        container.innerHTML = '<p>Ingen resultatinformation hittades.</p>';
        return;
    }

    const headers = Object.keys(data[0]);

    const pointsColumn = headers.find(h =>
        /poängs/i.test(h)
    );

    if (pointsColumn) {
        data.sort((a, b) => {
            const aPoints = parseFloat(a[pointsColumn]) || 0;
            const bPoints = parseFloat(b[pointsColumn]) || 0;
            return bPoints - aPoints;
        });
    }

    const rows = data.map((item, index) => `
        <tr>
            <td><strong>${index + 1}</strong></td>
            ${headers.map(header => `<td>${item[header] || ''}</td>`).join('')}
        </tr>
    `).join('');

    const tableHtml = `
        <table class="results-table">
            <thead>
                <tr>
                    <th>Placering</th>
                    ${headers.map(header => `<th>${header}</th>`).join('')}
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;

    container.innerHTML = tableHtml;
}

function loadResults() {
    fetch(resultsDataUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('Kunde inte hämta resultatdata');
            }
            return response.text();
        })
        .then(text => {
            const data = parseCsv(text);
            renderResults(data);
        })
        .catch(error => {
            const container = document.getElementById('results-container');
            if (container) {
                container.innerHTML = `<p>Kunde inte hämta resultat: ${error.message}</p>`;
            }
        });
}

document.addEventListener('DOMContentLoaded', loadResults);
