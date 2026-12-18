(() => {
  'use strict';

  const CDN_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.16.0/';
  const STORAGE_KEY = 'sql-lab-progress-v1';
  const DRAFTS_KEY = 'sql-lab-drafts-v1';
  const LAB_SEED = [
    "PRAGMA foreign_keys = ON;",
    "CREATE TABLE departments (dept_id INTEGER PRIMARY KEY, dept_name TEXT NOT NULL);",
    "CREATE TABLE employees (emp_id INTEGER PRIMARY KEY, emp_name TEXT NOT NULL, dept_id INTEGER, manager_id INTEGER, salary INTEGER NOT NULL, hire_date TEXT NOT NULL, email TEXT);",
    "CREATE TABLE customers (customer_id INTEGER PRIMARY KEY, customer_name TEXT NOT NULL, city TEXT NOT NULL, email TEXT);",
    "CREATE TABLE accounts (account_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, opening_balance NUMERIC NOT NULL, balance NUMERIC NOT NULL, status TEXT NOT NULL);",
    "CREATE TABLE loans (loan_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, principal NUMERIC NOT NULL, status TEXT NOT NULL, applied_on TEXT NOT NULL);",
    "CREATE TABLE payments (payment_id INTEGER PRIMARY KEY, loan_id INTEGER NOT NULL, amount NUMERIC NOT NULL, paid_on TEXT NOT NULL, status TEXT NOT NULL);",
    "CREATE TABLE ledger (txn_id INTEGER PRIMARY KEY, account_id INTEGER NOT NULL, txn_type TEXT NOT NULL, amount NUMERIC NOT NULL, status TEXT NOT NULL, txn_date TEXT NOT NULL);",
    "CREATE TABLE products (product_id INTEGER PRIMARY KEY, product_name TEXT NOT NULL, category TEXT NOT NULL, price NUMERIC NOT NULL, stock INTEGER NOT NULL);",
    "CREATE TABLE orders (order_id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL, order_date TEXT NOT NULL, status TEXT NOT NULL, total NUMERIC NOT NULL);",
    "CREATE TABLE order_items (order_id INTEGER NOT NULL, product_id INTEGER NOT NULL, qty INTEGER NOT NULL, unit_price NUMERIC NOT NULL);",
    "CREATE TABLE order_payments (receipt_id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, amount NUMERIC NOT NULL, status TEXT NOT NULL);",
    "CREATE TABLE refunds (refund_id INTEGER PRIMARY KEY, order_id INTEGER NOT NULL, amount NUMERIC NOT NULL, status TEXT NOT NULL);",
    "CREATE TABLE api_audit (event_id INTEGER PRIMARY KEY, request_key TEXT NOT NULL, order_id INTEGER, http_status INTEGER NOT NULL, reported_total NUMERIC, result TEXT NOT NULL);",
    "CREATE TABLE employee_stage (stage_id INTEGER PRIMARY KEY, email TEXT, dept_id INTEGER, salary NUMERIC);",
    "INSERT INTO departments VALUES (10,'QA'),(20,'Development'),(30,'HR'),(40,'Finance'),(50,'Support');",
    "INSERT INTO employees VALUES (1,'Anil',10,3,60000,'2023-03-01','anil@example.test'),(2,'Rahul',10,3,70000,'2024-01-15','rahul@example.test'),(3,'Meera',10,NULL,90000,'2021-06-01','meera@example.test'),(4,'Amit',20,5,80000,'2023-05-10','amit@example.test'),(5,'Priya',20,NULL,100000,'2020-08-01','priya@example.test'),(6,'Neha',30,NULL,50000,'2024-07-01',NULL),(7,'Karan',20,5,80000,'2025-02-01','karan@example.test'),(8,'Riya',NULL,NULL,45000,'2025-06-01','riya@example.test'),(9,'Dev',40,NULL,70000,'2022-11-01','dev@example.test');",
    "INSERT INTO customers VALUES (101,'Asha','Noida','asha@example.test'),(102,'Ravi','Delhi','ravi@example.test'),(103,'Isha','Noida','isha@example.test'),(104,'Om','Pune',NULL),(105,'Tara','Delhi','tara@example.test');",
    "INSERT INTO accounts VALUES (201,101,1000,1700,'ACTIVE'),(202,102,500,300,'ACTIVE'),(203,103,1000,1000,'ACTIVE'),(204,101,200,200,'CLOSED');",
    "INSERT INTO loans VALUES (301,101,10000,'APPROVED','2026-01-01'),(302,102,20000,'PENDING','2026-01-02'),(303,103,15000,'REJECTED','2026-01-03'),(304,101,5000,'APPROVED','2026-02-01'),(305,105,8000,'APPROVED','2026-02-02');",
    "INSERT INTO payments VALUES (401,301,1000,'2026-02-01','SUCCESS'),(402,301,1000,'2026-03-01','SUCCESS'),(403,304,500,'2026-03-01','FAILED'),(404,305,800,'2026-03-02','SUCCESS');",
    "INSERT INTO ledger VALUES (501,201,'CREDIT',1000,'SUCCESS','2026-03-01'),(502,201,'DEBIT',300,'SUCCESS','2026-03-02'),(503,202,'DEBIT',200,'SUCCESS','2026-03-02'),(504,203,'DEBIT',100,'FAILED','2026-03-03'),(505,201,'CREDIT',500,'PENDING','2026-03-04');",
    "INSERT INTO products VALUES (601,'Mouse','Electronics',500,20),(602,'Keyboard','Electronics',1000,0),(603,'Notebook','Stationery',100,50),(604,'Pen','Stationery',20,100),(605,'Bag','Accessories',800,8);",
    "INSERT INTO orders VALUES (701,101,'2026-03-01','PAID',700),(702,102,'2026-03-01','PAID',1000),(703,101,'2026-03-02','CANCELLED',800),(704,103,'2026-03-03','PENDING',120),(705,105,'2026-03-03','PAID',500);",
    "INSERT INTO order_items VALUES (701,601,1,500),(701,603,2,100),(702,602,1,1000),(703,605,1,800),(704,603,1,100),(704,604,1,20),(705,601,1,500);",
    "INSERT INTO order_payments VALUES (801,701,700,'SUCCESS'),(802,702,1000,'SUCCESS'),(803,703,800,'REFUNDED'),(804,704,120,'FAILED'),(805,705,500,'SUCCESS');",
    "INSERT INTO refunds VALUES (901,703,800,'SUCCESS');",
    "INSERT INTO api_audit VALUES (1,'req-a',701,200,700,'OK'),(2,'req-b',702,200,990,'OK'),(3,'req-c',704,202,120,'OK'),(4,'req-c',704,202,120,'OK'),(5,'req-d',999,200,50,'OK'),(6,'req-e',NULL,500,NULL,'ERROR');",
    "INSERT INTO employee_stage VALUES (1,'anil@example.test',10,60000),(2,'anil@example.test',10,60000),(3,NULL,20,50000),(4,'bad@example.test',99,-100);"
  ].join('\n');

  const LESSON_GUIDES = {
    1: { intro: 'Learn what a database stores, what a DBMS manages, and why relational databases organise information into related tables.', points: ['Tell the difference between a database, a DBMS and an RDBMS.', 'Recognise tables, rows, columns and relationships in a simple business system.'] },
    2: { intro: 'Set up a local SQL environment and understand the connection between the database server, a client and a schema.', points: ['Connect to a database safely with the right credentials.', 'Create and select a schema before running queries.'] },
    3: { intro: 'Design tables that represent real entities and select data types that preserve valid values.', points: ['Choose text, numeric, date and boolean-like data types.', 'Understand nullable columns and how table design affects queries.'] },
    4: { intro: 'Use data-definition and data-manipulation statements to create tables and safely change their contents.', points: ['Know when to use CREATE, INSERT, UPDATE and DELETE.', 'Use WHERE with changes so you do not affect unintended rows.'] },
    5: { intro: 'Retrieve only the columns you need and remove duplicate results when the question calls for unique values.', points: ['Write SELECT queries with clear column lists and aliases.', 'Use DISTINCT only when duplicate values are not meaningful.'] },
    6: { intro: 'Filter rows using comparisons so a query returns precisely the requested slice of data.', points: ['Use =, <>, >, >=, < and <= correctly.', 'Separate row filters from column selection.'] },
    7: { intro: 'Combine conditions without changing the intended logic of the business rule.', points: ['Use AND, OR and NOT with deliberate parentheses.', 'Predict which records match before running the query.'] },
    8: { intro: 'Match patterns, sets and ranges while handling NULL values correctly.', points: ['Use LIKE, IN and BETWEEN for readable filters.', 'Use IS NULL and IS NOT NULL instead of equality checks with NULL.'] },
    9: { intro: 'Present a reliable result order and return one predictable page of data at a time.', points: ['Use ORDER BY with a deterministic tie-breaker.', 'Use LIMIT and OFFSET for controlled result windows.'] },
    10: { intro: 'Summarise many rows into useful business metrics.', points: ['Use COUNT, SUM, AVG, MIN and MAX at the correct result grain.', 'Understand the difference between COUNT(*) and COUNT(column).'] },
    11: { intro: 'Group rows before summarising them so each output row has a meaningful business label.', points: ['Choose the columns that define one output row.', 'Keep non-aggregated selected columns in GROUP BY.'] },
    12: { intro: 'Filter grouped results after an aggregate calculation is made.', points: ['Use WHERE before grouping and HAVING after grouping.', 'Write conditions such as departments with more than five employees.'] },
    13: { intro: 'Transform stored values into useful reporting values without changing the source data.', points: ['Use text, date and numeric functions deliberately.', 'Give calculated fields clear aliases for readers and tests.'] },
    14: { intro: 'Protect data quality through unique identifiers, relationships and validation rules.', points: ['Identify primary keys and foreign keys.', 'Explain how constraints prevent invalid records.'] },
    15: { intro: 'Return records only when a matching relationship exists on both sides of a join.', points: ['Write INNER JOIN with an explicit join condition.', 'Check for accidental row multiplication.'] },
    16: { intro: 'Keep every record from the left table even when the right table has no matching row.', points: ['Recognise unmatched rows as NULL values on the right side.', 'Use LEFT JOIN for missing-relationship checks.'] },
    17: { intro: 'Understand the right-sided form of an outer join and when reversing table order improves readability.', points: ['Explain how RIGHT JOIN mirrors LEFT JOIN.', 'Choose a join direction that makes the preserved table obvious.'] },
    18: { intro: 'Return all matching and unmatched records, including the MySQL approach to full outer join behaviour.', points: ['Understand what a full outer join should return.', 'Combine left and right unmatched sets when the engine lacks FULL OUTER JOIN.'] },
    19: { intro: 'Join a table to itself for hierarchies and use cross joins only when every combination is intended.', points: ['Use aliases in a self join to separate roles.', 'Estimate cross-join row counts before running one.'] },
    20: { intro: 'Build multi-table queries one relationship at a time and validate the result grain after every join.', points: ['Trace keys through a chain of tables.', 'Use join conditions that prevent duplicate facts.'] },
    21: { intro: 'Use one query inside another when a result needs to drive a second filter, comparison or calculation.', points: ['Choose between scalar, list and table subqueries.', 'Keep a subquery focused on one purpose.'] },
    22: { intro: 'Evaluate a subquery once for each outer row when the question depends on that row.', points: ['Reference outer-query columns intentionally.', 'Know when a join or window function may be clearer.'] },
    23: { intro: 'Combine compatible result sets while deciding whether duplicate rows should be preserved.', points: ['Use UNION to remove duplicates and UNION ALL to keep them.', 'Align column order and data types across both queries.'] },
    24: { intro: 'Turn business rules into readable conditional columns.', points: ['Build mutually exclusive CASE branches in the correct order.', 'Give derived categories clear names.'] },
    25: { intro: 'Name intermediate results to make complex queries easier to read, review and test.', points: ['Write a CTE with WITH and query it below.', 'Split a multi-step calculation into understandable stages.'] },
    26: { intro: 'Calculate across related rows without collapsing them into one result per group.', points: ['Use OVER with PARTITION BY and ORDER BY.', 'Separate window calculations from GROUP BY summaries.'] },
    27: { intro: 'Rank rows predictably and understand how ties affect row numbers and ranks.', points: ['Choose ROW_NUMBER, RANK or DENSE_RANK for the requirement.', 'Include a deterministic ordering rule.'] },
    28: { intro: 'Improve query reliability and performance through reusable views, indexes and inspection.', points: ['Use a view to expose a stable query interface.', 'Know that indexes help reads but add write cost.'] },
    29: { intro: 'Keep related changes safe by treating them as one all-or-nothing unit of work.', points: ['Explain atomicity, consistency, isolation and durability.', 'Use commit and rollback intentionally in test scenarios.'] },
    30: { intro: 'Move repeated database logic close to the data while keeping behaviour observable and testable.', points: ['Know the roles of stored procedures and triggers.', 'Avoid hidden side effects when validating data changes.'] },
    31: { intro: 'Apply testing thinking to tables, transformations and reports.', points: ['Check schema, values, completeness and business rules.', 'Create positive, negative and boundary test cases.'] },
    32: { intro: 'Compare API contracts with database truth without relying on manual inspection.', points: ['Match keys, expected fields and calculated totals.', 'Report missing, extra and mismatched records clearly.'] },
    33: { intro: 'Find quality defects caused by duplicates, missing relationships and invalid values.', points: ['Use GROUP BY and HAVING to identify duplicates.', 'Use joins and NULL checks to find integrity gaps.'] },
    34: { intro: 'Validate money movements and status changes with the caution required in banking-style domains.', points: ['Check balances, approvals, payments and refunds.', 'Use transaction dates and statuses to validate the workflow.'] },
    35: { intro: 'Connect browser automation to data checks while keeping tests deterministic and safe.', points: ['Use TypeScript test code to query or verify seeded data.', 'Keep test data isolated so tests do not affect each other.'] },
    36: { intro: 'Practise end-to-end scenarios that combine SQL, business rules and clear defect reporting.', points: ['Translate a product workflow into data assertions.', 'Explain the evidence for a defect with reproducible queries.'] },
    37: { intro: 'Prepare for SQL interview questions by explaining choices, trade-offs and result shapes.', points: ['Practise concise explanations as well as syntax.', 'Use the challenge library to rehearse common patterns.'] },
    38: { intro: 'Work through the full set of 50 practical coding problems in increasing complexity.', points: ['Attempt a question before opening its reference answer.', 'Use the browser lab to validate each result against the sample data.'] },
    39: { intro: 'Handle SDET scenarios where the correct answer is a validation approach, not only a query.', points: ['Clarify the system behaviour and test oracle first.', 'Explain data risks, edge cases and evidence.'] },
    40: { intro: 'Simulate a technical interview: read the question, think aloud, write SQL and verify the result.', points: ['Work without hints first, then review your approach.', 'Practise trade-offs, performance and follow-up questions.'] }
  };

  const elements = {
    status: document.getElementById('labStatus'), roadmap: document.getElementById('roadmapModules'), capstones: document.getElementById('capstoneList'),
    controls: document.querySelector('.control-bar'), taskBanner: document.querySelector('.task-banner'), workspace: document.querySelector('.workspace'),
    learningView: document.getElementById('learningView'), learningModules: document.getElementById('learningModules'), learningProgress: document.getElementById('learningProgress'), startLearningPractice: document.getElementById('startLearningPractice'),
    select: document.getElementById('challengeSelect'), level: document.getElementById('challengeLevel'), topic: document.getElementById('challengeTopic'),
    title: document.getElementById('challengeTitle'), prompt: document.getElementById('challengePrompt'), hint: document.getElementById('hintBox'),
    solution: document.getElementById('solutionBox'), solutionQuery: document.getElementById('solutionQuery'), showHint: document.getElementById('showHint'),
    showSolution: document.getElementById('showSolution'), copySolution: document.getElementById('copySolution'), complete: document.getElementById('markComplete'),
    progress: document.getElementById('progressText'), editor: document.getElementById('sqlEditor'), run: document.getElementById('runQuery'),
    check: document.getElementById('checkQuery'), reset: document.getElementById('resetLab'), result: document.getElementById('resultPanel'), modeMessage: document.getElementById('modeMessage'),
    schemaExplorer: document.getElementById('schemaExplorer'), tableModal: document.getElementById('tableModal'),
    tableModalTitle: document.getElementById('tableModalTitle'), tableModalBody: document.getElementById('tableModalBody'),
    closeTableModal: document.getElementById('closeTableModal')
  };

  let catalog;
  let database;
  let currentProblem;
  let mode = 'practice';
  let completed = new Set();
  let drafts = {};
  let selectedChapter = 1;

  const escapeHtml = value => String(value === null ? 'NULL' : value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[character]));
  const problemLabel = problem => String(problem.id).padStart(2, '0') + ' · ' + problem.title;
  const sqlForLab = query => query.replace(/NOT\(a[.]reported_total<=>o[.]total\)/g, 'a.reported_total IS NOT o.total');

  const restoreProgress = () => {
    try {
      completed = new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]').map(Number));
      drafts = JSON.parse(localStorage.getItem(DRAFTS_KEY) || '{}');
    } catch (_) {
      completed = new Set();
      drafts = {};
    }
  };
  const saveProgress = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
    localStorage.setItem(DRAFTS_KEY, JSON.stringify(drafts));
  };
  const setStatus = (message, state) => {
    elements.status.textContent = message;
    elements.status.dataset.state = state || '';
  };
  const setMode = nextMode => {
    mode = nextMode;
    document.body.dataset.mode = mode;
    const isLearning = mode === 'learn';
    elements.controls.hidden = isLearning;
    elements.taskBanner.hidden = isLearning;
    elements.workspace.hidden = isLearning;
    elements.learningView.hidden = !isLearning;
    document.querySelectorAll('[data-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    elements.showHint.disabled = mode === 'mock';
    elements.showSolution.disabled = mode === 'mock';
    elements.hint.hidden = true;
    elements.solution.hidden = true;
    if (mode === 'learn') elements.modeMessage.textContent = 'Learn mode shows the hint first. Read it, predict the rows, then run your own query.';
    else if (mode === 'mock') elements.modeMessage.textContent = 'Mock interview mode hides hints and reference SQL. Explain your query choices aloud.';
    else elements.modeMessage.textContent = 'Write the query yourself. Use the reference only after you can explain your approach.';
  };

  const relatedProblemsForChapter = chapterNumber => {
    if (chapterNumber >= 37) return catalog.practiceProblems;
    if (chapterNumber >= 31) return catalog.practiceProblems.slice(40, 50);
    if (chapterNumber >= 21) return catalog.practiceProblems.slice(30, 40);
    if (chapterNumber >= 14) return catalog.practiceProblems.slice(20, 30);
    if (chapterNumber >= 10) return catalog.practiceProblems.slice(10, 20);
    return catalog.practiceProblems.slice(0, 10);
  };
  const lessonDetailMarkup = chapterNumber => {
    const chapter = catalog.chapters.find(item => item.number === chapterNumber);
    const guide = LESSON_GUIDES[chapterNumber];
    const related = relatedProblemsForChapter(chapterNumber);
    const concepts = guide.points.map(point => '<li>' + escapeHtml(point) + '</li>').join('');
    const challenges = related.map(problem => '<button class="learning-challenge" type="button" data-open-problem="' + problem.id + '"><small>CHALLENGE ' + String(problem.id).padStart(2, '0') + ' · ' + escapeHtml(problem.topic) + '</small><strong>' + escapeHtml(problem.title) + '</strong><span>Open in practice &rarr;</span></button>').join('');
    return '<li class="lesson-detail"><article aria-label="Chapter ' + String(chapterNumber).padStart(2, '0') + ' learning details"><header><span>CHAPTER ' + String(chapterNumber).padStart(2, '0') + '</span><h4>' + escapeHtml(chapter.title) + '</h4><p>' + escapeHtml(guide.intro) + '</p></header><section class="lesson-concepts"><span>YOU WILL LEARN</span><ul>' + concepts + '</ul></section><section class="related-challenges"><div><span>RELATED PRACTICE</span><p>' + related.length + ' challenge' + (related.length === 1 ? '' : 's') + ' available in the browser lab.</p></div><div class="learning-challenge-list">' + challenges + '</div></section></article></li>';
  };
  const renderRoadmap = () => {
    elements.learningModules.innerHTML = catalog.modules.map((module, index) => {
      const lessons = module.chapters.map(number => {
        const chapter = catalog.chapters.find(item => item.number === number);
        const active = number === selectedChapter;
        const lesson = '<li class="lesson-entry"><button type="button" data-chapter="' + number + '" aria-pressed="' + active + '"' + (active ? ' class="is-active"' : '') + '><b>' + String(number).padStart(2, '0') + '</b><span>' + escapeHtml(chapter.title) + '</span><i aria-hidden="true">&rarr;</i></button></li>';
        return lesson + (active ? lessonDetailMarkup(number) : '');
      }).join('');
      const isOpen = index === 0 || module.chapters.includes(selectedChapter);
      return '<details class="learning-module"' + (isOpen ? ' open' : '') + '><summary><span class="module-number">MODULE ' + escapeHtml(module.number) + '</span><div><h3>' + escapeHtml(module.title) + '</h3><p>' + escapeHtml(module.summary) + '</p></div><small>' + escapeHtml(module.chapterRange) + '<br>' + module.chapters.length + ' lessons</small></summary><ol>' + lessons + '</ol></details>';
    }).join('');
  };
  const renderCapstones = () => {
    elements.capstones.innerHTML = catalog.capstones.map(capstone => '<article class="capstone-card"><span>CAPSTONE ' + escapeHtml(capstone.number) + '</span><h3>' + escapeHtml(capstone.title) + '</h3><p>' + escapeHtml(capstone.description) + '</p></article>').join('');
  };
  const renderProgress = () => {
    const total = catalog.practiceProblems.length;
    const complete = catalog.practiceProblems.filter(problem => completed.has(problem.id)).length;
    elements.progress.textContent = complete + ' of ' + total + ' challenges completed';
    const isComplete = currentProblem && completed.has(currentProblem.id);
    elements.complete.textContent = isComplete ? 'Completed ✓' : 'Mark complete';
    elements.complete.classList.toggle('is-complete', Boolean(isComplete));
    elements.learningProgress.textContent = complete + ' of ' + total + ' practice challenges completed';
  };
  const renderResult = (results, message) => {
    if (!results.length) {
      elements.result.innerHTML = '<p class="result-success">' + escapeHtml(message || 'Statement executed successfully. The query returned no result rows.') + '</p>';
      return;
    }
    const grids = results.map(result => {
      const headings = result.columns.map(column => '<th>' + escapeHtml(column) + '</th>').join('');
      const rows = result.values.map(row => '<tr>' + row.map(value => '<td>' + escapeHtml(value) + '</td>').join('') + '</tr>').join('');
      return '<p class="result-meta">' + result.values.length + ' row' + (result.values.length === 1 ? '' : 's') + ' returned</p><table><thead><tr>' + headings + '</tr></thead><tbody>' + rows + '</tbody></table>';
    }).join('');
    elements.result.innerHTML = (message ? '<p class="result-success">' + escapeHtml(message) + '</p>' : '') + grids;
  };

  const closeSampleRows = () => {
    elements.tableModal.hidden = true;
    document.body.classList.remove('modal-open');
  };
  const showSampleRows = tableName => {
    const table = String(tableName || '');
    if (!/^[a-z_]+$/.test(table)) return;
    try {
      const results = execute('SELECT * FROM ' + table + ' LIMIT 10;');
      const result = results[0];
      if (!result) throw new Error('No sample rows are available for this table.');
      const headings = result.columns.map(column => '<th>' + escapeHtml(column) + '</th>').join('');
      const rows = result.values.map(row => '<tr>' + row.map(value => '<td>' + escapeHtml(value) + '</td>').join('') + '</tr>').join('');
      elements.tableModalTitle.textContent = table.replace(/_/g, ' ') + ' · sample rows';
      elements.tableModalBody.innerHTML = '<p class="result-meta">Showing ' + result.values.length + ' sample row' + (result.values.length === 1 ? '' : 's') + ' from ' + escapeHtml(table) + '.</p><table><thead><tr>' + headings + '</tr></thead><tbody>' + rows + '</tbody></table>';
    } catch (error) {
      elements.tableModalTitle.textContent = table.replace(/_/g, ' ') + ' · sample rows';
      elements.tableModalBody.innerHTML = '<p class="result-error">' + escapeHtml(error.message) + '</p>';
    }
    elements.tableModal.hidden = false;
    document.body.classList.add('modal-open');
    elements.closeTableModal.focus();
  };

  const execute = query => database.exec(sqlForLab(query));
  const normalized = results => results.map(result => result.values);
  const selectProblem = id => {
    currentProblem = catalog.practiceProblems.find(problem => problem.id === Number(id)) || catalog.practiceProblems[0];
    elements.select.value = String(currentProblem.id);
    elements.level.textContent = 'Level ' + currentProblem.level;
    elements.topic.textContent = currentProblem.topic;
    elements.title.textContent = currentProblem.title;
    elements.prompt.textContent = currentProblem.title;
    elements.hint.textContent = currentProblem.hint;
    elements.hint.hidden = true;
    elements.solution.hidden = true;
    elements.showHint.textContent = 'Show a hint';
    elements.showSolution.textContent = 'Reveal reference';
    elements.solutionQuery.textContent = currentProblem.solution;
    elements.editor.value = drafts[currentProblem.id] || '';
    elements.complete.disabled = true;
    elements.result.innerHTML = '<p class="result-empty">Write a SELECT query and choose <strong>Run query</strong>.</p>';
    renderProgress();
    if (mode === 'learn') elements.hint.hidden = false;
  };
  const runQuery = () => {
    const query = elements.editor.value.trim();
    if (!query) {
      elements.result.innerHTML = '<p class="result-error">Write a query before running it.</p>';
      return;
    }
    try {
      const results = execute(query);
      renderResult(results);
      elements.complete.disabled = false;
    } catch (error) {
      elements.result.innerHTML = '<p class="result-error">' + escapeHtml(error.message) + '</p>';
    }
  };
  const checkQuery = () => {
    const query = elements.editor.value.trim();
    if (!query) {
      elements.result.innerHTML = '<p class="result-error">Write a query before checking it.</p>';
      return;
    }
    try {
      const actual = execute(query);
      const expected = execute(currentProblem.solution);
      if (JSON.stringify(normalized(actual)) === JSON.stringify(normalized(expected))) {
        completed.add(currentProblem.id);
        saveProgress();
        elements.complete.disabled = false;
        renderProgress();
        renderResult(actual, 'Correct result. Explain why the query returns this grain before moving on.');
      } else {
        renderResult(actual, 'The query ran, but its result differs from the reference. Recheck the requested columns, filters, grouping and sort order.');
      }
    } catch (error) {
      elements.result.innerHTML = '<p class="result-error">' + escapeHtml(error.message) + '</p>';
    }
  };
  const resetDatabase = () => {
    database.run('DROP TABLE IF EXISTS employee_stage; DROP TABLE IF EXISTS api_audit; DROP TABLE IF EXISTS refunds; DROP TABLE IF EXISTS order_payments; DROP TABLE IF EXISTS order_items; DROP TABLE IF EXISTS orders; DROP TABLE IF EXISTS products; DROP TABLE IF EXISTS ledger; DROP TABLE IF EXISTS payments; DROP TABLE IF EXISTS loans; DROP TABLE IF EXISTS accounts; DROP TABLE IF EXISTS customers; DROP TABLE IF EXISTS employees; DROP TABLE IF EXISTS departments;');
    database.run(LAB_SEED);
    elements.result.innerHTML = '<p class="result-success">Synthetic practice database reset. Your saved progress remains unchanged.</p>';
  };
  const bindEvents = () => {
    elements.select.addEventListener('change', event => selectProblem(event.target.value));
    elements.editor.addEventListener('input', () => {
      if (!currentProblem) return;
      drafts[currentProblem.id] = elements.editor.value;
      saveProgress();
    });
    elements.editor.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        runQuery();
      }
    });
    elements.run.addEventListener('click', runQuery);
    elements.check.addEventListener('click', checkQuery);
    elements.reset.addEventListener('click', resetDatabase);
    elements.schemaExplorer.addEventListener('click', event => {
      const sampleRowsButton = event.target.closest('[data-table]');
      if (sampleRowsButton) showSampleRows(sampleRowsButton.dataset.table);
    });
    elements.closeTableModal.addEventListener('click', closeSampleRows);
    elements.tableModal.addEventListener('click', event => {
      if (event.target.matches('[data-close-modal]')) closeSampleRows();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !elements.tableModal.hidden) closeSampleRows();
    });
    elements.showHint.addEventListener('click', () => {
      const showing = !elements.hint.hidden;
      elements.hint.hidden = showing;
      elements.showHint.textContent = showing ? 'Show a hint' : 'Hide hint';
    });
    elements.showSolution.addEventListener('click', () => {
      const showing = !elements.solution.hidden;
      elements.solution.hidden = showing;
      elements.showSolution.textContent = showing ? 'Reveal reference' : 'Hide reference';
    });
    elements.copySolution.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(currentProblem.solution);
        elements.copySolution.textContent = 'Copied';
        setTimeout(() => { elements.copySolution.textContent = 'Copy solution'; }, 1400);
      } catch (_) {
        elements.copySolution.textContent = 'Copy unavailable';
      }
    });
    elements.complete.addEventListener('click', () => {
      if (!currentProblem) return;
      completed.add(currentProblem.id);
      saveProgress();
      renderProgress();
    });
    elements.startLearningPractice.addEventListener('click', () => setMode('practice'));
    elements.learningModules.addEventListener('click', event => {
      const chapterButton = event.target.closest('[data-chapter]');
      if (chapterButton) {
        selectedChapter = Number(chapterButton.dataset.chapter);
        renderRoadmap();
        return;
      }
      const challengeButton = event.target.closest('[data-open-problem]');
      if (challengeButton) {
        setMode('practice');
        selectProblem(challengeButton.dataset.openProblem);
      }
    });
    document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
  };
  const initialiseDatabase = async () => {
    if (typeof initSqlJs !== 'function') throw new Error('The SQL engine could not load. Check your network connection and reload.');
    const SQL = await initSqlJs({ locateFile: file => CDN_BASE + file });
    database = new SQL.Database();
    database.run(LAB_SEED);
  };
  const start = async () => {
    try {
      const response = await fetch('sql-data.json');
      if (!response.ok) throw new Error('Could not load the SQL practice data.');
      catalog = await response.json();
      restoreProgress();
      renderRoadmap();
      renderCapstones();
      catalog.practiceProblems.forEach(problem => {
        const option = document.createElement('option');
        option.value = String(problem.id);
        option.textContent = problemLabel(problem);
        elements.select.appendChild(option);
      });
      await initialiseDatabase();
      elements.select.disabled = false;
      elements.run.disabled = false;
      elements.check.disabled = false;
      selectProblem(catalog.practiceProblems[0].id);
      bindEvents();
      setMode('practice');
      setStatus('Lab ready — synthetic SQLite database loaded in your browser.', 'ready');
    } catch (error) {
      setStatus(error.message, 'error');
      elements.result.innerHTML = '<p class="result-error">The learning roadmap is available, but the interactive lab could not start. Reload the page through a local server and check your network connection.</p>';
    }
  };
  start();
})();
