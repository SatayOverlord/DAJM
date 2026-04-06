// Enkel interaktivitet för DAJM-medlemsportalen
// Sätt baseUrl till din Google Sheets bas-URL.
// Ange sedan gid för varje sheet.
// Exempel: https://docs.google.com/spreadsheets/d/SHEET_ID/export?format=csv
const baseUrl = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vQ13tIV2IOAzoYufhkTdx5GY63-M8FQbr77L2m4yyfZzIGgVDTWAv4hyf4nSUtis_z2iIxCaGxgtaeC/pub?output=csv';
const memberDataUrl = `${baseUrl}&gid=0`;
const newsDataUrl = `${baseUrl}&gid=64573717`;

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

function renderMembers(members) {
    const list = document.getElementById('member-list');
    if (!list) return;

    if (!members || members.length === 0) {
        list.innerHTML = '<p>Ingen medlemsinformation hittades.</p>';
        return;
    }

    const rows = members.map(member => `
        <tr>
            <td>${member.Namn || member.Name || ''}</td>
            <td>${member.Titel || member.Title || ''}</td>
            <td>${member.Roll || member.Role || ''}</td>
        </tr>
    `).join('');

    list.innerHTML = `
        <table class="member-table">
            <thead>
                <tr>
                    <th>Namn</th>
                    <th>Titel</th>
                    <th>Roll</th>
                </tr>
            </thead>
            <tbody>${rows}</tbody>
        </table>
    `;
}

function parseDate(value) {
    const normalized = value.replace(/\./g, '-').replace(/\s+/g, ' ').trim();
    const date = new Date(normalized);
    return isNaN(date.getTime()) ? null : date;
}

function renderNews(newsItems) {
    const container = document.getElementById('news-cards');
    if (!container) return;

    if (!newsItems || newsItems.length === 0) {
        container.innerHTML = '<p>Ingen nyhetsinformation hittades.</p>';
        return;
    }

    const rows = newsItems
        .map(item => ({
            date: parseDate(item.Datum || item.Date || ''),
            info: item.Information || item.Info || ''
        }))
        .filter(item => item.date !== null)
        .sort((a, b) => a.date - b.date)
        .map(item => `
            <article class="news-card">
                <time datetime="${item.date.toISOString().split('T')[0]}">${item.date.toLocaleDateString('sv-SE')}</time>
                <p>${item.info}</p>
            </article>
        `).join('');

    container.innerHTML = rows;
}

function fetchCsv(url) {
    return fetch(url)
        .then(response => {
            if (!response.ok) {
                throw new Error('Kunde inte hämta CSV-data');
            }
            return response.text();
        })
        .then(parseCsv);
}

function loadMembers() {
    fetchCsv(memberDataUrl)
        .then(renderMembers)
        .catch(() => {
            const list = document.getElementById('member-list');
            if (list) {
                list.innerHTML = '<p>Kunde inte hämta medlemsdata. Kontrollera URL eller åtkomst till Google Sheet.</p>';
            }
        });
}

function loadNews() {
    if (!newsDataUrl) {
        const container = document.getElementById('news-cards');
        if (container) {
            container.innerHTML = '<p>Ingen nyhetskälla är angiven. Ange newsDataUrl i script.js.</p>';
        }
        return;
    }

    fetchCsv(newsDataUrl)
        .then(renderNews)
        .catch(() => {
            const container = document.getElementById('news-cards');
            if (container) {
                container.innerHTML = '<p>Kunde inte hämta nyheter. Kontrollera URL eller åtkomst till Google Sheet.</p>';
            }
        });
}

function loadAll() {
    loadMembers();
    loadNews();
}

document.addEventListener('DOMContentLoaded', loadAll);