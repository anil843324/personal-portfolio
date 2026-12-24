const CDN_BASE = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.16.0/';
export const LAB_TABLES = Object.freeze(['employees', 'departments', 'customers', 'accounts', 'loans', 'payments', 'ledger', 'products', 'orders', 'order_items', 'order_payments', 'refunds', 'api_audit', 'employee_stage']);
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


// The practice sandbox is writable. Lessons and checks always start from the
// original rows so that a previous UPDATE can never change the answer key.
let engine, sandbox, loading;
export async function ready() {
  if (sandbox) return;
  if (!loading) loading = (async () => {
    if (!window.initSqlJs) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = CDN_BASE + 'sql-wasm.js';
        script.crossOrigin = 'anonymous';
        script.onload = resolve;
        script.onerror = () => reject(new Error('SQLite could not load. Check your connection and retry.'));
        document.head.append(script);
      });
    }
    engine = await window.initSqlJs({locateFile:file => CDN_BASE + file});
    resetDatabase();
  })().finally(() => { loading = null; });
  await loading;
}

function create() {
  const db = new engine.Database();
  db.run(LAB_SEED);
  return db;
}
export function resetDatabase() {
  sandbox?.close();
  sandbox = create();
}

export function tablesFor(sql) {
  return LAB_TABLES.filter(name => new RegExp('(?:from|join|into|update)\\s+'+name+'\\b','i').test(sql));
}

// Keep column metadata even for an empty SELECT (several defect checks
// correctly return zero rows). sql.js exec() normally drops such results.
export function execute(sql, mode = 'sandbox') {
  if (!sql.trim()) throw Error('Write a query first.');
  if (!sandbox) throw Error('SQLite is still loading. Retry in a moment.');
  const db = mode === 'sandbox' ? sandbox : create();
  try {
    if (mode === 'check') db.run('PRAGMA query_only=ON');
    const start = performance.now(), sets = [];
    let statements = 0;
    for (const stmt of db.iterateStatements(sql)) {
      const columns = stmt.getColumnNames(), values = [];
      statements++;
      if (mode === 'check' && (statements > 1 || !columns.length)) {
        throw Error('Check a single read-only query. Use Run Query to experiment with other statements.');
      }
      while (stmt.step()) {
        if (values.length >= 5000) throw Error('More than 5,000 rows. Narrow the result with a filter or LIMIT.');
        values.push(stmt.get());
      }
      if (columns.length) sets.push({columns, values});
    }
    if (!statements) throw Error('Enter a SQL statement after the comments.');
    return {sets, ms: (performance.now()-start).toFixed(1)};
  } catch (err) {
    if (/<=>|^\s*(?:USE |CREATE (?:DATABASE|PROCEDURE)|SHOW |CALL |DELIMITER )/i.test(sql)) {
      throw Error('This is MySQL syntax. The lab runs SQLite. Use IS for NULL-safe equality and IS NOT for inequality. Server commands require a MySQL client.');
    }
    throw err;
  } finally {
    if (db !== sandbox) db.close();
  }
}
export const expected = item => execute(item.solution,'check').sets[0];
const same = (a,b) => a === b || (typeof a === 'number' && typeof b === 'number' &&
  Number.isFinite(a) && Number.isFinite(b) && Math.abs(a-b) < 1e-8);
const equalRow = (a,b) => a.every((v,i) => same(v,b[i]));

export function compare(item, actual) {
  const target = expected(item);
  if (!actual) return {message:'Return a result set with the requested columns.'};
  const names = target.columns.map(n=>n.toLowerCase());
  const map = names.map(n=>actual.columns.findIndex(c=>c.toLowerCase()===n));
  if (map.includes(-1) || map.length !== actual.columns.length) {
    return {message:`You returned ${actual.columns.length} ${actual.columns.length===1?'column':'columns'}. Select only ${target.columns.join(', ')}. Check each required alias.`};
  }
  const rows = actual.values.map(row => map.map(i=>row[i]));
  const remaining = [...target.values], extra = [];
  rows.forEach((row,i) => {
    const match = remaining.findIndex(r=>equalRow(row,r));
    if (match < 0) extra.push(i);
    else remaining.splice(match,1); // Match each occurrence exactly once.
  });
  if (extra.length || remaining.length) {
    const sizes = `Your query returned ${rows.length} ${rows.length===1?'row':'rows'}. Expected ${target.values.length}.`;
    return {extra, message:`${sizes} ${remaining.length} missing · ${extra.length} extra or mismatched. Check filters, duplicate rows, NULLs and grouping.`};
  }
  if (item.order && rows.some((row,i)=>!equalRow(row,target.values[i]))) {
    return {message:'The values match. Sort by '+item.order+' to put the rows in the requested order.'};
  }
  return {ok:true, message:'The columns, values and required order match.'};
}

const quote = name => '"' + name.replaceAll('"','""') + '"';
export function rows(name) {
  return execute('SELECT * FROM '+quote(name)).sets[0];
}
export function schema() {
  const list = sandbox.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'")[0]?.values || [];
  return list.map(([name])=>{
    const table=quote(name);
    const columns=sandbox.exec('PRAGMA table_info('+table+')')[0].values;
    const keys=sandbox.exec('PRAGMA foreign_key_list('+table+')')[0]?.values || [];
    return {name, count:sandbox.exec('SELECT COUNT(*) FROM '+table)[0].values[0][0],
      columns: columns.map(([,field,type,,,pk])=>({field,type,pk, fk:keys.filter(k=>k[3]===field).map(k=>k[2]+'.'+k[4])}))};
  });
}

// This dataset intentionally contains orphan records. Display only links
// observed in course JOIN predicates, separately from declared foreign keys.
export function joins(items, tables) {
  const links = new Set();
  const exists = (name,field) => tables.some(t=>t.name===name && t.columns.some(c=>c.field===field));
  for (const {solution} of items) {
    const aliases = new Map();
    for (const [,name,alias] of solution.matchAll(/\b(?:FROM|JOIN)\s+(\w+)\s+(\w+)/gi)) aliases.set(alias,name);
    for (const [,a,x,b,y] of solution.matchAll(/(\w+)\.(\w+)\s*=\s*(\w+)\.(\w+)/g)) {
      const left=aliases.get(a), right=aliases.get(b);
      if (exists(left,x) && exists(right,y) && (left!==right || x!==y)) {
        links.add([left+'.'+x,right+'.'+y].sort().join(' ↔ '));
      }
    }
  }
  return [...links].sort();
}
