const params = new URLSearchParams(location.search);
const season = params.get('season') || '';
const eventIndex = Number(params.get('event'));
const backLink = document.getElementById('eventBack');
const title = document.getElementById('eventTitle');
const seasonLabel = document.getElementById('eventSeason');
const status = document.getElementById('eventStatus');

function showError(message) {
  status.textContent = message;
  status.hidden = false;
  document.getElementById('eventDetail').hidden = true;
}

function normalize2025(card) {
  const date = card.querySelector('.event-date');
  const description = date?.nextElementSibling;
  const result = { date: date?.textContent.replace(/\s*\|\s*$/, '').trim() || '', descriptions: [] };
  const paragraphs = [...card.querySelectorAll('.event-body > p:not(.event-date)')];
  let first = true;
  paragraphs.forEach(paragraph => {
    let text = paragraph.textContent.trim();
    if (first && description === paragraph) {
      const match = text.match(/^([А-ЯЁ]{2,3})\s*\|\s*(?:(\d{1,2}:\d{2}(?:\s*[-–]\s*\d{1,2}:\d{2})?)\s*)?/);
      if (match) {
        result.date = [result.date, match[1], match[2]].filter(Boolean).join(' · ');
        text = text.slice(match[0].length).trim();
      }
    }
    first = false;
    if (text) result.descriptions.push(text);
  });
  return result;
}

async function loadEvent() {
  if (!/^20\d{2}$/.test(season) || !Number.isInteger(eventIndex) || eventIndex < 0) {
    showError('Некорректная ссылка на событие. Вернитесь в архив и выберите карточку.');
    return;
  }

  backLink.href = `archive.html#${season}`;
  const response = await fetch('archive.html');
  if (!response.ok) throw new Error(`Архив: HTTP ${response.status}`);
  const source = new DOMParser().parseFromString(await response.text(), 'text/html');
  const seasonSection = source.getElementById(season);
  const card = seasonSection?.querySelectorAll('.event-card')[eventIndex];
  const heading = card?.querySelector('h3')?.textContent.trim();
  if (!card || !heading) {
    showError('Это событие не найдено. Вернитесь в архив и выберите другую карточку.');
    return;
  }

  const date = card.querySelector('.event-date')?.textContent.trim() || '';
  const descriptions = [...card.querySelectorAll('.event-body > p:not(.event-date)')].map(p => p.textContent.trim()).filter(Boolean);
  const normalized = season === '2025' ? normalize2025(card) : { date, descriptions };
  const image = card.querySelector('img');
  const age = card.querySelector('.age')?.textContent.trim() || '';
  const official = card.querySelector('h3 a[href^="http"], .event-body > a.text-link[href^="http"]')?.getAttribute('href') || '';

  title.textContent = heading;
  document.title = `${heading} — Летний театр`;
  seasonLabel.textContent = `Архив · сезон ${season}`;
  document.getElementById('eventDate').textContent = normalized.date;
  document.getElementById('eventDate').hidden = !normalized.date;
  const ageElement = document.getElementById('eventAge');
  ageElement.textContent = age;
  ageElement.hidden = !age;

  const media = document.getElementById('eventMedia');
  const detail = document.getElementById('eventDetail');
  if (image) {
    const photo = document.getElementById('eventImage');
    photo.src = image.getAttribute('src');
    photo.alt = image.getAttribute('alt') || `Афиша: ${heading}`;
    media.hidden = false;
    detail.classList.add('has-media');
  }

  const description = document.getElementById('eventDescription');
  normalized.descriptions.forEach(text => {
    const paragraph = document.createElement('p');
    paragraph.textContent = text;
    description.appendChild(paragraph);
  });
  description.hidden = !normalized.descriptions.length;

  const officialLink = document.getElementById('eventOfficial');
  if (official) {
    officialLink.href = official;
    officialLink.hidden = false;
  }
  status.hidden = true;
  detail.hidden = false;
}

loadEvent().catch(() => showError('Не удалось загрузить описание события. Проверьте соединение и откройте ссылку ещё раз.'));
