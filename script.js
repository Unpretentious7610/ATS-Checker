const resumeText = document.getElementById('resumeText');
const resumeFileInput = document.getElementById('resumeFile');
const fileStatus = document.getElementById('fileStatus');
const keywordsInput = document.getElementById('keywords');
const checkButton = document.getElementById('checkButton');
const resultSection = document.getElementById('result');
const scoreValue = document.getElementById('scoreValue');
const scoreDetails = document.getElementById('scoreDetails');

const pdfjsLib = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
if (pdfjsLib) {
  pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.16.105/pdf.worker.min.js';
}

function normalizeText(text) {
  return text.toLowerCase().replace(/[\n\r]+/g, ' ').replace(/[^a-z0-9 ]+/g, ' ');
}

function calculateAtsScore(text, keywords) {
  const normalized = normalizeText(text);
  const loweredText = text.toLowerCase();
  const words = normalized.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const sections = ['experience', 'education', 'skills', 'projects', 'summary', 'certifications'];
  const foundSections = sections.filter((section) => normalized.includes(section)).length;

  const keywordMatches = keywords.reduce((count, keyword) => {
    const phrase = keyword.trim().toLowerCase();
    return phrase && normalized.includes(phrase) ? count + 1 : count;
  }, 0);

  const wordScore = Math.min(20, Math.max(0, (wordCount / 100) * 10));
  const sectionScore = (foundSections / sections.length) * 30;
  const keywordScore = Math.min(30, (keywordMatches / Math.max(1, keywords.length)) * 30);
  const formattingScore = loweredText.includes('-') || loweredText.includes('•') ? 20 : 12;

  const totalScore = Math.round(wordScore + sectionScore + keywordScore + formattingScore);

  return {
    totalScore: Math.min(100, totalScore),
    breakdown: {
      wordCount,
      foundSections,
      sectionScore: Math.round(sectionScore),
      keywordMatches,
      keywordScore: Math.round(keywordScore),
      formattingScore,
    },
  };
}

async function extractTextFromPdf(file) {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  let pagesText = '';

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageText = content.items.map((item) => item.str).join(' ');
    pagesText += ` ${pageText}`;
  }

  return pagesText.trim();
}

resumeFileInput.addEventListener('change', async () => {
  const file = resumeFileInput.files[0];
  if (!file) {
    fileStatus.textContent = 'Koi file select nahi hui.';
    return;
  }

  if (file.type !== 'application/pdf') {
    alert('Please select a PDF file.');
    resumeFileInput.value = '';
    fileStatus.textContent = 'Koi file select nahi hui.';
    return;
  }

  if (!pdfjsLib) {
    alert('PDF reading library load nahi hui. Internet connection check karein, ya resume text manually paste karein.');
    fileStatus.textContent = 'PDF library load nahi hui.';
    return;
  }

  fileStatus.textContent = 'PDF loading...';
  try {
    const text = await extractTextFromPdf(file);
    resumeText.value = text;
    fileStatus.textContent = `PDF loaded: ${file.name}`;
  } catch (error) {
    console.error(error);
    fileStatus.textContent = 'PDF load failed.';
    alert('PDF padhna mein error aaya.');
  }
});

checkButton.addEventListener('click', () => {
  const text = resumeText.value.trim();
  const keywords = keywordsInput.value.split(',').map((kw) => kw.trim()).filter(Boolean);

  if (!text) {
    alert('Resume ka text paste karein ya PDF upload karein.');
    return;
  }

  const { totalScore, breakdown } = calculateAtsScore(text, keywords);
  scoreValue.textContent = `${totalScore}%`;
  scoreDetails.innerHTML = `
    <li>Word count: ${breakdown.wordCount}</li>
    <li>Relevant sections found: ${breakdown.foundSections} / 6</li>
    <li>Keyword matches: ${breakdown.keywordMatches} / ${keywords.length || 1}</li>
    <li>Formatting score: ${breakdown.formattingScore}</li>
  `;

  resultSection.classList.remove('hidden');
});
