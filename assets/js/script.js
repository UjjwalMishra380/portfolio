'use strict';

const CLIENT_PROJECTS = {
  'maruti-builders': {
    name: 'Maruti Builders',
    logo: './assets/images/logo-maruti-builders.png',
    monogram: 'MB',
    tag: 'Flagship AI / RAG System',
    projectTitle: 'Government Tender & BOQ RAG Copilot',
    role: 'Applied AI & Automation Engineer',
    summary: 'Engineered an end-to-end Retrieval-Augmented Generation (RAG) copilot and automated scraping pipeline for a government civil infrastructure contractor building roads, bridges, and hospitals.',
    highlights: [
      'Automated multi-hundred-page government RFP and tender ingestion using Playwright/Selenium and PyPDFLoader.',
      'Built custom document chunking strategies tailored for tabular Bill of Quantities (BOQ) schedules, eligibility criteria, and penalty clauses.',
      'Indexed semantic embeddings in FAISS/Chroma behind a FastAPI + LangChain backend so engineers query complex tenders in plain English with exact page citations.'
    ],
    impact: 'Cut manual tender compliance and BOQ scrutiny time by ~60% with citation-backed answers.',
    techStack: ['Python', 'LangChain', 'PyPDFLoader', 'FastAPI', 'Playwright', 'Selenium', 'FAISS / Chroma'],
    links: {}
  },
  'beyond-touch': {
    name: 'Beyond Touch',
    logo: './assets/images/beyond-touch.png',
    monogram: 'BT',
    tag: 'AI-Ready Client Experience',
    projectTitle: 'Personalized Wellness Discovery & Client Journey',
    role: 'AI Web Experience Developer',
    summary: 'Created a responsive client experience for Beyond Touch with a clear service discovery journey and structured content that can support future AI-assisted recommendations and inquiry handling.',
    highlights: [
      'Organized service information into a consistent taxonomy that can be mapped to natural-language discovery intents.',
      'Built a responsive, lightweight interface for exploring services and moving from interest to inquiry.',
      'Kept the content and interaction model modular for future FAQ retrieval, lead triage, and conversational assistance.'
    ],
    impact: 'Established a clearer, structured path from wellness discovery to client inquiry, ready for conversational extensions.',
    techStack: ['HTML5', 'CSS3', 'JavaScript', 'Responsive UI', 'Content Taxonomy', 'GitHub Pages'],
    links: { demo: 'https://ujjwalmishra380.github.io/Beyond-Touch/' }
  },
  reelwala: {
    name: 'Reelwala',
    logo: './assets/images/reelwala.png',
    monogram: 'R',
    tag: 'AI-Assisted Content Platform',
    projectTitle: 'Content Discovery & Campaign Workflow',
    role: 'AI Web & Automation Developer',
    summary: 'Built Reelwala as a client-facing platform for discovering short-form video services, with structured service content and a web foundation that can connect to AI-assisted campaign workflows.',
    highlights: [
      'Structured service and campaign information to support intent-based content discovery.',
      'Implemented fast, responsive interactions with lightweight browser-native JavaScript.',
      'Prepared modular page content for future AI-assisted brief intake, FAQ resolution, and script-workflow integrations.'
    ],
    impact: 'Centralized service discovery into a focused web experience and created a practical foundation for automation.',
    techStack: ['HTML5', 'CSS3', 'ES6+ JavaScript', 'Responsive UI', 'Content Workflows', 'GitHub Pages'],
    links: { demo: 'https://ujjwalmishra380.github.io/Reelwala/' }
  },
  'hair-by-mj': {
    name: 'Hair by MJ',
    logo: './assets/images/hairbymj.png',
    monogram: 'MJ',
    tag: 'AI-Enhanced Client Platform',
    projectTitle: 'Smart Client Experience & Conversational Booking Architecture',
    role: 'AI Web & Automation Developer',
    summary: 'Built a responsive client web experience structured for AI-assisted service discovery, automated FAQ resolution, and conversational booking workflows.',
    highlights: [
      'Structured the service taxonomy to support LLM intent routing.',
      'Implemented fast ES6+ interactive filtering for a more direct service discovery flow.',
      'Designed modular API hooks for automated client inquiries and future conversational booking.'
    ],
    impact: 'Created a streamlined, automation-ready client journey from service discovery to booking inquiry.',
    techStack: ['ES6+ JavaScript', 'HTML5 / CSS3', 'Conversational UI', 'REST APIs'],
    links: { demo: 'https://maps.app.goo.gl/EBgHqqYY5TpSxcBQ6' }
  }
};

const PORTFOLIO_SKILLS = [
  'Python', 'SQL', 'Node.js', 'REST APIs', 'Data Structures', 'PyTorch', 'Machine Learning',
  'Deep Learning', 'Computer Vision', 'Edge AI', 'Generative AI', 'LLMs', 'RAG', 'LangChain',
  'FastAPI', 'FAISS', 'Chroma', 'NLP', 'Semantic Search', 'Scikit-Learn', 'XGBoost',
  'AWS', 'Azure', 'Docker', 'Claude', 'Anthropic Claude', 'Ollama', 'n8n', 'Playwright',
  'Selenium', 'Power BI', 'Excel', 'LabelMe', 'Pandas'
];

// Set this to a deployed FastAPI/LangChain endpoint; an empty URL uses local portfolio retrieval.
const RAG_API_URL = '';

async function queryPortfolioRAG(message, history) {
  if (RAG_API_URL) {
    const response = await fetch(RAG_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: message, history })
    });
    if (!response.ok) throw new Error('The portfolio knowledge service is unavailable.');
    const result = await response.json();
    return result.answer || result.response || result.reply || 'I could not find a response for that question.';
  }

  return getLocalPortfolioAnswer(message);
}

function getLocalPortfolioAnswer(message) {
  const query = message.toLowerCase();
  const queryTerms = query.match(/[a-z0-9+#]+/g) || [];
  const skillMatches = PORTFOLIO_SKILLS.filter((skill) => query.includes(skill.toLowerCase()));
  const wantsSkills = /skill|stack|technology|technologies|tools|framework/.test(query);

  if (wantsSkills && (skillMatches.length === 0 || /ujjwal|my|his|her/.test(query))) {
    return `Ujjwal's portfolio skills include ${PORTFOLIO_SKILLS.join(', ')}.`;
  }

  if (/computer vision|vision project|edge ai/.test(query)) {
    return `The portfolio describes practical machine-learning and computer-vision work. Relevant skills include ${['PyTorch', 'Computer Vision', 'Edge AI', 'Machine Learning'].join(', ')}. The client case studies currently listed here are ${Object.values(CLIENT_PROJECTS).map((project) => project.name).join(', ')}.`;
  }

  const rankedProjects = Object.values(CLIENT_PROJECTS).map((project) => {
    const searchableText = [
      project.name, project.tag, project.projectTitle, project.role, project.summary,
      project.highlights.join(' '), project.techStack.join(' ')
    ].join(' ').toLowerCase();
    const score = queryTerms.reduce((total, term) => total + (term.length > 2 && searchableText.includes(term) ? 1 : 0), 0);
    return { project, score };
  }).filter((entry) => entry.score > 0).sort((a, b) => b.score - a.score).slice(0, 2);

  if (rankedProjects.length) {
    return rankedProjects.map(({ project }) => `${project.name} — ${project.projectTitle}. ${project.summary} Key work: ${project.highlights.join(' ')} Impact: ${project.impact} Tech: ${project.techStack.join(', ')}.`).join('\n\n');
  }

  return `I can help with Ujjwal's projects, tools, and client work. Client projects include ${Object.values(CLIENT_PROJECTS).map((project) => `${project.name} (${project.projectTitle})`).join('; ')}. Relevant skills include ${skillMatches.length ? skillMatches.join(', ') : PORTFOLIO_SKILLS.slice(0, 8).join(', ')}.`;
}



// element toggle function
const elementToggleFunc = function (elem) { elem.classList.toggle("active"); }



// sidebar variables
const sidebar = document.querySelector("[data-sidebar]");
const sidebarBtn = document.querySelector("[data-sidebar-btn]");

// sidebar toggle functionality for mobile
sidebarBtn.addEventListener("click", function () { elementToggleFunc(sidebar); });



// testimonials variables
const testimonialsItem = document.querySelectorAll("[data-testimonials-item]");
const modalContainer = document.querySelector("[data-modal-container]");
const modalCloseBtn = document.querySelector("[data-modal-close-btn]");
const overlay = document.querySelector("[data-overlay]");

// modal variable
const modalImg = document.querySelector("[data-modal-img]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalText = document.querySelector("[data-modal-text]");

// modal toggle function
const testimonialsModalFunc = function () {
  modalContainer.classList.toggle("active");
  overlay.classList.toggle("active");
}

// add click event to all modal items
for (let i = 0; i < testimonialsItem.length; i++) {

  testimonialsItem[i].addEventListener("click", function () {

    modalImg.src = this.querySelector("[data-testimonials-avatar]").src;
    modalImg.alt = this.querySelector("[data-testimonials-avatar]").alt;
    modalTitle.innerHTML = this.querySelector("[data-testimonials-title]").innerHTML;
    modalText.innerHTML = this.querySelector("[data-testimonials-text]").innerHTML;

    testimonialsModalFunc();

  });

}

// add click event to modal close button
modalCloseBtn.addEventListener("click", testimonialsModalFunc);
overlay.addEventListener("click", testimonialsModalFunc);



// custom select variables
const select = document.querySelector("[data-select]");
const selectItems = document.querySelectorAll("[data-select-item]");
const selectValue = document.querySelector("[data-selecct-value]");
const filterBtn = document.querySelectorAll("[data-filter-btn]");

select.addEventListener("click", function () { elementToggleFunc(this); });

// add event in all select items
for (let i = 0; i < selectItems.length; i++) {
  selectItems[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    elementToggleFunc(select);
    filterFunc(selectedValue);

  });
}

// filter variables
const filterItems = document.querySelectorAll("[data-filter-item]");

const filterFunc = function (selectedValue) {

  for (let i = 0; i < filterItems.length; i++) {

    if (selectedValue === "all") {
      filterItems[i].classList.add("active");
    } else if (selectedValue === filterItems[i].dataset.category) {
      filterItems[i].classList.add("active");
    } else {
      filterItems[i].classList.remove("active");
    }

  }

}

// add event in all filter button items for large screen
let lastClickedBtn = filterBtn[0];

for (let i = 0; i < filterBtn.length; i++) {

  filterBtn[i].addEventListener("click", function () {

    let selectedValue = this.innerText.toLowerCase();
    selectValue.innerText = this.innerText;
    filterFunc(selectedValue);

    lastClickedBtn.classList.remove("active");
    this.classList.add("active");
    lastClickedBtn = this;

  });

}



// contact form variables
const form = document.querySelector("[data-form]");
const formInputs = document.querySelectorAll("[data-form-input]");
const formBtn = document.querySelector("[data-form-btn]");

// add event to all form input field
for (let i = 0; i < formInputs.length; i++) {
  formInputs[i].addEventListener("input", function () {

    // check form validation
    if (form.checkValidity()) {
      formBtn.removeAttribute("disabled");
    } else {
      formBtn.setAttribute("disabled", "");
    }

  });
}



// page navigation variables
const navigationLinks = document.querySelectorAll("[data-nav-link]");
const pages = document.querySelectorAll("[data-page]");

// add event to all nav link
for (let i = 0; i < navigationLinks.length; i++) {
  navigationLinks[i].addEventListener("click", function () {

    for (let i = 0; i < pages.length; i++) {
      if (this.innerHTML.toLowerCase() === pages[i].dataset.page) {
        pages[i].classList.add("active");
        navigationLinks[i].classList.add("active");
        window.scrollTo(0, 0);
      } else {
        pages[i].classList.remove("active");
        navigationLinks[i].classList.remove("active");
      }
    }

  });
}


const clientList = document.querySelector('[data-client-list]');
const clientModal = document.querySelector('[data-client-modal]');
const clientModalPanel = clientModal.querySelector('.client-modal-panel');
const clientModalClose = document.querySelector('[data-client-modal-close]');
const clientModalBrand = document.querySelector('[data-client-modal-brand]');
let lastClientCard = null;

function renderClientCard(project, id, index) {
  const item = document.createElement('li');
  item.className = 'clients-item';
  item.dataset.clientId = id;
  item.dataset.index = index;
  item.setAttribute('role', 'button');
  item.setAttribute('tabindex', '0');
  item.setAttribute('aria-haspopup', 'dialog');
  item.setAttribute('aria-label', `Inspect ${project.name} AI case study`);

  const logoBox = document.createElement('div');
  logoBox.className = 'client-logo-box';
  const image = document.createElement('img');
  image.className = 'client-logo-image';
  image.src = project.logo;
  image.alt = `${project.name} logo`;
  image.loading = 'lazy';
  const monogram = document.createElement('span');
  monogram.className = 'client-monogram';
  monogram.hidden = true;
  const initials = document.createElement('strong');
  initials.textContent = project.monogram;
  const fallbackName = document.createElement('span');
  fallbackName.textContent = project.name;
  monogram.append(initials, fallbackName);
  image.addEventListener('error', () => {
    image.hidden = true;
    monogram.hidden = false;
  }, { once: true });
  logoBox.append(image, monogram);

  const name = document.createElement('h4');
  name.className = 'client-card-name';
  name.textContent = project.name;
  const action = document.createElement('span');
  action.className = 'client-card-action';
  item.append(logoBox, name, action);

  item.addEventListener('click', () => openClientModal(project, item));
  item.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openClientModal(project, item);
    }
  });
  item.addEventListener('pointermove', (event) => {
    const bounds = item.getBoundingClientRect();
    item.style.setProperty('--spot-x', `${event.clientX - bounds.left}px`);
    item.style.setProperty('--spot-y', `${event.clientY - bounds.top}px`);
  });
  return item;
}

function fillClientModal(project) {
  document.querySelector('[data-client-modal-name]').textContent = project.name;
  document.querySelector('[data-client-modal-tag]').textContent = project.tag;
  document.querySelector('[data-client-modal-project]').textContent = project.projectTitle;
  document.querySelector('[data-client-modal-role]').textContent = project.role;
  document.querySelector('[data-client-modal-summary]').textContent = project.summary;
  document.querySelector('[data-client-modal-impact]').textContent = project.impact;

  clientModalBrand.replaceChildren();
  const image = document.createElement('img');
  image.src = project.logo;
  image.alt = `${project.name} logo`;
  image.addEventListener('error', () => {
    image.hidden = true;
    clientModalBrand.classList.add('has-monogram');
    clientModalBrand.dataset.monogram = project.monogram;
  }, { once: true });
  clientModalBrand.classList.remove('has-monogram');
  delete clientModalBrand.dataset.monogram;
  clientModalBrand.append(image);

  const highlights = document.querySelector('[data-client-modal-highlights]');
  highlights.replaceChildren(...project.highlights.map((highlight) => {
    const item = document.createElement('li');
    item.textContent = highlight;
    return item;
  }));

  const techList = document.querySelector('[data-client-modal-tech]');
  techList.replaceChildren(...project.techStack.map((technology) => {
    const item = document.createElement('li');
    item.textContent = technology;
    return item;
  }));

  const links = document.querySelector('[data-client-modal-links]');
  links.replaceChildren();
  const linkLabels = { github: 'GitHub', demo: 'View project' };
  Object.entries(project.links).forEach(([type, url]) => {
    if (!url || !linkLabels[type]) return;
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = linkLabels[type];
    links.append(link);
  });
  links.hidden = links.childElementCount === 0;
}

function openClientModal(project, card) {
  lastClientCard = card;
  fillClientModal(project);
  clientModal.classList.add('is-open');
  clientModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('client-modal-open');
  clientModalClose.focus();
  clientModalPanel.scrollTop = 0;
}

function closeClientModal() {
  clientModal.classList.remove('is-open');
  clientModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('client-modal-open');
  if (lastClientCard) lastClientCard.focus();
}

Object.entries(CLIENT_PROJECTS).forEach(([id, project], index) => {
  clientList.append(renderClientCard(project, id, index));
});

clientModalClose.addEventListener('click', closeClientModal);
document.querySelector('[data-client-modal-backdrop]').addEventListener('click', closeClientModal);

document.addEventListener('keydown', (event) => {
  if (!clientModal.classList.contains('is-open')) return;
  if (event.key === 'Escape') {
    closeClientModal();
    return;
  }
  if (event.key === 'Tab') {
    const focusable = clientModalPanel.querySelectorAll('button:not([hidden]), a:not([hidden])');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

if ('IntersectionObserver' in window) {
  clientList.classList.add('has-reveal');
  const clientObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  clientList.querySelectorAll('.clients-item').forEach((item, index) => {
    item.style.setProperty('--reveal-delay', `${index * 90}ms`);
    clientObserver.observe(item);
  });
} else {
  clientList.querySelectorAll('.clients-item').forEach((item) => item.classList.add('is-visible'));
}


const chatDrawer = document.querySelector('[data-chat-drawer]');
const chatToggle = document.querySelector('[data-chat-toggle]');
const chatInput = document.querySelector('[data-chat-input]');
const chatMessages = document.querySelector('[data-chat-messages]');
const chatHistory = [];

function setChatOpen(isOpen) {
  chatDrawer.classList.toggle('is-open', isOpen);
  chatDrawer.setAttribute('aria-hidden', String(!isOpen));
  chatDrawer.inert = !isOpen;
  chatToggle.setAttribute('aria-expanded', String(isOpen));
  if (isOpen) chatInput.focus();
}

function appendChatMessage(message, role) {
  const bubble = document.createElement('p');
  bubble.className = `chat-message ${role}`;
  bubble.textContent = message;
  chatMessages.append(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendChatMessage(rawMessage) {
  const message = rawMessage.trim();
  if (!message) return;
  document.querySelector('[data-chat-prompts]')?.remove();
  appendChatMessage(message, 'user');
  chatHistory.push({ role: 'user', content: message });

  const typing = document.createElement('div');
  typing.className = 'chat-typing';
  typing.setAttribute('aria-label', 'Assistant is typing');
  typing.innerHTML = '<i></i><i></i><i></i>';
  chatMessages.append(typing);
  chatMessages.scrollTop = chatMessages.scrollHeight;

  let answer;
  try {
    answer = await queryPortfolioRAG(message, chatHistory.slice(0, -1));
  } catch (error) {
    answer = getLocalPortfolioAnswer(message);
  }
  typing.remove();
  appendChatMessage(answer, 'assistant');
  chatHistory.push({ role: 'assistant', content: answer });
}

chatToggle.addEventListener('click', () => {
  const isOpen = chatToggle.getAttribute('aria-expanded') === 'true';
  setChatOpen(!isOpen);
  document.querySelector('[data-chat-tooltip]').hidden = true;
});
document.querySelector('[data-chat-close]').addEventListener('click', () => {
  setChatOpen(false);
  chatToggle.focus();
});
document.querySelector('[data-chat-tooltip-close]').addEventListener('click', () => {
  document.querySelector('[data-chat-tooltip]').hidden = true;
});
document.querySelector('[data-chat-form]').addEventListener('submit', (event) => {
  event.preventDefault();
  const message = chatInput.value;
  chatInput.value = '';
  sendChatMessage(message);
});
document.querySelectorAll('[data-chat-prompts] button').forEach((button) => {
  button.addEventListener('click', () => sendChatMessage(button.textContent));
});