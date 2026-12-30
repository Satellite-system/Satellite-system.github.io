{
const $ = s => document.querySelector(s);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Cartoon portrait: eyes and head follow the pointer ---------- */
const icons = [ // pixel icons floating round the portrait: x, y in SVG units
  { x: 22, y: 44, m: ['1.....', '11....', '111...', '1111..', '11111.', '111111', '111...', '1..1..', '...1..'] }, // cursor
  { x: 412, y: 40, m: ['...11', '..11.', '.11..', '11111', '..11.', '.11..', '11...'] },                          // bolt
  { x: 398, y: 226, m: ['..1...1..', '.1.....1.', '1.......1', '.1.....1.', '..1...1..'] },                        // code
];
$('#icons').innerHTML = icons.map(s => '<g>' + s.m.map((row, y) => [...row].map((c, x) => c === '1' ? `<rect x="${s.x + x * 9}" y="${s.y + y * 9}" width="8" height="8"/>` : '').join('')).join('') + '</g>').join('');
if (!still) addEventListener('pointermove', e => {
  const r = $('#portrait').getBoundingClientRect();
  const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * .39, l = Math.hypot(dx, dy) || 1, k = Math.min(1, l / 160);
  $('#pupils').style.transform = `translate(${dx / l * k * 6}px,${dy / l * k * 7}px)`;
  $('#head').style.transform = `translate(${dx / l * k * 4}px,${dy / l * k * 3}px)`;
}, { passive: true });

/* ---------- Ask my résumé: TF-IDF over résumé passages ---------- */
// name, map x, map y, answer, extra words that should also match
const docs = [
  ['RAG pipeline', 420, 60, 'At Accenture I orchestrated a retrieval-augmented generation pipeline using LangChain and vector databases on a native LLM, for secure semantic search over proprietary data.', 'ai ai ai ml genai artificial intelligence rag llm search embeddings langchain machine learning'],
  ['Chatbots', 470, 130, 'At vInnovate Technology I architected and deployed intelligent chatbots using Rasa, GPT and Google Dialogflow.', 'ai bot assistant conversational openai nlp chatbot gemini'],
  ['AI tools', 340, 120, 'I work with the Google Gemini API, OpenAI GPT, LangChain, Rasa and Google Dialogflow.', 'ai ml llm artificial intelligence model stack'],
  ['Performance', 95, 95, 'I built backend solutions in Node.js and Python FastAPI that improved system performance by an estimated 54%.', 'speed fast faster latency optimize optimise optimization scale slow backend query'],
  ['Microservices', 60, 175, 'I architected backend microservices handling more than 50,000 requests a day.', 'scale traffic load backend architecture server api high volume 50k'],
  ['ETL pipelines', 165, 225, 'I engineered high-volume ETL pipelines on Google Cloud Dataflow with 100% data consistency.', 'data engineering gcp cloud big etl'],
  ['Accenture', 90, 330, 'I have over 3 years of experience, and have been an Application Development Analyst at Accenture in Indore since July 2023.', 'current job work now company employer role experience years enterprise'],
  ['vInnovate', 60, 410, 'I was a Product Engineer at vInnovate Technology, working remotely from October 2022 to July 2023, building production MERN applications with Redux and Redis.', 'job company startup experience previous mern remote role'],
  ['Mobile apps', 450, 330, 'At PinchApp.in I developed a React Native app for Android and iOS, integrating Stripe, Google Calendar and Cloud Storage.', 'mobile ios android phone app payments intern internship native cross platform'],
  ['Sales impact', 190, 480, 'My technical demos at vInnovate converted leads into clients, contributing to a 12% increase in annual sales revenue.', 'business revenue clients growth money impact communication presentation customer'],
  ['Frontend', 500, 400, 'On the frontend I use React, Angular, React Native, Ionic, Tailwind CSS, HTML5 and CSS3.', 'ui web interface javascript skills stack framework redux mern mean'],
  ['Backend', 440, 470, 'On the backend I use Node.js, Express, Python, Java, C++ and REST APIs, across the MERN and MEAN stacks.', 'server languages skills stack api fastapi programming'],
  ['Databases', 320, 520, 'I work with MongoDB, MySQL, PostgreSQL, Firebase and vector databases.', 'database sql nosql storage db skills postgres mongo'],
  ['Cloud', 520, 240, 'I use AWS, Google Cloud, Docker, Git, Bitbucket and CI/CD pipelines.', 'devops deploy deployment hosting infrastructure gcp skills kubernetes'],
  ['Education', 215, 390, 'I have a B.Tech in IT from Madhav Institute of Technology & Science, Gwalior, completed in April 2023 with a GPA of 8.5 out of 10.', 'degree college university study studied graduate graduated school qualification'],
  ['SAP', 330, 440, 'I have worked with SAP ABAP and SAP BODS.', 'enterprise erp'],
  ['Location', 210, 60, 'I am based in Indore, Madhya Pradesh, and two of my three roles so far were fully remote.', 'where live based city country india relocate timezone remote'],
  ['Contact', 545, 520, 'Email is best: adarshurmaliya@gmail.com. I am also on LinkedIn.', 'hire hiring reach email call available talk message'],
].map(([name, x, y, text, more]) => ({ name, x, y, text, words: tokens(`${name} ${text} ${more}`) }));
function tokens(s) {
  const stop = ' a an the i he she they his her their my me you your is are was were be been has have had do does did can could would will with of on in to for from at and or any anything ever what which who how when it this that as by about tell know use used work worked built shipped good s ';
  return s.toLowerCase().replace(/node\.js/g, 'node').replace(/c\+\+/g, 'cpp').replace(/ci\/cd/g, 'cicd').split(/[^a-z0-9%]+/)
    .filter(w => w && !stop.includes(` ${w} `)).map(w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/s$/, '') : w);
}
const idf = w => { const n = docs.filter(d => d.words.includes(w)).length; return n ? Math.log(1 + docs.length / n) : 0; };
function search(q) {
  const qs = [...new Set(tokens(q))];
  return docs.map(d => ({ d, s: qs.reduce((t, w) => t + (d.words.includes(w) ? idf(w) * (1 + Math.min(2, d.words.filter(x => x === w).length) * .3) : 0), 0) }))
    .filter(r => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 3);
}
const YOU = { x: 300, y: 285 };
function ask(q) {
  const hits = search(q), a = $('#answer'); a.replaceChildren();
  const p = document.createElement('p'), more = document.createElement('small');
  if (hits.length) {
    p.textContent = hits[0].d.text;
    more.textContent = hits.length > 1 ? 'Also close: ' + hits.slice(1).map(h => h.d.name).join(' and ') + '.' : 'That was the only match.';
  } else {
    p.textContent = 'My résumé doesn’t cover that. Try other words, or email me at adarshurmaliya@gmail.com.';
  }
  a.append(p, more);
  $('#map').innerHTML = hits.map(h => `<line x1="${YOU.x}" y1="${YOU.y}" x2="${h.d.x}" y2="${h.d.y}"/>`).join('') +
    docs.map(d => { const i = hits.findIndex(h => h.d === d);
      return `<g class="${i < 0 ? '' : 'hit'}" style="--s:${2 - i * .3}"><rect x="${d.x - 8}" y="${d.y - 8}" width="16" height="16"/><text x="${d.x}" y="${d.y + 34}" text-anchor="middle">${d.name}</text></g>`; }).join('') +
    `<g class="you"><rect x="${YOU.x - 14}" y="${YOU.y - 14}" width="28" height="28"/><text x="${YOU.x}" y="${YOU.y + 38}" text-anchor="middle">Your question</text></g>`;
}
$('#askform').onsubmit = e => { e.preventDefault(); if ($('#q').value.trim()) ask($('#q').value); };
$('#chips').innerHTML = ['Can he build mobile apps?', 'Which databases does he know?', 'Where is he based?', 'What did he study?'].map(t => `<button type="button">${t}</button>`).join('');
$('#chips').onclick = e => { if (e.target.matches('button')) { $('#q').value = e.target.textContent; ask($('#q').value); } };
ask($('#q').value);

/* ---------- 50k requests a day = one every 1.728 s ---------- */
const beat = $('#beat'); beat.innerHTML = '<i></i>'.repeat(36);
let n = 14; const tick = () => { [...beat.children].forEach((c, i) => c.className = i < n ? 'on' : i === n ? 'now' : ''); n = (n + 1) % 36; };
tick(); if (!still) setInterval(tick, 86400 / 50000 * 1000);

/* ---------- Projects ---------- */
const R = '#6f2c3a', K = '#211c1f', Y = '#e3cb98', B = '#eee5e2', G = 'https://github.com/Satellite-system/';
const r = (x, y, w, h, f, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" rx="${rx}"/>`;
const projects = [
  { t: 'Trackly', wide: 1, d: 'Daily habits and expenses in one tracker. Next.js and TypeScript, with Google Genkit for AI.', live: 'https://trackly-daily-habits-expense-tracke.vercel.app', code: 'Trackly---Daily-Habits---Expense-Tracker', bg: R,
    art: () => Array.from({ length: 91 }, (_, i) => { const x = i / 7 | 0, y = i % 7, v = (x * 5 + y * 3 + x * y) % 7; return `<g${v > 4 ? ' class="up"' : ''}>${r(48 + x * 40, 22 + y * 38, 32, 30, v > 4 ? Y : v > 1 ? B : '#8d4a57')}</g>`; }).join('') },
  { t: 'Wellvantage', d: 'A responsive gym management site with Google sign-in. React and Firebase.', live: 'https://superb-sunshine-eb4878.netlify.app/', code: 'wellvantage-gym-Managment-Responsive-Website', bg: Y,
    art: () => `<g class="up">${r(-20, 138, 340, 24, K)}${r(62, 60, 34, 180, R, 6)}${r(30, 88, 28, 124, K, 6)}${r(204, 60, 34, 180, R, 6)}${r(242, 88, 28, 124, K, 6)}</g>` },
  { t: 'Glowcart', d: 'A cosmetics shopping app for Android and iOS. React Native and TypeScript.', code: 'Glowcart-Cosmetic-E-Commerce-React-Native-App', bg: B,
    art: () => `<g class="up">${r(70, 34, 160, 330, K, 24)}${r(80, 44, 140, 330, '#fff', 16)}${r(92, 72, 116, 92, Y, 6)}${r(140, 92, 20, 26, R)}${r(134, 116, 32, 38, K)}${r(92, 176, 52, 70, B, 6)}${r(156, 176, 52, 70, B, 6)}${r(92, 260, 116, 26, R, 6)}</g>` },
  { t: 'Crowd management dashboard', wide: 1, d: 'Occupancy analytics behind JWT login, with cached API responses, charts and date filters. React and Recharts.', live: 'https://astounding-pony-4895e0.netlify.app/', code: 'Kloudspot-Crowd-Management', bg: K,
    art: () => { const v = [40, 62, 95, 150, 178, 140, 120, 165, 210, 188, 122, 70, 44]; return v.map((h, i) => `<g${i === 8 ? ' class="up"' : ''}>${r(48 + i * 40, 268 - h, 32, h + 60, i === 8 ? Y : '#a8636f')}</g>`).join(''); } },
  { t: 'File sharing', wide: 1, d: 'Upload a file, get a link, send it by email. Node.js, Express and MongoDB.', code: 'File-Sharing--Web_MERN-project', bg: Y,
    art: () => `<path d="M175 160H425" stroke="${K}" stroke-width="6" stroke-dasharray="14 12"/>${r(70, 70, 130, 170, K, 8)}${r(92, 104, 86, 10, Y)}${r(92, 130, 86, 10, Y)}${r(92, 156, 54, 10, Y)}<g class="up">${r(265, 122, 70, 76, R, 6)}<path d="M300 180v-34m-14 14 14-14 14 14" fill="none" stroke="#fff" stroke-width="6"/></g>${r(400, 100, 150, 110, '#fff', 6)}<path d="m400 104 75 62 75-62" fill="none" stroke="${R}" stroke-width="8"/>` },
  { t: 'Real-time chat', d: 'A multi-user, single-room chat app for Android. Java and XML.', code: 'Multi-user-Real-Time-Chat-Application', bg: R,
    art: () => `${r(28, 44, 170, 56, B, 14)}${r(48, 66, 110, 10, K)}<g class="up">${r(98, 118, 174, 62, Y, 14)}${r(118, 136, 130, 9, K)}${r(118, 153, 80, 9, K)}</g>${r(28, 198, 124, 56, B, 14)}${[0, 1, 2].map(i => r(54 + i * 28, 219, 13, 13, R)).join('')}` },
];
$('#grid').innerHTML = projects.map(p => `<article class="${p.wide ? 'wide' : ''}">
  <svg class="art" style="background:${p.bg}" viewBox="0 0 ${p.wide ? 610 : 300} 300" aria-hidden="true">${p.art()}</svg>
  <h3>${p.t}</h3><p>${p.d}</p>
  <div class="links">${p.live ? `<a href="${p.live}" aria-label="${p.t}, live site">Live site</a>` : ''}<a href="${G}${p.code}" aria-label="${p.t}, code on GitHub">Code</a></div></article>`).join('');

$('#copy').onclick = async e => {
  const b = e.currentTarget;
  try { await navigator.clipboard.writeText('adarshurmaliya@gmail.com'); b.textContent = 'Copied'; } catch { b.textContent = 'Select the address above'; }
  setTimeout(() => b.textContent = 'Copy email', 1800);
};
}
