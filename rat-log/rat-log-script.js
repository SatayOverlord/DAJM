const ratLogUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ13tIV2IOAzoYufhkTdx5GY63-M8FQbr77L2m4yyfZzIGgVDTWAv4hyf4nSUtis_z2iIxCaGxgtaeC/pub?output=csv&gid=1551907906';

// This page is for Football World Cup standings and match result data.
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

function renderLog(data) {
    console.log('Rendering results with data:', data);
    const container = document.getElementById('results-container');
    if (!container) return;

    if (!data || data.length === 0) {
        container.innerHTML = '<p>Ingen resultatinformation hittades.</p>';
        return;
    }

    const availableHeaders = Object.keys(data[0]);
    console.log(availableHeaders);
    const headerMap = availableHeaders.reduce((map, header) => {
        map[header.toLowerCase()] = header;
        return map;
    }, {});
    console.log(headerMap);

    const nameColumn = headerMap['namn'];
    const dateColumn = headerMap['datum'];
    const mapColumn = headerMap['karta'];

    const columns = [
        dateColumn ? { key: dateColumn, label: 'Datum' } : null,
        nameColumn ? { key: nameColumn, label: 'Namn' } : null,
        mapColumn ? { key: mapColumn, label: 'Karta' } : null
    ].filter(Boolean);

    console.log(columns);


    if (columns.length === 1) {
        container.innerHTML = '<p>Ingen resultatinformation hittades.</p>';
        return;
    }

    const rows = data.map((item) => `
        <tr>
            ${columns.map(col => `<td>${item[col.key] || ''}</td>`).join('')}
        </tr>
    `).join('');

    const tableHtml = `
        <table class="results-table">
            <thead>
                <tr>
                    ${columns.map(col => `<th>${col.label}</th>`).join('')}
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;

    container.innerHTML = tableHtml;
}

function loadRatLog() {
    fetch(ratLogUrl)
        .then(response => {
            if (!response.ok) {
                throw new Error('Kunde inte hämta resultatdata');
            }
            return response.text();
        })
        .then(text => {
            const data = parseCsv(text);
            renderLog(data);
        })
        .catch(error => {
            const container = document.getElementById('results-container');
            if (container) {
                container.innerHTML = `<p>Kunde inte hämta resultat: ${error.message}</p>`;
            }
        });
}

document.addEventListener('DOMContentLoaded', loadRatLog);
