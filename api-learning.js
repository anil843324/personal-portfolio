(() => {
  'use strict';

  const pages = window.PLAYWRIGHT_API_GUIDE_PAGES || [];
  const modules = [
    { number: 'START HERE', title: 'Guide introduction', description: 'How to use the guide and the local API contract.', sections: [
      ['Cover', 1], ['How to use this book', 2], ['Contents', 3], ['Local API contract and setup', 5]
    ] },
    { number: 'MODULE 01', title: 'API fundamentals', description: 'Chapters 01–08 from the original guide.', sections: [
      ['01. What is an API?', 6], ['02. REST architecture', 7], ['03. HTTP methods', 8], ['04. HTTP status codes', 9], ['05. Headers, body and response', 10], ['06. Path and query parameters', 11], ['07. JSON structure and data handling', 12], ['08. Authentication and authorization', 13]
    ] },
    { number: 'MODULE 02', title: 'Playwright API core', description: 'Chapters 09–18 from the original guide.', sections: [
      ['09. Project setup and configuration', 14], ['10. APIRequestContext and request fixture', 15], ['11. GET requests', 16], ['12. POST requests', 17], ['13. PUT and PATCH', 18], ['14. DELETE requests', 19], ['15. Response validation and assertions', 20], ['16. Headers, cookies and query parameters', 21], ['17. Request lifecycle and context disposal', 22], ['18. API chaining', 23]
    ] },
    { number: 'MODULE 03', title: 'Validation and test data', description: 'Chapters 19–28 from the original guide.', sections: [
      ['19. Basic Auth, Bearer tokens and API keys', 24], ['20. JWT, OAuth 2.0 and token management', 25], ['21. JSON schema validation with Ajv', 26], ['22. TypeScript interfaces and response models', 27], ['23. Data-driven testing', 28], ['24. Dynamic test data with Faker', 29], ['25. File upload and download', 30], ['26. Positive, negative and boundary tests', 31], ['27. Pagination, sorting and filtering', 32], ['28. Errors, timeouts and retries', 33]
    ] },
    { number: 'MODULE 04', title: 'Framework engineering', description: 'Chapters 29–39 from the original guide.', sections: [
      ['29. Framework architecture', 34], ['30. Reusable API client', 35], ['31. Service classes and endpoints', 36], ['32. Request and response models', 37], ['33. Custom fixtures and dependency injection', 38], ['34. Environment configuration', 39], ['35. Authentication and token reuse', 40], ['36. Test data and cleanup', 41], ['37. Parallel execution and isolation', 42], ['38. Logging, debugging and reports', 43], ['39. Secrets and configuration security', 44]
    ] },
    { number: 'MODULE 05', title: 'Systems and delivery', description: 'Chapters 40–50 from the original guide.', sections: [
      ['40. API and MySQL database validation', 45], ['41. Microservices and integration testing', 46], ['42. Contract testing and OpenAPI', 47], ['43. Mock APIs and service virtualization', 48], ['44. Asynchronous APIs and polling', 49], ['45. Idempotency and concurrency', 50], ['46. API security testing fundamentals', 51], ['47. Response time and performance basics', 52], ['48. GitHub Actions CI/CD', 53], ['49. Azure DevOps pipeline integration', 54], ['50. End-to-end API workflow automation', 55]
    ] },
    { number: 'EXTENSIONS', title: 'Workshops and projects', description: 'Original workshop and project material.', sections: [
      ['Framework workshop: from test to service', 56], ['Enterprise extensions: MySQL and authentication', 58], ['Four business projects', 59]
    ] },
    { number: 'INTERVIEW PREP', title: 'Questions, scenarios and plan', description: 'Original interview and revision chapters.', sections: [
      ['51. API testing interview questions', 60], ['52. Playwright API automation interview questions', 64], ['53. Coding problems and exercise solutions', 68], ['54. Scenario-based SDET interview practice', 75], ['55. Framework design interview questions', 81], ['56. Mock technical interviews', 82], ['Reference and 25-day study plan', 83]
    ] }
  ];

  const sections = modules.flatMap(module => module.sections.map(([title, page]) => ({ title, page, module })));
  const elements = { modules: document.getElementById('learningModules'), reader: document.getElementById('lessonReader') };
  let selectedPage = 2;
  const openModules = new Set([modules[0].number]);

  const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[character]));
  const selected = () => sections.find(section => section.page === selectedPage) || { title: 'Guide page ' + selectedPage, page: selectedPage, module: { title: 'Playwright API Automation with TypeScript' } };
  const codeEndHeadings = new Set(['Execution and expected result', 'How the code works', 'Code step Explanation', 'Try it yourself', 'Key takeaways', 'Common mistakes']);
  const beginsCode = line => /^(import |export |test\(|test[.][a-z]+\(|describe\(|const |let |var |async |await |expect\(|interface |type |class |function |return\b|for \(|if \(|try\b|catch\b|throw\b|\/\/|# |node |npm |npx |curl |[A-Z][A-Z0-9_]*=)/.test(line.trim());

  const highlightTypeScript = source => {
    const tokenPattern = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|(\/\/[^\n]*)|\b(import|from|export|async|await|const|let|var|function|return|if|else|for|while|try|catch|throw|new|class|interface|type|extends|implements|public|private|readonly|true|false|null|undefined)\b|\b(\d+(?:[.]\d+)?)\b/g;
    let output = '';
    let lastIndex = 0;
    for (const match of source.matchAll(tokenPattern)) {
      output += escapeHtml(source.slice(lastIndex, match.index));
      const token = match[0];
      const className = match[1] ? 'code-string' : match[2] ? 'code-comment' : match[3] ? 'code-keyword' : 'code-number';
      output += '<span class="' + className + '">' + escapeHtml(token) + '</span>';
      lastIndex = match.index + token.length;
    }
    return output + escapeHtml(source.slice(lastIndex));
  };

  const lessonHeadings = new Set(['Understand the concept', 'Practical scenario', 'Complete TypeScript example', 'Execution and expected result', 'How the code works', 'Code step Explanation', 'Try it yourself', 'Manual exploration', 'What was verified', 'Practice environment limits', 'Learning loop', 'Official references', 'Verification and scope', 'Start your local lab', 'Practical framework source', 'Independent MySQL verification (adaptation exercise)', 'Worker-scoped token fixture (pattern)', 'Self-assessment rubric']);
  const labelledLine = line => /^(Problem|Solution|Extension|Scenario|Test design|Expected(?: answer)?|Request \/ operation)\s*:/i.test(line);
  const cleanGuideLines = (source, title) => {
    const lines = source.replace(/\r\n/g, '\n').split('\n').filter(line => line !== 'PLAYWRIGHT API AUTOMATION  /  TYPESCRIPT' && !/^\d+Practical SDET learning series$/.test(line));
    const titleIndex = lines.findIndex(line => line.trim() === title);
    if (titleIndex >= 0 && titleIndex < 3) lines.splice(titleIndex, 1);
    if (titleIndex < 0) {
      const normalise = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
      const expectedTitle = normalise(title);
      for (let start = 0; start < Math.min(3, lines.length); start += 1) {
        let joined = '';
        for (let end = start; end < Math.min(start + 3, lines.length); end += 1) {
          joined += (joined ? ' ' : '') + lines[end].trim();
          if (normalise(joined) === expectedTitle) {
            lines.splice(start, end - start + 1);
            return lines;
          }
        }
      }
    }
    return lines;
  };

  const appendTextBlock = (parent, lines, className = 'guide-paragraph') => {
    const text = lines.map(line => line.trim()).filter(Boolean).join(' ').replace(/\s+([,.;:!?])/g, '$1');
    if (!text) return;
    const paragraph = document.createElement('p');
    paragraph.className = className;
    paragraph.textContent = text;
    parent.appendChild(paragraph);
  };

  const appendLabelledBlock = (parent, line) => {
    const separator = line.indexOf(':');
    const label = document.createElement('p');
    label.className = 'guide-fact';
    const strong = document.createElement('strong');
    strong.textContent = line.slice(0, separator + 1);
    label.appendChild(strong);
    label.appendChild(document.createTextNode(line.slice(separator + 1)));
    parent.appendChild(label);
  };

  const appendStudyCardBody = (parent, lines) => {
    let prose = [];
    const flush = () => {
      appendTextBlock(parent, prose);
      prose = [];
    };
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (labelledLine(trimmed)) {
        flush();
        appendLabelledBlock(parent, trimmed);
      } else if (beginsCode(line)) {
        flush();
        const code = document.createElement('pre');
        code.className = 'guide-code';
        const language = document.createElement('code');
        language.innerHTML = highlightTypeScript(trimmed);
        code.appendChild(language);
        parent.appendChild(code);
      } else {
        prose.push(line);
      }
    }
    flush();
  };

  const appendStudyCards = (container, source, title, questionPattern) => {
    const lines = cleanGuideLines(source, title);
    const normalise = value => value.toLowerCase().replace(/[^a-z0-9]/g, '');
    const initialText = source.replace(/\r\n/g, '\n').split('\n').filter(line => line !== 'PLAYWRIGHT API AUTOMATION  /  TYPESCRIPT' && !/^\d+Practical SDET learning series$/.test(line)).slice(0, 3).join(' ');
    const startsWithTitle = normalise(initialText).startsWith(normalise(title));
    const introduction = [];
    const cards = [];
    let current;
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (questionPattern.test(trimmed)) {
        current = { title: trimmed, lines: [] };
        cards.push(current);
      } else if (current) {
        current.lines.push(trimmed);
      } else {
        introduction.push(trimmed);
      }
    }
    if (introduction.length) {
      const lead = document.createElement('div');
      lead.className = startsWithTitle ? 'guide-project-intro' : 'guide-study-continuation';
      appendStudyCardBody(lead, introduction);
      container.appendChild(lead);
    }
    const grid = document.createElement('div');
    grid.className = 'guide-study-cards';
    for (const item of cards) {
      const card = document.createElement('section');
      card.className = 'guide-study-card';
      const heading = document.createElement('h3');
      heading.textContent = item.title;
      card.appendChild(heading);
      appendStudyCardBody(card, item.lines);
      grid.appendChild(card);
    }
    if (cards.length) container.appendChild(grid);
  };

  const appendContentsPage = (container, source, title) => {
    const lines = cleanGuideLines(source, title);
    const list = document.createElement('ol');
    list.className = 'guide-contents-list';
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      const numbered = line.match(/^(\d{1,2})(\d{2}[.]\s+.+)$/) || line.match(/^(\d{1,2})([A-Z].+)$/);
      const item = document.createElement('li');
      if (numbered) {
        const page = document.createElement('b');
        page.textContent = numbered[1];
        const entry = document.createElement('span');
        entry.textContent = numbered[2];
        item.appendChild(page);
        item.appendChild(entry);
      } else {
        const entry = document.createElement('span');
        entry.textContent = line;
        item.appendChild(entry);
      }
      list.appendChild(item);
    }
    container.appendChild(list);
  };

  const appendContractPage = (container, source, title) => {
    const rows = [
      ['GET /health', '200: {status: UP}'],
      ['GET /products', '200: items, total; sort, minPrice, limit, offset'],
      ['POST /customers', '201: id, name, email, city, status; 400 invalid; 409 duplicate'],
      ['GET, PUT, PATCH, DELETE /customers/{id}', '200 read/update; 204 delete; 404 missing'],
      ['POST /loans', '201: valid customerId and integer amount 1000–1000000'],
      ['POST /payments', '201 first payment; 200 same key/payload; 409 key conflict'],
      ['POST /orders; POST /bookings', '201 valid order/booking; GET/PATCH/DELETE by ID'],
      ['POST /auth/login; GET /protected', '200 valid; 401 missing/invalid; 403 restricted token'],
      ['GET /auth/basic; /auth/key; /auth/cookie; /auth/session', 'Local fake Basic, API key and cookie examples'],
      ['POST /jobs; GET /jobs/{id}', '202 accepted; 200 status PENDING then DONE'],
      ['POST /upload; GET /download', '201 multipart; 200 CSV'],
      ['GET /echo; /slow; /unavailable', 'Echo, controlled delay, deliberate 503']
    ];
    const table = document.createElement('section');
    table.className = 'guide-table';
    const heading = document.createElement('div');
    heading.className = 'guide-table-heading';
    heading.textContent = 'ENDPOINT / PURPOSE / EXPECTED STATUS';
    table.appendChild(heading);
    const body = document.createElement('div');
    for (const [endpoint, status] of rows) {
      const row = document.createElement('div');
      row.className = 'guide-table-row';
      const name = document.createElement('strong');
      name.textContent = endpoint;
      const outcome = document.createElement('span');
      outcome.textContent = status;
      row.appendChild(name);
      row.appendChild(outcome);
      body.appendChild(row);
    }
    table.appendChild(body);
    container.appendChild(table);
    const lines = cleanGuideLines(source, title);
    const detailIndex = lines.findIndex(line => /^All routes use/.test(line.trim()));
    const manualIndex = lines.findIndex(line => line.trim() === 'Manual exploration');
    if (detailIndex >= 0) appendTextBlock(container, lines.slice(detailIndex, manualIndex >= 0 ? manualIndex : undefined), 'guide-project-intro');
    if (manualIndex >= 0) {
      const sectionHeading = document.createElement('h3');
      sectionHeading.className = 'guide-section-heading';
      sectionHeading.textContent = 'Manual exploration';
      container.appendChild(sectionHeading);
      const code = document.createElement('pre');
      code.className = 'guide-code';
      const language = document.createElement('code');
      language.innerHTML = highlightTypeScript(lines.slice(manualIndex + 1).join('\n'));
      code.appendChild(language);
      container.appendChild(code);
    }
  };

  const appendMockInterviewPage = (container, source, title) => {
    const lines = cleanGuideLines(source, title);
    let round;
    let prompt;
    const flushPrompt = () => {
      if (!prompt || !round) return;
      const card = document.createElement('section');
      card.className = 'guide-mock-prompt';
      const question = document.createElement('h4');
      question.textContent = prompt.question;
      card.appendChild(question);
      if (prompt.answer.length) appendLabelledBlock(card, 'Expected answer: ' + prompt.answer.join(' ').replace(/\s+([,.;:!?])/g, '$1'));
      round.list.appendChild(card);
      prompt = undefined;
    };
    const flushRound = () => {
      flushPrompt();
      round = undefined;
    };
    let rubricLines = [];
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (/^Round\s\d+\s/.test(line)) {
        flushRound();
        const section = document.createElement('section');
        section.className = 'guide-mock-round';
        const heading = document.createElement('h3');
        heading.textContent = line;
        const list = document.createElement('div');
        list.className = 'guide-mock-prompts';
        section.appendChild(heading);
        section.appendChild(list);
        container.appendChild(section);
        round = { list };
      } else if (line === 'Self-assessment rubric') {
        flushRound();
        rubricLines = [line];
      } else if (rubricLines.length) {
        rubricLines.push(line);
      } else if (/^Expected answer:/.test(line)) {
        if (prompt) prompt.answer.push(line.slice('Expected answer:'.length).trim());
      } else if (prompt) {
        prompt.question += ' ' + line;
      } else if (round) {
        prompt = { question: line, answer: [] };
      }
    }
    flushRound();
    if (rubricLines.length) {
      const heading = document.createElement('h3');
      heading.className = 'guide-section-heading';
      heading.textContent = rubricLines.shift();
      container.appendChild(heading);
      const table = document.createElement('section');
      table.className = 'guide-table';
      const label = document.createElement('div');
      label.className = 'guide-table-heading';
      label.textContent = rubricLines.shift() || 'AREA / POINTS';
      table.appendChild(label);
      const rows = document.createElement('div');
      for (const line of rubricLines.filter(line => /\d$/.test(line))) {
        const match = line.match(/^(.*\D)\s+(\d+)$/);
        const row = document.createElement('div');
        row.className = 'guide-table-row';
        const key = document.createElement('strong');
        key.textContent = match ? match[1] : 'DETAIL';
        const value = document.createElement('span');
        value.textContent = match ? match[2] : line;
        row.appendChild(key);
        row.appendChild(value);
        rows.appendChild(row);
      }
      table.appendChild(rows);
      container.appendChild(table);
      appendTextBlock(container, rubricLines.filter(line => !/\d$/.test(line)));
    }
  };

  const appendProjectPage = (container, source, title) => {
    const headings = new Set(['Banking and loan management', 'E-commerce', 'Reservation', 'Service integration', 'Run the projects']);
    const lines = cleanGuideLines(source, title);
    const intro = [];
    const projects = [];
    let current;
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (headings.has(trimmed)) {
        current = { title: trimmed, lines: [] };
        projects.push(current);
      } else if (current) {
        current.lines.push(trimmed);
      } else {
        intro.push(trimmed);
      }
    }
    const appendParagraphs = (parent, lines) => {
      let sentence = [];
      const flush = () => {
        if (!sentence.length) return;
        const paragraph = document.createElement('p');
        paragraph.textContent = sentence.join(' ').replace(/\s+([,.;:!?])/g, '$1');
        parent.appendChild(paragraph);
        sentence = [];
      };
      for (const line of lines) {
        if (/^Expected:/.test(line)) {
          flush();
          const expected = document.createElement('p');
          expected.className = 'guide-fact';
          const label = document.createElement('strong');
          label.textContent = 'Expected:';
          expected.appendChild(label);
          expected.appendChild(document.createTextNode(line.slice('Expected:'.length)));
          parent.appendChild(expected);
          continue;
        }
        if (beginsCode(line)) {
          flush();
          const code = document.createElement('pre');
          code.className = 'guide-code';
          const language = document.createElement('code');
          language.innerHTML = highlightTypeScript(line);
          code.appendChild(language);
          parent.appendChild(code);
          continue;
        }
        sentence.push(line);
        if (/[.!?]$/.test(line)) flush();
      }
      flush();
    };
    if (intro.length) {
      const lead = document.createElement('p');
      lead.className = 'guide-project-intro';
      lead.textContent = intro.join(' ').replace(/\s+([,.;:!?])/g, '$1');
      container.appendChild(lead);
    }
    const list = document.createElement('div');
    list.className = 'guide-projects';
    for (const project of projects) {
      const card = document.createElement('section');
      card.className = 'guide-project';
      const heading = document.createElement('h3');
      heading.textContent = project.title;
      card.appendChild(heading);
      appendParagraphs(card, project.lines);
      list.appendChild(card);
    }
    container.appendChild(list);
  };

  const appendGuideText = (container, source, title) => {
    const lines = cleanGuideLines(source, title);
    let prose = [];
    let code = [];
    let readingCode = false;
    let readingCodeSteps = false;
    let activeCodeStep;
    let activeTable;
    const appendElement = (tag, className, text) => {
      const element = document.createElement(tag);
      element.className = className;
      element.textContent = text;
      container.appendChild(element);
    };
    const flushProse = () => {
      const text = prose.map(line => line.trim()).filter(Boolean).join(' ').replace(/\s+([,.;:!?])/g, '$1');
      if (text) {
        const sentenceMatches = [...text.matchAll(/[^.!?]+[.!?]+(?=\s|$)/g)];
        const sentences = sentenceMatches.map(match => match[0]);
        const remainder = text.slice(sentenceMatches.length ? sentenceMatches[sentenceMatches.length - 1].index + sentenceMatches[sentenceMatches.length - 1][0].length : 0).trim();
        if (remainder) sentences.push(remainder);
        if (!sentences.length) sentences.push(text);
        const chunks = text.length > 360 && sentences.length > 2 ? sentences : [text];
        chunks.forEach(chunk => appendElement('p', 'guide-paragraph', chunk.trim()));
      }
      prose = [];
    };
    const flushCode = () => {
      if (!code.length) return;
      const block = document.createElement('pre');
      block.className = 'guide-code';
      const language = document.createElement('code');
      language.innerHTML = highlightTypeScript(code.join('\n'));
      block.appendChild(language);
      container.appendChild(block);
      code = [];
    };
    const flushCodeStep = () => {
      if (!activeCodeStep) return;
      const step = document.createElement('div');
      step.className = 'guide-code-step';
      const codeBlock = document.createElement('code');
      codeBlock.innerHTML = highlightTypeScript(activeCodeStep.code);
      step.appendChild(codeBlock);
      const explanation = activeCodeStep.explanation.join(' ').replace(/\s+([,.;:!?])/g, '$1').trim();
      if (explanation) {
        const note = document.createElement('p');
        note.textContent = explanation;
        step.appendChild(note);
      }
      container.appendChild(step);
      activeCodeStep = undefined;
    };
    const startTable = (heading, type) => {
      const table = document.createElement('section');
      table.className = 'guide-table';
      const label = document.createElement('div');
      label.className = 'guide-table-heading';
      label.textContent = heading;
      const rows = document.createElement('div');
      rows.className = 'guide-table-rows';
      table.appendChild(label);
      table.appendChild(rows);
      container.appendChild(table);
      activeTable = { type, rows };
    };
    const addTableRow = line => {
      const row = document.createElement('div');
      row.className = 'guide-table-row';
      let left = '';
      let right = line;
      if (activeTable.type === 'scoring') {
        const match = line.match(/^(.*\D)\s+(\d+)$/);
        if (match) [, left, right] = match;
      } else if (activeTable.type === 'study' || activeTable.type === 'plain') {
        const match = line.match(/^([^\s]+)\s+(.+)$/);
        if (match) [, left, right] = match;
      } else {
        const match = line.match(/^((?:(?:GET|POST|PUT|PATCH|DELETE)(?:,\s*(?:GET|POST|PUT|PATCH|DELETE))*\s+\S+))\s+(.+)$/);
        if (match) [, left, right] = match;
      }
      const key = document.createElement('strong');
      key.textContent = left || 'DETAIL';
      const value = document.createElement('span');
      value.textContent = right;
      row.appendChild(key);
      row.appendChild(value);
      activeTable.rows.appendChild(row);
    };
    const tableStart = trimmed => ({ 'Endpoint Purpose and expected status': ['API CONTRACT', 'contract'], 'Request / operation Expected outcome': ['REQUEST / EXPECTED OUTCOME', 'request'], 'Days Chapters and target': ['25-DAY STUDY PLAN', 'study'], 'Layer Responsibility': ['FRAMEWORK LAYERS', 'plain'], 'Area Points (out of 100)': ['SELF-ASSESSMENT RUBRIC', 'scoring'] }[trimmed]);
    for (const line of lines) {
      const trimmed = line.trim();
      const titleWords = trimmed.match(/[A-Za-z][A-Za-z-]*/g) || [];
      const looksLikeHeading = titleWords.length > 1 && titleWords.length < 10 && trimmed.length < 90 && !/[.;:{}=]/.test(trimmed) && titleWords.filter(word => /^[A-Z]/.test(word)).length >= Math.ceil(titleWords.length * .65);
      const isHttpRoute = /^(GET|POST|PUT|PATCH|DELETE)(?:,|\s)/.test(trimmed);
      const isHeading = !isHttpRoute && (lessonHeadings.has(trimmed) || /^Round\s\d+\s/.test(trimmed) || /^\d{2}[.]\s.+[?]$/.test(trimmed) || looksLikeHeading);
      if (readingCode && codeEndHeadings.has(trimmed)) {
        flushCode();
        readingCode = false;
      }
      if (readingCode && /^[A-Z][A-Za-z].*[.!?]$/.test(trimmed) && !/^(GET|POST|PUT|PATCH|DELETE)\b/.test(trimmed)) {
        flushCode();
        readingCode = false;
      }
      if (!readingCode && activeTable) {
        const shouldClose = !trimmed || isHeading || tableStart(trimmed) || beginsCode(line) || (activeTable.type === 'contract' && /^All routes use/.test(trimmed)) || (activeTable.type === 'request' && !/^(GET|POST|PUT|PATCH|DELETE)\b/.test(trimmed)) || (activeTable.type === 'study' && !/^\d/.test(trimmed)) || (activeTable.type === 'scoring' && !/\d$/.test(trimmed));
        if (shouldClose) activeTable = undefined;
        else {
          addTableRow(trimmed);
          if (activeTable.type === 'request') activeTable = undefined;
          continue;
        }
      }
      const tableDefinition = !readingCode && tableStart(trimmed);
      if (!readingCode && readingCodeSteps && (isHeading || tableDefinition || !trimmed)) {
        flushCodeStep();
        readingCodeSteps = false;
      }
      if (!readingCode && readingCodeSteps) {
        if (beginsCode(line)) {
          flushCodeStep();
          const split = trimmed.match(/^(.+?;)(?:\s+)([A-Z].*)$/);
          activeCodeStep = { code: split ? split[1] : trimmed, explanation: split ? [split[2]] : [] };
        } else if (activeCodeStep) {
          activeCodeStep.explanation.push(trimmed);
        } else if (trimmed) {
          prose.push(line);
        }
        continue;
      }
      if (tableDefinition) {
        flushProse();
        startTable(tableDefinition[0], tableDefinition[1]);
        continue;
      }
      if (!readingCode && /^(?:\d{2}\s\/\s)?[A-Z][A-Z\s/&-]+$/.test(trimmed) && trimmed.length > 3) {
        flushProse();
        appendElement('p', 'guide-eyebrow', trimmed);
        continue;
      }
      if (!readingCode && isHeading) {
        flushProse();
        appendElement('h3', 'guide-section-heading', trimmed);
        if (trimmed === 'Code step Explanation') readingCodeSteps = true;
        continue;
      }
      if (!readingCode && (/^File:\s*/.test(trimmed) || /^(?:src|tests|mock-server)\/.+\.(?:ts|mts|cts)$/.test(trimmed))) {
        flushProse();
        appendElement('p', 'guide-file', trimmed);
        continue;
      }
      if (!readingCode && /^https?:\/\//.test(trimmed)) {
        flushProse();
        const link = document.createElement('a');
        link.className = 'guide-reference';
        link.href = trimmed;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = trimmed;
        container.appendChild(link);
        continue;
      }
      if (!readingCode && labelledLine(trimmed)) {
        flushProse();
        const separator = trimmed.indexOf(':');
        const label = document.createElement('p');
        label.className = 'guide-fact';
        const strong = document.createElement('strong');
        strong.textContent = trimmed.slice(0, separator + 1);
        label.appendChild(strong);
        label.appendChild(document.createTextNode(trimmed.slice(separator + 1)));
        container.appendChild(label);
        continue;
      }
      if (!readingCode && /^\d+[.]\s/.test(trimmed)) {
        flushProse();
        appendElement('p', 'guide-list-item', trimmed);
        continue;
      }
      if (!readingCode && beginsCode(line)) {
        flushProse();
        readingCode = true;
      }
      if (readingCode) code.push(line);
      else if (trimmed) prose.push(line);
      else flushProse();
    }
    if (readingCode) flushCode();
    if (readingCodeSteps) flushCodeStep();
    flushProse();
  };

  const renderModules = () => {
    elements.modules.innerHTML = modules.map(module => '<details class="course-module" data-module="' + escapeHtml(module.number) + '"' + (openModules.has(module.number) ? ' open' : '') + '><summary><span>' + module.number + '</span><strong>' + escapeHtml(module.title) + '</strong><i>' + module.sections.length + ' sections</i></summary><ol class="course-lesson-list">' + module.sections.map(([title, page]) => '<li class="lesson-entry"><button type="button" data-page="' + page + '" class="' + (page === selectedPage ? 'is-active' : '') + '" aria-current="' + (page === selectedPage ? 'page' : 'false') + '"><b>' + String(page).padStart(2, '0') + '</b><span>' + escapeHtml(title) + '</span></button></li>').join('') + '</ol></details>').join('');
  };

  const renderReader = () => {
    const section = selected();
    const text = pages[section.page - 1] || 'The original text for this page is unavailable.';
    const previous = Math.max(1, section.page - 1);
    const next = Math.min(pages.length || 83, section.page + 1);
    elements.reader.innerHTML = '<article class="lesson-reader-card exact-reader-card"><header><span id="lessonReaderTitle">ORIGINAL GUIDE · PAGE ' + section.page + ' OF ' + pages.length + '</span><h2>' + escapeHtml(section.title) + '</h2><p>Original guide text, rendered directly on this page. Examples are read-only; run your own code locally.</p></header><div class="guide-actions"><span>' + escapeHtml(section.module.title.toUpperCase()) + '</span><span>PAGE ' + section.page + ' / ' + pages.length + '</span></div><section class="guide-text" aria-label="Original guide text"></section><footer class="page-navigation"><button type="button" data-page-navigation="' + previous + '"' + (section.page === 1 ? ' disabled' : '') + '>← Previous page</button><button type="button" data-page-navigation="' + next + '"' + (section.page === pages.length ? ' disabled' : '') + '>Next page →</button></footer></article>';
    const content = elements.reader.querySelector('.guide-text');
    if (section.page === 3 || section.page === 4) appendContentsPage(content, text, section.title);
    else if (section.page === 5) appendContractPage(content, text, section.title);
    else if (section.page === 59) appendProjectPage(content, text, section.title);
    else if ((section.page >= 60 && section.page <= 67) || section.page === 81) appendStudyCards(content, text, section.title, /^\d{1,2}[.]\s+.+[?]$/);
    else if (section.page >= 68 && section.page <= 80) appendStudyCards(content, text, section.title, /^\d{2}[.]\s+.+$/);
    else if (section.page === 82) appendMockInterviewPage(content, text, section.title);
    else appendGuideText(content, text, section.title);
    content.tabIndex = 0;
    content.querySelectorAll('pre').forEach(block => { block.tabIndex = 0; });
  };

  const selectPage = page => {
    selectedPage = Number(page);
    const section = selected();
    openModules.add(section.module.number);
    renderModules();
    renderReader();
    elements.reader.tabIndex = -1;
    elements.reader.focus({ preventScroll: true });
    if (window.innerWidth < 821) elements.reader.scrollIntoView({ block: 'start' });
  };

  elements.modules.addEventListener('click', event => {
    const button = event.target.closest('[data-page]');
    if (button) selectPage(button.dataset.page);
  });
  elements.modules.addEventListener('toggle', event => {
    const module = event.target.closest('[data-module]');
    if (!module) return;
    if (module.open) openModules.add(module.dataset.module);
    else openModules.delete(module.dataset.module);
  }, true);
  elements.reader.addEventListener('click', event => {
    const button = event.target.closest('[data-page-navigation]');
    if (button && !button.disabled) selectPage(button.dataset.pageNavigation);
  });

  renderModules();
  renderReader();
})();
