/* ===== Winarty Grammar Tester — 100% client-side ===== */
'use strict';

const textInput = document.getElementById('text-input');
const checkBtn = document.getElementById('check-btn');
const clearBtn = document.getElementById('clear-btn');
const sampleBtn = document.getElementById('sample-btn');
const summaryBox = document.getElementById('summary-box');
const summaryValue = document.getElementById('summary-value');
const summaryLabel = document.getElementById('summary-label');
const issueList = document.getElementById('issue-list');

const MAX_ISSUES_PER_TYPE = 10;
const MAX_TOTAL_ISSUES = 50;

const SAMPLE_TEXT = `The report was written by the team last quarter. The results are being reviewed by management right now.  We noticed  the same error in every draft.

This is a test. this sentence starts with a lowercase letter!! And it has repeated punctuation??? Also the word the the appears twice in a row.`;

function pushIssue(issues, type, label, message, hint) {
  if (issues.length >= MAX_TOTAL_ISSUES) return;
  issues.push({ type, label, message, hint });
}

function findPassiveVoice(text) {
  const issues = [];
  // Approximation: a form of "be" followed by a word ending in -ed/-en or common participles.
  const regex = /\b(?:is|are|was|were|be|been|being|gets|got)\s+([a-zA-Z]+(?:ed|en)|written|made|given|taken|done|seen|known|shown|broken|chosen|driven|eaten|fallen|forgotten|hidden|ridden|spoken|stolen|sworn|thrown|woken|woven|built|sent|bent|spent|kept|left|felt|held|sold|told|paid|said)\b/gi;
  let match;
  while ((match = regex.exec(text)) !== null && issues.length < MAX_ISSUES_PER_TYPE) {
    const start = Math.max(0, match.index - 30);
    const end = Math.min(text.length, match.index + match[0].length + 30);
    const snippet = text.slice(start, end).replace(/\s+/g, ' ').trim();
    pushIssue(issues, 'Passive voice', 'Passive', `Possible passive construction: <code>${escapeHtml(match[0])}</code>`,
      `…${escapeHtml(snippet)}… — try rewriting with an active subject: "${escapeHtml(match[1]) === '' ? '' : 'The team wrote the report'}"`);
  }
  return issues;
}

function findDoubleSpaces(text) {
  const issues = [];
  const regex = /[^\S\n]{2,}/g; // spaces/tabs, but not newlines
  let match;
  while ((match = regex.exec(text)) !== null && issues.length < MAX_ISSUES_PER_TYPE) {
    const count = match[0].length;
    pushIssue(issues, 'Spacing', 'Double space', `Found ${count} consecutive spaces.`,
      'Use a single space between words — double spaces are usually accidental.');
  }
  return issues;
}

function findRepeatedWords(text) {
  const issues = [];
  const regex = /\b([a-zA-Z']+)\s+\1\b/gi;
  let match;
  while ((match = regex.exec(text)) !== null && issues.length < MAX_ISSUES_PER_TYPE) {
    pushIssue(issues, 'Repeated word', 'Repeat', `The word <code>${escapeHtml(match[1])}</code> appears twice in a row.`,
      'Likely a typo — remove the duplicate word.');
  }
  return issues;
}

function findRepeatedPunctuation(text) {
  const issues = [];
  // Flag !!, ??, .., ,, etc., but allow ellipsis "..." and closing quotes/parens.
  const regex = /([!?])\1+|([.,;:])\2(?=\s|$)/g;
  let match;
  while ((match = regex.exec(text)) !== null && issues.length < MAX_ISSUES_PER_TYPE) {
    pushIssue(issues, 'Punctuation', 'Punctuation', `Repeated punctuation: <code>${escapeHtml(match[0])}</code>`,
      'Check whether this was intentional (e.g., an ellipsis or stylistic emphasis).');
  }
  return issues;
}

function findLowercaseSentences(text) {
  const issues = [];
  const regex = /(?:^|[.!?]\s+)([a-z])/g;
  let match;
  while ((match = regex.exec(text)) !== null && issues.length < MAX_ISSUES_PER_TYPE) {
    const wordMatch = text.slice(match.index + match[0].length - 1).match(/^[a-zA-Z']+/);
    const word = wordMatch ? wordMatch[0] : match[1];
    pushIssue(issues, 'Capitalization', 'Lowercase', `Sentence appears to start with a lowercase letter: <code>${escapeHtml(word)}</code>`,
      'Sentences usually start with a capital letter.');
  }
  return issues;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function analyze() {
  const text = textInput.value;
  if (!text.trim()) {
    summaryBox.classList.remove('has-issues');
    summaryValue.textContent = '—';
    summaryLabel.textContent = 'Type or paste some text first';
    issueList.innerHTML = '';
    return;
  }

  const issues = [
    ...findPassiveVoice(text),
    ...findDoubleSpaces(text),
    ...findRepeatedWords(text),
    ...findRepeatedPunctuation(text),
    ...findLowercaseSentences(text),
  ];

  summaryBox.classList.toggle('has-issues', issues.length > 0);
  summaryValue.textContent = issues.length === 0 ? 'No issues found' : `${issues.length} issue${issues.length === 1 ? '' : 's'} found`;
  summaryLabel.textContent = issues.length === 0
    ? 'Your text looks clean — nice work!'
    : 'Review the suggestions below';

  issueList.innerHTML = issues.map(issue => `
    <li class="issue-item">
      <span class="issue-type">${issue.type}</span>
      <div class="issue-text">${issue.message}<span class="issue-hint">${issue.hint}</span></div>
    </li>
  `).join('');
}

checkBtn.addEventListener('click', analyze);

clearBtn.addEventListener('click', () => {
  textInput.value = '';
  textInput.focus();
  summaryBox.classList.remove('has-issues');
  summaryValue.textContent = '—';
  summaryLabel.textContent = 'Press “Check Text” to analyze your writing';
  issueList.innerHTML = '';
});

sampleBtn.addEventListener('click', () => {
  textInput.value = SAMPLE_TEXT;
  textInput.focus();
  analyze();
});
