(() => {
  'use strict';

  const CDN_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.16.0/';
  const STORAGE_KEY = 'sql-lab-progress-v1';
  const DRAFTS_KEY = 'sql-lab-drafts-v1';
  const LAB_TABLES = Object.freeze(['employees', 'departments', 'customers', 'accounts', 'loans', 'payments', 'ledger', 'products', 'orders', 'order_items', 'order_payments', 'refunds', 'api_audit', 'employee_stage']);
  const SQL_KEYWORDS = Object.freeze([
    ['SELECT', 'SELECT ', 'SQL keyword'], ['FROM', 'FROM ', 'SQL keyword'], ['WHERE', 'WHERE ', 'SQL keyword'], ['AND', 'AND ', 'SQL keyword'], ['OR', 'OR ', 'SQL keyword'],
    ['ORDER BY', 'ORDER BY ', 'SQL keyword'], ['GROUP BY', 'GROUP BY ', 'SQL keyword'], ['HAVING', 'HAVING ', 'SQL keyword'], ['INNER JOIN', 'INNER JOIN ', 'SQL keyword'],
    ['LEFT JOIN', 'LEFT JOIN ', 'SQL keyword'], ['JOIN', 'JOIN ', 'SQL keyword'], ['ON', 'ON ', 'SQL keyword'], ['AS', 'AS ', 'SQL keyword'], ['DISTINCT', 'DISTINCT ', 'SQL keyword'],
    ['INSERT INTO', 'INSERT INTO ', 'SQL keyword'], ['VALUES', 'VALUES ', 'SQL keyword'], ['UPDATE', 'UPDATE ', 'SQL keyword'], ['SET', 'SET ', 'SQL keyword'],
    ['DELETE FROM', 'DELETE FROM ', 'SQL keyword'], ['LIMIT', 'LIMIT ', 'SQL keyword'], ['OFFSET', 'OFFSET ', 'SQL keyword'], ['COUNT(*)', 'COUNT(*)', 'SQL function'],
    ['SUM()', 'SUM()', 'SQL function'], ['AVG()', 'AVG()', 'SQL function'], ['MIN()', 'MIN()', 'SQL function'], ['MAX()', 'MAX()', 'SQL function']
  ].map(([label, insert, detail]) => ({ label, insert, detail, type: 'keyword' })));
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

  const LEARNING_CONTEXTS = [
    { through: 4, analogy: 'Think of the lab as a set of connected spreadsheets. Each table stores one kind of thing, and an ID lets another table refer to it without copying every detail.', mistake: 'A database is not one table. It can hold many related tables, rules and queries.', qa: 'In QA, start with the exact row you need to validate, then identify its key and related tables.', examples: [{ title: 'Read three employee records', query: 'SELECT emp_id, emp_name, dept_id FROM employees ORDER BY emp_id LIMIT 3;', explanation: 'FROM chooses the table; SELECT chooses the columns; ORDER BY makes the first rows predictable.' }, { title: 'Read departments and their identifiers', query: 'SELECT dept_id, dept_name FROM departments ORDER BY dept_id;', explanation: 'Department IDs are stable references that let employee rows point to one department.' }, { title: 'Find the employee count', query: 'SELECT COUNT(*) AS employee_count FROM employees;', explanation: 'COUNT(*) counts records, not columns, so it is useful for a quick dataset check.' }] },
    { through: 9, analogy: 'A filter is like asking a librarian for books that match a very precise description. Every condition narrows the shelf of records you can see.', mistake: 'Using = NULL never finds missing values. Use IS NULL or IS NOT NULL instead.', qa: 'Use filters to prove that the API, UI and database return the same set of records for a given condition.', examples: [{ title: 'Filter employees by salary', query: 'SELECT emp_name, salary FROM employees WHERE salary >= 80000 ORDER BY salary DESC, emp_id;', explanation: 'WHERE keeps only matching rows; the second sort column makes ties deterministic.' }, { title: 'Find incomplete employee records', query: 'SELECT emp_id, emp_name FROM employees WHERE email IS NULL OR dept_id IS NULL ORDER BY emp_id;', explanation: 'IS NULL finds missing data, and OR keeps a row when either required value is absent.' }] },
    { through: 13, analogy: 'Aggregates are a calculator for a group of rows. GROUP BY decides the labels on the calculator display.', mistake: 'Do not mix row filters and aggregate filters. WHERE runs before grouping; HAVING runs after it.', qa: 'Use aggregate checks to compare expected counts, totals and category-level reporting values.', examples: [{ title: 'Count employees in every department', query: 'SELECT dept_id, COUNT(*) AS employee_count FROM employees GROUP BY dept_id ORDER BY dept_id;', explanation: 'Each department ID becomes one output row with its employee total.' }, { title: 'Keep only groups with two or more employees', query: 'SELECT dept_id, COUNT(*) AS employee_count FROM employees GROUP BY dept_id HAVING COUNT(*) >= 2 ORDER BY dept_id;', explanation: 'HAVING tests the count after each department group has been created.' }] },
    { through: 20, analogy: 'A join is matching two labelled spreadsheets using a shared ID. The join type decides which unmatched rows still stay visible.', mistake: 'A missing or incorrect join condition can multiply rows and create a false total.', qa: 'Use joins to locate missing relationships, such as employees without a department or orders without a customer.', examples: [{ title: 'Match employees to their departments', query: 'SELECT e.emp_name, d.dept_name FROM employees e INNER JOIN departments d ON d.dept_id = e.dept_id ORDER BY e.emp_id;', explanation: 'INNER JOIN keeps employees that have a matching department record.' }, { title: 'Keep employees even when a department is missing', query: "SELECT e.emp_name, COALESCE(d.dept_name, 'Unassigned') AS department FROM employees e LEFT JOIN departments d ON d.dept_id = e.dept_id ORDER BY e.emp_id;", explanation: 'LEFT JOIN preserves every employee and shows a clear label where the relationship is missing.' }] },
    { through: 30, analogy: 'Advanced SQL lets you name smaller steps, compare a row with its peers and reuse a result instead of writing one giant query.', mistake: 'A complicated query is not automatically better. Keep each step readable and check the result shape after every stage.', qa: 'Use CTEs and windows when a validation needs detail rows plus a comparison to a group or running total.', examples: [{ title: 'Compare each salary with the department average', query: 'SELECT emp_name, dept_id, salary, ROUND(AVG(salary) OVER (PARTITION BY dept_id), 0) AS department_average FROM employees WHERE dept_id IS NOT NULL ORDER BY dept_id, emp_id;', explanation: 'The window function adds a department metric without collapsing individual employee rows.' }, { title: 'Name paid orders before calculating revenue', query: "WITH paid_orders AS (SELECT customer_id, total FROM orders WHERE status = 'PAID') SELECT customer_id, SUM(total) AS paid_total FROM paid_orders GROUP BY customer_id ORDER BY customer_id;", explanation: 'The CTE gives the filtered dataset a meaningful name before the final aggregation.' }] },
    { through: 36, analogy: 'Database testing is detective work: compare the source of truth with the system output and make every mismatch easy to explain.', mistake: 'Checking only that an API returns 200 is not enough. The data, relationships and calculated totals must also be correct.', qa: 'Turn a business rule into a query that returns only failures, then attach those rows to a defect report.', examples: [{ title: 'Compare API totals with order totals', query: 'SELECT a.request_key, a.order_id, a.reported_total, o.total FROM api_audit a LEFT JOIN orders o ON o.order_id = a.order_id WHERE a.reported_total IS NOT o.total ORDER BY a.event_id;', explanation: 'This validation query exposes records where the reported API total differs from the database total.' }, { title: 'Find duplicate staged email records', query: 'SELECT email, COUNT(*) AS duplicate_count FROM employee_stage WHERE email IS NOT NULL GROUP BY email HAVING COUNT(*) > 1;', explanation: 'GROUP BY plus HAVING identifies duplicate business keys before data is promoted.' }] },
    { through: 40, analogy: 'An interview answer is a small story: state the result shape, choose the SQL pattern, validate it, then explain the trade-off.', mistake: 'Do not jump straight into syntax. First say what one result row represents and how you will verify it.', qa: 'Practise describing the check you would automate and the evidence you would capture if it failed.', examples: [{ title: 'Return the highest-paid employees', query: 'SELECT emp_name, salary FROM employees ORDER BY salary DESC, emp_id LIMIT 4;', explanation: 'A stable ordering makes the top-four answer predictable even when salaries tie.' }, { title: 'Find orders without a successful payment', query: "SELECT o.order_id, o.status FROM orders o LEFT JOIN order_payments p ON p.order_id = o.order_id AND p.status = 'SUCCESS' WHERE o.status = 'PAID' AND p.order_id IS NULL ORDER BY o.order_id;", explanation: 'This is a common interview pattern: keep required records, then find the missing matching event.' }] }
  ];

  const elements = {
    status: document.getElementById('labStatus'), roadmap: document.getElementById('roadmapModules'), capstones: document.getElementById('capstoneList'),
    controls: document.querySelector('.control-bar'), taskBanner: document.querySelector('.task-banner'), workspace: document.querySelector('.workspace'),
    learningView: document.getElementById('learningView'), learningModules: document.getElementById('learningModules'), lessonReader: document.getElementById('lessonReader'),
    select: document.getElementById('challengeSelect'), level: document.getElementById('challengeLevel'), topic: document.getElementById('challengeTopic'),
    challengePicker: document.getElementById('challengePicker'), challengePickerButton: document.getElementById('challengePickerButton'), challengePickerValue: document.getElementById('challengePickerValue'),
    challengePickerMenu: document.getElementById('challengePickerMenu'), challengePickerOptions: document.getElementById('challengePickerOptions'),
    title: document.getElementById('challengeTitle'), prompt: document.getElementById('challengePrompt'), hint: document.getElementById('hintBox'),
    solution: document.getElementById('solutionBox'), solutionQuery: document.getElementById('solutionQuery'), showHint: document.getElementById('showHint'),
    showSolution: document.getElementById('showSolution'), copySolution: document.getElementById('copySolution'), clearEditor: document.getElementById('clearEditor'), complete: document.getElementById('markComplete'),
    progress: document.getElementById('progressText'), editor: document.getElementById('sqlEditor'), suggestions: document.getElementById('sqlSuggestions'), outputMeta: document.getElementById('outputMeta'), outputResizer: document.getElementById('outputResizer'), run: document.getElementById('runQuery'),
    check: document.getElementById('checkQuery'), reset: document.getElementById('resetLab'), result: document.getElementById('resultPanel'), modeMessage: document.getElementById('modeMessage'),
    expectedResult: document.getElementById('expectedResult'),
    schemaExplorer: document.getElementById('schemaExplorer'), tableModal: document.getElementById('tableModal'),
    tableModalTitle: document.getElementById('tableModalTitle'), tableModalBody: document.getElementById('tableModalBody'),
    closeTableModal: document.getElementById('closeTableModal'), assistModal: document.getElementById('assistModal'),
    assistModalLabel: document.getElementById('assistModalLabel'), assistModalTitle: document.getElementById('assistModalTitle'), closeAssist: document.getElementById('closeAssist')
  };

  let catalog;
  let moduleSixSource;
  let database;
  let engineLoading = false;
  let dialogOpener;
  let currentProblem;
  let mode = 'learn';
  let completed = new Set();
  let drafts = {};
  let selectedChapter = 1;
  let visibleSuggestions = [];
  let activeSuggestionIndex = -1;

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
    const skip = document.querySelector('.skip-link');
    skip.href = isLearning ? '#lessonReader' : '#sqlEditor';
    skip.textContent = isLearning ? 'Skip to lesson' : 'Skip to SQL editor';
    elements.controls.hidden = isLearning;
    elements.taskBanner.hidden = isLearning;
    elements.workspace.hidden = isLearning;
    elements.learningView.hidden = !isLearning;
    document.querySelectorAll('.mode-switcher [data-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.mode === mode)));
    elements.showHint.disabled = mode === 'mock';
    elements.showSolution.disabled = mode === 'mock';
    if (!isLearning && !database) startPractice();
    closeAssist();
    if (mode === 'learn') elements.modeMessage.textContent = 'Learn mode shows the hint first. Read it, predict the rows, then run your own query.';
    else if (mode === 'mock') elements.modeMessage.textContent = 'Mock interview mode hides hints and reference SQL. Explain your query choices aloud.';
    else elements.modeMessage.textContent = 'Write the query yourself. Use the reference only after you can explain your approach.';
  };

  const learningContextFor = chapterNumber => LEARNING_CONTEXTS.find(context => chapterNumber <= context.through) || LEARNING_CONTEXTS[LEARNING_CONTEXTS.length - 1];
  const exampleGridMarkup = query => {
    try {
      const result = execute(query)[0];
      if (!result) return '<p class="example-result-empty">This example changes no rows.</p>';
      const headings = result.columns.map(column => '<th>' + escapeHtml(column) + '</th>').join('');
      const rows = result.values.slice(0, 10).map(row => '<tr>' + row.map(value => '<td>' + escapeHtml(value) + '</td>').join('') + '</tr>').join('');
      return '<div class="example-result"><span>RESULT GRID / EXPECTED OBSERVATION</span><table><thead><tr>' + headings + '</tr></thead><tbody>' + rows + '</tbody></table><p>' + result.values.length + ' row' + (result.values.length === 1 ? '' : 's') + ' returned.</p></div>';
    } catch (error) {
      return '<p class="example-result-empty">The example result will appear after the lesson database loads.</p>';
    }
  };
  const sourceReaderHeader = (chapter, label, description) => '<header>' + (label ? '<span>' + label + '</span>' : '') + '<h2 id="lessonReaderTitle">' + String(chapter.number).padStart(2, '0') + '. ' + escapeHtml(chapter.title) + '</h2>' + (description ? '<p>' + escapeHtml(description) + '</p>' : '') + '</header>';
  const interviewQuestionsMarkup = chapter => '<article class="lesson-reader-card source-reader"><header><span>INTERVIEW Q&A</span><h2 id="lessonReaderTitle">' + String(chapter.number).padStart(2, '0') + '. ' + escapeHtml(chapter.title) + '</h2><p>Open one answer at a time as you study.</p></header><section class="source-question-list">' + moduleSixSource.interviewQuestions.map(item => '<details><summary><span>' + String(item.number).padStart(3, '0') + '</span><strong>' + escapeHtml(item.question) + '</strong></summary><p>' + escapeHtml(item.answer) + '</p></details>').join('') + '</section></article>';
  const codingProblemsMarkup = chapter => {
    const levels = [1, 2, 3, 4, 5];
    const lists = levels.map(level => {
      const problems = catalog.practiceProblems.filter(problem => problem.level === level);
      const topic = problems[0].topic;
      return '<section class="coding-level"><header><span>LEVEL ' + level + '</span><strong>' + escapeHtml(topic) + '</strong><small>' + problems.length + ' questions</small></header><ol start="' + problems[0].id + '">' + problems.map(problem => '<li>' + escapeHtml(problem.title) + '</li>').join('') + '</ol></section>';
    }).join('');
    return '<article class="lesson-reader-card source-reader">' + sourceReaderHeader(chapter, 'CODING WORKBOOK', 'The complete set of 50 coding problems, grouped by five levels. Read the prompt and plan your answer before writing SQL.') + '<section class="coding-problem-list">' + lists + '</section></article>';
  };
  const scenarioQuestionsMarkup = chapter => '<article class="lesson-reader-card source-reader">' + sourceReaderHeader(chapter, 'SDET SCENARIOS', 'Open a case to study its validation approach and evidence.') + '<section class="source-question-list scenario-list">' + moduleSixSource.scenarioQuestions.map(item => '<details><summary><span>CASE ' + String(item.number).padStart(2, '0') + '</span><strong>' + escapeHtml(item.title) + '</strong></summary><p>' + escapeHtml(item.guidance) + '</p></details>').join('') + '</section></article>';
  const mockInterviewMarkup = chapter => {
    const rounds = [
      { title: 'Foundation', time: '20 minutes', warmup: 'What is SQL? What is a primary key?', problems: [1, 4, 6, 8, 10], theory: '1, 4, 11, 16, 25' },
      { title: 'Joins and grouping', time: '25 minutes', warmup: 'What is GROUP BY? How do you find duplicates?', problems: [13, 21, 23, 25, 27], theory: '36, 39, 42, 47, 50' },
      { title: 'Advanced SQL', time: '30 minutes', warmup: 'How do you find the second-highest distinct salary? What is a CTE?', problems: [32, 34, 37, 39, 40], theory: '40, 57, 60, 63, 65' },
      { title: 'SDET and transactions', time: '30 minutes', warmup: 'Explain ACID. COMMIT versus ROLLBACK?', problems: [41, 42, 46, 48, 50], theory: '75, 76, 89, 92, 95' }
    ];
    const roundCards = rounds.map((round, index) => '<section class="mock-round"><header><span>ROUND ' + String(index + 1).padStart(2, '0') + '</span><h3>' + escapeHtml(round.title) + '</h3><strong>' + escapeHtml(round.time) + '</strong></header><p class="mock-warmup"><b>Warm-up theory:</b> ' + escapeHtml(round.warmup) + '</p><ol>' + round.problems.map(id => { const problem = catalog.practiceProblems.find(item => item.id === id); return '<li><b>' + String(id).padStart(2, '0') + '</b><span>' + escapeHtml(problem.title) + '</span></li>'; }).join('') + '</ol><p class="mock-theory"><b>Related theory:</b> Interview questions ' + escapeHtml(round.theory) + '.</p></section>').join('');
    return '<article class="lesson-reader-card source-reader">' + sourceReaderHeader(chapter, 'MOCK INTERVIEWS', 'Complete one timed round, explain your choices aloud, then score your own answer.') + '<section class="mock-intro"><strong>Scoring rubric</strong><p>2 points: correct SQL, correct result grain, relevant NULL/tie/missing-row handling, and a clear explanation. 1 point: a minor fix or partial logic. 0 points: an incorrect approach.</p></section><div class="mock-rounds">' + roundCards + '</div></article>';
  };
  const sourceLessonMarkup = chapter => {
    if (moduleSixSource) {
      if (chapter.number === 37) return interviewQuestionsMarkup(chapter);
      if (chapter.number === 38) return codingProblemsMarkup(chapter);
      if (chapter.number === 39) return scenarioQuestionsMarkup(chapter);
      if (chapter.number === 40) return mockInterviewMarkup(chapter);
    }
    return '';
  };
  const lessonReaderMarkup = chapterNumber => {
    const chapter = catalog.chapters.find(item => item.number === chapterNumber);
    const sourceMarkup = sourceLessonMarkup(chapter);
    if (sourceMarkup) return sourceMarkup;
    const guide = LESSON_GUIDES[chapterNumber];
    const context = learningContextFor(chapterNumber);
    const concepts = guide.points.map(point => '<li>' + escapeHtml(point) + '</li>').join('');
    const examples = context.examples.map((example, index) => '<details class="worked-example"' + (index === 0 ? ' open' : '') + '><summary><span>EXAMPLE ' + String(index + 1).padStart(2, '0') + '</span><strong>' + escapeHtml(example.title) + '</strong><i>Worked answer</i></summary><div class="worked-answer"><pre>' + escapeHtml(example.query) + '</pre><p><strong>How it works:</strong> ' + escapeHtml(example.explanation) + '</p>' + exampleGridMarkup(example.query) + '</div></details>').join('');
    return '<article class="lesson-reader-card" aria-label="Chapter ' + String(chapterNumber).padStart(2, '0') + ' learning details"><header><span>PART ' + String(chapterNumber).padStart(2, '0') + ' / SQL LEARNING</span><h2 id="lessonReaderTitle">' + String(chapterNumber).padStart(2, '0') + '. ' + escapeHtml(chapter.title) + '</h2></header><section class="lesson-explanation"><h3>Concept in simple English</h3><p>' + escapeHtml(guide.intro) + '</p></section><section class="lesson-analogy"><strong>Think of it like this</strong><p>' + escapeHtml(context.analogy) + '</p></section><section class="lesson-concepts"><span>WHAT YOU WILL LEARN</span><ul>' + concepts + '</ul></section><section class="worked-examples"><h3>Worked examples</h3>' + examples + '</section><section class="lesson-mistake"><h3>Common mistake</h3><p>' + escapeHtml(context.mistake) + '</p></section><section class="lesson-qa"><strong>Use it in QA</strong><p>' + escapeHtml(context.qa) + '</p></section></article>';
  };
  const renderRoadmap = () => {
    elements.learningModules.innerHTML = catalog.modules.map((module, index) => {
      const lessons = module.chapters.map(number => {
        const chapter = catalog.chapters.find(item => item.number === number);
        const active = number === selectedChapter;
        return '<li class="lesson-entry"><button type="button" data-chapter="' + number + '" aria-pressed="' + active + '"' + (active ? ' class="is-active"' : '') + '><b>' + String(number).padStart(2, '0') + '</b><span>' + escapeHtml(chapter.title) + '</span></button></li>';
      }).join('');
      const isOpen = index === 0 || module.chapters.includes(selectedChapter);
      return '<details class="course-module"' + (isOpen ? ' open' : '') + '><summary><span>MODULE ' + escapeHtml(module.number) + '</span><strong>' + escapeHtml(module.title) + '</strong><i>' + module.chapters.length + '</i></summary><ol class="course-lesson-list">' + lessons + '</ol></details>';
    }).join('');
    elements.lessonReader.innerHTML = lessonReaderMarkup(selectedChapter);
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
  };
  const renderResult = (results, message) => {
    elements.result.scrollTop = 0;
    elements.result.scrollLeft = 0;
    if (!results.length) {
      elements.outputMeta.textContent = 'Statement completed with no result rows';
      elements.result.innerHTML = '<p class="result-success">' + escapeHtml(message || 'Statement executed successfully. The query returned no result rows.') + '</p>';
      return;
    }
    const rowCount = results.reduce((total, result) => total + result.values.length, 0);
    elements.outputMeta.textContent = rowCount + ' row' + (rowCount === 1 ? '' : 's') + ' returned';
    const grids = results.map(result => {
      const headings = result.columns.map(column => '<th>' + escapeHtml(column) + '</th>').join('');
      const rows = result.values.map(row => '<tr>' + row.map(value => '<td>' + escapeHtml(value) + '</td>').join('') + '</tr>').join('');
      return '<p class="result-meta">' + result.values.length + ' row' + (result.values.length === 1 ? '' : 's') + ' returned</p><table><thead><tr>' + headings + '</tr></thead><tbody>' + rows + '</tbody></table>';
    }).join('');
    elements.result.innerHTML = (message ? '<p class="result-success">' + escapeHtml(message) + '</p>' : '') + grids;
  };
  const renderExpectedResult = () => {
    try {
      const result = execute(currentProblem.solution)[0];
      if (!result) {
        elements.expectedResult.innerHTML = '<p>Expected query returns no rows.</p>';
        return;
      }
      const headings = result.columns.map(column => '<th>' + escapeHtml(column) + '</th>').join('');
      const rows = result.values.map(row => '<tr>' + row.map(value => '<td>' + escapeHtml(value) + '</td>').join('') + '</tr>').join('');
      elements.expectedResult.innerHTML = '<p class="expected-meta">' + result.values.length + ' expected row' + (result.values.length === 1 ? '' : 's') + '</p><div class="expected-grid"><table><thead><tr>' + headings + '</tr></thead><tbody>' + rows + '</tbody></table></div>';
    } catch (error) {
      elements.expectedResult.innerHTML = '<p>Expected output is unavailable for this challenge.</p>';
    }
  };

  const closeSampleRows = () => {
    elements.tableModal.hidden = true;
    dialogOpener?.focus();
    if (elements.assistModal.hidden) document.body.classList.remove('modal-open');
  };
  const closeAssist = () => {
    if (!elements.assistModal.hidden) dialogOpener?.focus();
    elements.assistModal.hidden = true;
    elements.hint.hidden = true;
    elements.solution.hidden = true;
    elements.hint.classList.remove('is-open');
    elements.solution.classList.remove('is-open');
    elements.showHint.textContent = 'Hint';
    elements.showSolution.textContent = 'Reference';
    elements.showHint.setAttribute('aria-expanded', 'false');
    elements.showSolution.setAttribute('aria-expanded', 'false');
    if (elements.tableModal.hidden) document.body.classList.remove('modal-open');
  };
  const openAssist = type => {
    dialogOpener = type === 'hint' ? elements.showHint : elements.showSolution;
    const isHint = type === 'hint';
    elements.hint.hidden = !isHint;
    elements.solution.hidden = isHint;
    elements.hint.classList.toggle('is-open', isHint);
    elements.solution.classList.toggle('is-open', !isHint);
    elements.assistModalLabel.textContent = isHint ? 'PRACTICE HINT' : 'REFERENCE QUERY';
    elements.assistModalTitle.textContent = isHint ? 'A helpful next step' : 'Reference solution';
    elements.assistModal.hidden = false;
    elements.showHint.setAttribute('aria-expanded', String(isHint));
    elements.showSolution.setAttribute('aria-expanded', String(!isHint));
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => elements.closeAssist.focus());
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
  const closeSuggestions = () => {
    visibleSuggestions = [];
    activeSuggestionIndex = -1;
    elements.suggestions.hidden = true;
    elements.suggestions.innerHTML = '';
  };
  const positionSuggestions = beforeCursor => {
    const styles = getComputedStyle(elements.editor);
    const lineHeight = parseFloat(styles.lineHeight) || 26;
    const fontSize = parseFloat(styles.fontSize) || 16;
    const paddingTop = parseFloat(styles.paddingTop) || 16;
    const line = beforeCursor.split('\n').length - 1;
    const column = beforeCursor.slice(beforeCursor.lastIndexOf('\n') + 1).length;
    const maxTop = Math.max(12, elements.editor.clientHeight - 178);
    const maxLeft = Math.max(48, elements.editor.clientWidth - 302);
    const top = Math.min(maxTop, Math.max(12, paddingTop + (line * lineHeight) - elements.editor.scrollTop + lineHeight + 2));
    const left = Math.min(maxLeft, Math.max(48, 62 + (column * fontSize * .61) - elements.editor.scrollLeft));
    elements.suggestions.style.top = top + 'px';
    elements.suggestions.style.left = left + 'px';
  };
  const updateSuggestions = () => {
    const cursor = elements.editor.selectionStart;
    const beforeCursor = elements.editor.value.slice(0, cursor);
    const match = beforeCursor.match(/([a-z_][a-z0-9_]*)$/i);
    if (!match) return closeSuggestions();
    const prefix = match[1].toLowerCase();
    const expectsTable = /\b(?:from|join|update|into)\s+[a-z_0-9]*$/i.test(beforeCursor);
    const tableSuggestions = LAB_TABLES.map(table => ({ label: table, insert: table, detail: 'Database table', type: 'table' }));
    const candidates = expectsTable ? tableSuggestions : [...SQL_KEYWORDS, ...tableSuggestions];
    visibleSuggestions = candidates.filter(item => item.label.toLowerCase().startsWith(prefix) && item.label.toLowerCase() !== prefix).slice(0, 7);
    if (!visibleSuggestions.length) return closeSuggestions();
    activeSuggestionIndex = 0;
    elements.suggestions.innerHTML = visibleSuggestions.map((item, index) => '<button type="button" class="sql-suggestion' + (index === activeSuggestionIndex ? ' is-active' : '') + '" data-suggestion-index="' + index + '" role="option" aria-selected="' + String(index === activeSuggestionIndex) + '"><b>' + escapeHtml(item.label) + '</b><span>' + escapeHtml(item.detail) + '</span></button>').join('');
    elements.suggestions.hidden = false;
    positionSuggestions(beforeCursor);
  };
  const updateActiveSuggestion = () => {
    elements.suggestions.querySelectorAll('[data-suggestion-index]').forEach((item, index) => {
      const active = index === activeSuggestionIndex;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
  };
  const applySuggestion = suggestion => {
    if (!suggestion) return;
    const cursor = elements.editor.selectionStart;
    const beforeCursor = elements.editor.value.slice(0, cursor);
    const match = beforeCursor.match(/([a-z_][a-z0-9_]*)$/i);
    if (!match) return closeSuggestions();
    const wordStart = cursor - match[1].length;
    elements.editor.setRangeText(suggestion.insert, wordStart, cursor, 'end');
    if (currentProblem) {
      drafts[currentProblem.id] = elements.editor.value;
      saveProgress();
    }
    closeSuggestions();
    elements.editor.focus();
  };
  const renderChallengePicker = () => {
    elements.challengePickerOptions.innerHTML = catalog.practiceProblems.map(problem => '<button type="button" class="challenge-picker-option' + (currentProblem && currentProblem.id === problem.id ? ' is-selected' : '') + '" data-challenge-id="' + problem.id + '" role="option" aria-selected="' + String(Boolean(currentProblem && currentProblem.id === problem.id)) + '"><b>' + String(problem.id).padStart(2, '0') + '</b><span>' + escapeHtml(problem.title) + '</span><i>' + escapeHtml(problem.topic) + '</i></button>').join('');
  };
  const setChallengePickerOpen = open => {
    elements.challengePickerMenu.hidden = !open;
    elements.challengePickerButton.setAttribute('aria-expanded', String(open));
    if (open) {
      renderChallengePicker();
      requestAnimationFrame(() => elements.challengePickerOptions.querySelector('.is-selected, [data-challenge-id]')?.focus());
    }
  };
  const syncChallengePicker = () => {
    if (!currentProblem) return;
    elements.challengePickerValue.textContent = problemLabel(currentProblem);
    renderChallengePicker();
  };
  const highlightRelevantTables = solution => {
    const relevantTables = new Set(LAB_TABLES.filter(table => new RegExp('\\b' + table + '\\b', 'i').test(solution)));
    let firstRelevantCard;
    elements.schemaExplorer.querySelectorAll('.table-card').forEach(card => {
      const table = card.querySelector('[data-table]')?.dataset.table;
      const isRelevant = relevantTables.has(table);
      card.classList.toggle('is-relevant', isRelevant);
      card.toggleAttribute('data-relevant', isRelevant);
      card.open = isRelevant;
      if (isRelevant && !firstRelevantCard) firstRelevantCard = card;
    });
    requestAnimationFrame(() => firstRelevantCard?.scrollIntoView({ block: 'nearest' }));
  };
  const selectProblem = id => {
    currentProblem = catalog.practiceProblems.find(problem => problem.id === Number(id)) || catalog.practiceProblems[0];
    elements.select.value = String(currentProblem.id);
    syncChallengePicker();
    elements.level.textContent = 'Level ' + currentProblem.level;
    elements.topic.textContent = currentProblem.topic;
    elements.title.textContent = currentProblem.title;
    elements.prompt.textContent = currentProblem.title;
    elements.hint.textContent = currentProblem.hint;
    closeAssist();
    elements.solutionQuery.textContent = currentProblem.solution;
    highlightRelevantTables(currentProblem.solution);
    elements.editor.value = drafts[currentProblem.id] || '';
    closeSuggestions();
    elements.complete.disabled = true;
    elements.outputMeta.textContent = 'Run the query to view a result grid';
    elements.result.innerHTML = '<p class="result-empty">Write a SELECT query and choose <strong>Run query</strong>.</p>';
    renderExpectedResult();
    renderProgress();
  };
  const runQuery = () => {
    const query = elements.editor.value.trim();
    if (!query) {
      elements.result.innerHTML = '<p class="result-error">Write a query before running it.</p>';
      elements.outputMeta.textContent = 'Write a query first';
      return;
    }
    try {
      const results = execute(query);
      renderResult(results);
      elements.complete.disabled = false;
    } catch (error) {
      elements.result.innerHTML = '<p class="result-error">' + escapeHtml(error.message) + '</p>';
      elements.outputMeta.textContent = 'Query needs attention';
    }
  };
  const checkQuery = () => {
    const query = elements.editor.value.trim();
    if (!query) {
      elements.result.innerHTML = '<p class="result-error">Write a query before checking it.</p>';
      elements.outputMeta.textContent = 'Write a query first';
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
      elements.outputMeta.textContent = 'Query needs attention';
    }
  };
  const resetDatabase = () => {
    database.run('DROP TABLE IF EXISTS employee_stage; DROP TABLE IF EXISTS api_audit; DROP TABLE IF EXISTS refunds; DROP TABLE IF EXISTS order_payments; DROP TABLE IF EXISTS order_items; DROP TABLE IF EXISTS orders; DROP TABLE IF EXISTS products; DROP TABLE IF EXISTS ledger; DROP TABLE IF EXISTS payments; DROP TABLE IF EXISTS loans; DROP TABLE IF EXISTS accounts; DROP TABLE IF EXISTS customers; DROP TABLE IF EXISTS employees; DROP TABLE IF EXISTS departments;');
    database.run(LAB_SEED);
    completed.clear();
    drafts = {};
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(DRAFTS_KEY);
    selectProblem(currentProblem.id);
    elements.result.innerHTML = '<p class="result-success">Practice data and saved progress reset. Start again with a fresh query.</p>';
  };
  const bindEvents = () => {
    elements.select.addEventListener('change', event => selectProblem(event.target.value));
    elements.challengePickerButton.addEventListener('click', () => setChallengePickerOpen(elements.challengePickerMenu.hidden));
    elements.challengePickerOptions.addEventListener('click', event => {
      const option = event.target.closest('[data-challenge-id]');
      if (!option) return;
      selectProblem(option.dataset.challengeId);
      setChallengePickerOpen(false);
      elements.challengePickerButton.focus();
    });
    document.addEventListener('click', event => {
      if (!elements.challengePicker.contains(event.target)) setChallengePickerOpen(false);
    });
    elements.editor.addEventListener('input', () => {
      if (!currentProblem) return;
      drafts[currentProblem.id] = elements.editor.value;
      saveProgress();
      updateSuggestions();
    });
    elements.editor.addEventListener('keydown', event => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
        event.preventDefault();
        runQuery();
        return;
      }
      if (!elements.suggestions.hidden) {
        if (event.key === 'ArrowDown') {
          event.preventDefault();
          activeSuggestionIndex = (activeSuggestionIndex + 1) % visibleSuggestions.length;
          updateActiveSuggestion();
          return;
        }
        if (event.key === 'ArrowUp') {
          event.preventDefault();
          activeSuggestionIndex = (activeSuggestionIndex - 1 + visibleSuggestions.length) % visibleSuggestions.length;
          updateActiveSuggestion();
          return;
        }
        if (event.key === 'Enter' || event.key === 'Tab') {
          event.preventDefault();
          applySuggestion(visibleSuggestions[activeSuggestionIndex]);
          return;
        }
        if (event.key === 'Escape') {
          event.preventDefault();
          closeSuggestions();
        }
      }
    });
    const blockMockPaste = event => {
      if (mode !== 'mock') return;
      event.preventDefault();
      closeSuggestions();
      elements.result.innerHTML = '<p class="result-error">Paste is disabled in Mock interview mode. Type the query yourself.</p>';
    };
    elements.editor.addEventListener('paste', blockMockPaste);
    elements.editor.addEventListener('drop', blockMockPaste);
    elements.run.addEventListener('click', runQuery);
    elements.check.addEventListener('click', checkQuery);
    elements.clearEditor.addEventListener('click', () => {
      elements.editor.value = '';
      closeSuggestions();
      if (currentProblem) delete drafts[currentProblem.id];
      saveProgress();
      elements.result.innerHTML = '<p class="result-empty">Editor cleared. Write a new query, then choose <strong>Run query</strong>.</p>';
      elements.outputMeta.textContent = 'Editor cleared';
      elements.editor.focus();
    });
    const resizeOutput = wantedOutputHeight => {
      const studio = elements.outputResizer.parentElement;
      const toolbarHeight = studio.querySelector('.editor-toolbar').getBoundingClientRect().height;
      const splitterHeight = elements.outputResizer.getBoundingClientRect().height;
      const minimumEditorHeight = 160;
      const minimumOutputHeight = 155;
      const availableHeight = studio.clientHeight - toolbarHeight - splitterHeight;
      if (availableHeight < minimumEditorHeight + minimumOutputHeight) return;
      const outputHeight = Math.max(minimumOutputHeight, Math.min(availableHeight - minimumEditorHeight, wantedOutputHeight));
      const editorHeight = availableHeight - outputHeight;
      studio.style.gridTemplateRows = toolbarHeight + 'px ' + editorHeight + 'px ' + splitterHeight + 'px ' + outputHeight + 'px';
      elements.outputResizer.setAttribute('aria-valuenow', Math.round(100 * editorHeight / availableHeight));
    };
    elements.outputResizer.addEventListener('keydown', event => {
      if (!['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      resizeOutput(document.querySelector('.output-pane').clientHeight + (event.key === 'ArrowUp' ? 20 : -20));
    });
    elements.outputResizer.addEventListener('pointerdown', event => {
      if (event.button !== 0) return;
      const initialOutputHeight = document.querySelector('.output-pane').getBoundingClientRect().height;
      const startY = event.clientY;
      const stopResize = () => {
        document.body.classList.remove('is-resizing-output');
        window.removeEventListener('pointermove', moveResize);
        window.removeEventListener('pointerup', stopResize);
      };
      const moveResize = moveEvent => resizeOutput(initialOutputHeight + startY - moveEvent.clientY);
      event.preventDefault();
      document.body.classList.add('is-resizing-output');
      elements.outputResizer.setPointerCapture?.(event.pointerId);
      window.addEventListener('pointermove', moveResize);
      window.addEventListener('pointerup', stopResize);
    });
    elements.reset.addEventListener('click', resetDatabase);
    elements.suggestions.addEventListener('mousedown', event => {
      const option = event.target.closest('[data-suggestion-index]');
      if (!option) return;
      event.preventDefault();
      applySuggestion(visibleSuggestions[Number(option.dataset.suggestionIndex)]);
    });
    elements.schemaExplorer.addEventListener('click', event => {
      const sampleRowsButton = event.target.closest('[data-table]');
      if (sampleRowsButton && database) {
        dialogOpener = sampleRowsButton;
        showSampleRows(sampleRowsButton.dataset.table);
      }
    });
    elements.closeTableModal.addEventListener('click', closeSampleRows);
    elements.tableModal.addEventListener('click', event => {
      if (event.target.matches('[data-close-modal]')) closeSampleRows();
    });
    elements.closeAssist.addEventListener('click', closeAssist);
    elements.assistModal.addEventListener('click', event => {
      if (event.target.matches('[data-close-assist]')) closeAssist();
    });
    document.addEventListener('keydown', event => {
      const dialog = document.querySelector('[role="dialog"]:not([hidden])');
      if (dialog && event.key === 'Tab') {
        const buttons = [...dialog.querySelectorAll('button')].filter(button => button.offsetWidth && !button.disabled);
        const first = buttons[0], last = buttons.at(-1);
        if (document.activeElement === (event.shiftKey ? first : last)) {
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        }
      }
      if (event.key !== 'Escape') return;
      if (!elements.tableModal.hidden) closeSampleRows();
      if (!elements.assistModal.hidden) closeAssist();
      if (!elements.challengePickerMenu.hidden) {
        setChallengePickerOpen(false);
        elements.challengePickerButton.focus();
      }
    });
    elements.showHint.addEventListener('click', () => {
      openAssist('hint');
    });
    elements.showSolution.addEventListener('click', () => {
      openAssist('reference');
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
    elements.learningModules.addEventListener('click', event => {
      const chapterButton = event.target.closest('[data-chapter]');
      if (chapterButton) {
        selectedChapter = Number(chapterButton.dataset.chapter);
        renderRoadmap();
        elements.lessonReader.focus({ preventScroll:true });
        elements.lessonReader.scrollIntoView({ block: 'start' });
        return;
      }
    });
    document.querySelectorAll('.mode-switcher [data-mode]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.mode)));
  };
  const initialiseDatabase = async () => {
    if (typeof initSqlJs !== 'function') {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = CDN_BASE + 'sql-wasm.js';
        script.crossOrigin = 'anonymous';
        script.onload = resolve;
        script.onerror = () => reject(new Error('The SQL engine could not load. Check your connection and retry.'));
        document.head.append(script);
      });
    }
    if (typeof initSqlJs !== 'function') throw new Error('The SQL engine could not load. Check your network connection and reload.');
    const SQL = await initSqlJs({ locateFile: file => CDN_BASE + file });
    database = new SQL.Database();
    database.run(LAB_SEED);
  };
  const startPractice = async () => {
    if (engineLoading) return;
    engineLoading = true;
    elements.reset.disabled = elements.showHint.disabled = elements.showSolution.disabled = true;
    try {
      await initialiseDatabase();
      selectProblem(catalog.practiceProblems[0].id);
      elements.select.disabled = elements.challengePickerButton.disabled = false;
      elements.run.disabled = elements.check.disabled = elements.clearEditor.disabled = elements.reset.disabled = false;
      elements.showHint.disabled = elements.showSolution.disabled = mode === 'mock';
      setStatus('Lab ready — synthetic SQLite database loaded in your browser.', 'ready');
    } catch (error) {
      database = undefined;
      setStatus(error.message, 'error');
      elements.result.textContent = 'The SQL engine could not start. Select Practice to retry.';
    } finally {
      engineLoading = false;
    }
  };
  const start = async () => {
    try {
      const [catalogResponse, moduleSixResponse] = await Promise.all([fetch('sql-data.json'), fetch('sql-module-six.json')]);
      if (!catalogResponse.ok) throw new Error('Could not load the SQL practice data.');
      catalog = await catalogResponse.json();
      moduleSixSource = moduleSixResponse.ok ? await moduleSixResponse.json() : null;
      restoreProgress();
      renderCapstones();
      catalog.practiceProblems.forEach(problem => {
        const option = document.createElement('option');
        option.value = String(problem.id);
        option.textContent = problemLabel(problem);
        elements.select.appendChild(option);
      });
      renderRoadmap();
      bindEvents();
      setMode('learn');
    } catch (error) {
      setStatus(error.message, 'error');
      elements.lessonReader.textContent = 'The SQL lessons could not load. Check your connection and reload the page.';
    }
  };
  start();
})();
