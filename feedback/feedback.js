// Feedback page. Builds an email or a copyable note from the answers. Nothing is stored or sent from here.
const PROJECTS = {
  upstream: { name: 'Upstream', what: 'checks if a raise or offer is legal on the day it starts', field: 'payroll or HR',
    real: 'Do pay mistakes like this happen at your company, or at your customers?' },
  creditdesk: { name: 'CreditDesk', what: 'shows if an AI feature still makes money, and who pays more when its price goes up', field: 'pricing or billing',
    real: 'Is this a real problem at your company, or for your customers?' },
  batchlens: { name: 'BatchLens', what: 'shows only the problems in a pharma batch record, and why they happened', field: 'pharma quality',
    real: 'Is slow batch review a real problem at your company, or for your customers?' },
};
const QUESTIONS = [
  ['clear', () => 'Did you understand what it does?', ['Yes, straight away', 'Yes, after some clicking', 'Not really']],
  ['real', p => p.real, ['Yes, often', 'Sometimes', 'No', 'I do not know']],
  ['use', () => 'Would your team or your customers use something like this?', ['Yes, as it is', 'Yes, if something changed', 'No, we have this already', 'No, not useful']],
];
const $ = id => document.getElementById(id);
const form = $('f');
const email = window.PROFILE.email;
const asked = new URLSearchParams(location.search).get('p');
let key = Object.hasOwn(PROJECTS, asked) ? asked : 'upstream';
const chosen = {};
const radio = (name, value, label, on) => `<label><input type="radio" name="${name}" value="${value}"${on ? ' checked' : ''}>${label}</label>`;
const isOpen = () => form.elements.mode.value === 'open';

function draw() {
  const p = PROJECTS[key];
  $('lead').textContent = `${p.name} ${p.what}. It is a portfolio project, and I do not work in ${p.field}. If you do, two minutes of your time would teach me a lot.`;
  $('demo').href = `https://virajsangale10.github.io/${key}/`;
  $('quick').hidden = isOpen();
  $('quick').innerHTML = QUESTIONS.map(([id, ask, options]) =>
    `<fieldset><legend>${ask(p)}</legend><div class="pick">${options.map(o => radio(id, o, o, chosen[id] === o)).join('')}</div></fieldset>`).join('');
  $('wordsq').textContent = isOpen() ? 'What do you think of it?' : 'What is wrong or missing?';
}

function answers() {
  const p = PROJECTS[key];
  const quick = isOpen() ? [] : QUESTIONS.filter(([id]) => chosen[id]).map(([id, ask]) => `${ask(p)}\n${chosen[id]}`);
  const words = $('words').value.trim();
  if (!quick.length && !words) return '';
  const who = [$('name').value.trim(), $('org').value.trim()].filter(Boolean).join(', ');
  return [...quick, words && `${$('wordsq').textContent}\n${words}`, $('talk').checked && 'I am open to a 15-minute call.', who && `From: ${who}`].filter(Boolean).join('\n\n');
}

const say = text => { $('said').textContent = text; };
const NEED = 'Pick an answer or write a line first.';

$('projects').innerHTML = Object.entries(PROJECTS).map(([k, p]) => radio('p', k, p.name, k === key)).join('');
form.addEventListener('change', e => {
  const { name, value, type } = e.target;
  if (name === 'p') { key = value; draw(); }
  else if (name === 'mode') draw();
  else if (type === 'radio') chosen[name] = value;
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const body = answers();
  if (!body) return say(NEED);
  location.href = `mailto:${email}?subject=${encodeURIComponent('Feedback on ' + PROJECTS[key].name)}&body=${encodeURIComponent(body)}`;
  say(`If no email app opened, press "Copy my answers" and send them to ${email}.`);
});
$('copy').addEventListener('click', async () => {
  const body = answers();
  if (!body) return say(NEED);
  try {
    await navigator.clipboard.writeText(`Feedback on ${PROJECTS[key].name}\n\n${body}`);
    say(`Copied. Paste it into a reply to my email, or send it to ${email}.`);
  } catch {
    say('Your browser did not allow copying. Use "Send by email" instead.');
  }
});
draw();
