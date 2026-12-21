import { test, expect, fits, sizes } from './site';

test('Coding • filters, editor, completion and progress reset', async ({page}) => {
  await page.goto('compiler.html');
  const rows = page.locator('.problem-row');
  await expect(rows.first()).toBeVisible();
  const count = await rows.count();
  await page.getByRole('button',{name:'Switch to dark mode'}).click();
  await page.getByRole('button',{name:'Switch to light mode'}).click();
  await page.getByRole('button',{name:'Easy',exact:true}).click();
  await page.getByRole('button',{name:'Numbers',exact:true}).click();
  expect(await rows.count()).toBeLessThan(count);
  const problem = page.getByRole('button',{name:/whether a number is even or odd/i});
  await problem.click();
  await expect(page.locator('.monaco-editor').first()).toBeVisible({timeout:25000});
  // Unrelated cancellations, including ones from code a learner writes, must surface.
  expect(await page.evaluate(() => {
    const reason = Object.assign(new Error('Canceled'), {name:'Canceled'});
    const event = Object.assign(new Event('unhandledrejection', {cancelable:true}), {reason});
    return window.dispatchEvent(event);
  })).toBe(true);
  await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
  const split = page.locator('#mainResizer');
  await split.press('ArrowRight');
  await expect(split).not.toHaveAttribute('aria-valuenow','42');
  if (await page.evaluate(() => document.fullscreenEnabled)) {
    await page.getByRole('button',{name:'Fullscreen editor'}).click();
    await page.getByRole('button',{name:'Exit fullscreen'}).click();
    await expect(page.getByRole('button',{name:'Fullscreen editor'})).toBeVisible();
  }
  for(const width of sizes) {
    await page.setViewportSize({width,height:900});
    await fits(page);
    await expect(page.locator('#runButton')).toBeVisible();
  }
  await page.locator('#language').selectOption('javascript');
  await expect(page.locator('#fileName')).toHaveText('solution.js');
  await page.locator('#language').selectOption('typescript');
  await page.locator('#resetButton').click();
  await expect(page.locator('#runStatus')).toHaveText('Starter code restored');
  await page.locator('#formatButton').click();
  await expect(page.locator('#formatButton')).toBeEnabled({timeout:20000});
  await page.locator('#checkButton').click();
  await expect(page.locator('#runStatus')).toContainText('examples passed');
  await page.locator('#runButton').click();
  await expect(page.locator('#runStatus')).toHaveText('Finished');
  await page.getByRole('button',{name:'Mark complete'}).click();
  await page.locator('#clearButton').click();
  await expect(page.locator('#output')).toBeEmpty();
  await page.locator('#backToList').click();
  await expect(problem).toContainText('Completed');
  await page.getByRole('button',{name:'Reset all filters'}).click();
  await expect(rows).toHaveCount(count);
  await page.reload();
  await expect(problem).toContainText('Completed');
  await problem.click();
  await page.getByRole('button',{name:'Reset completion'}).click();
  await expect(page.locator('#progressText')).toContainText('0 of');
});

test('SQL • lessons, practice, hint, reference, grading, mock and reset', async ({page}) => {
  await page.goto('sql.html');
  await page.locator('[data-chapter="2"]').click();
  await expect(page.locator('[data-chapter="2"]')).toHaveAttribute('aria-pressed','true');
  await page.getByRole('button',{name:'Practice',exact:true}).click();
  await expect(page.locator('#runQuery')).toBeEnabled({timeout:20000});
  await expect(page.getByRole('heading',{level:1})).toHaveCount(1);
  const sample=page.locator('[data-table="employees"]');
  await sample.click();
  await expect(page.getByRole('dialog')).toContainText('employees');
  await expect(page.locator('#tableModalBody tbody tr')).toHaveCount(9);
  await page.locator('#closeTableModal').click();
  await expect(sample).toBeFocused();
  const split=page.locator('#outputResizer');
  await split.press('ArrowUp');
  const previous=await split.getAttribute('aria-valuenow');
  await split.press('ArrowDown');
  await expect(split).not.toHaveAttribute('aria-valuenow',previous!);
  for (const width of sizes) {
    await page.setViewportSize({width,height:900});
    await fits(page);
  }
  await page.locator('#challengePickerButton').click();
  await page.locator('[data-challenge-id="2"]').click();
  await page.locator('#showHint').click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#showHint')).toBeFocused();
  await page.locator('#showSolution').click();
  const answer = await page.locator('#solutionQuery').innerText();
  await page.locator('#closeAssist').click();
  const editor=page.getByRole('textbox',{name:'SQL query'});
  await editor.fill('SELECT 42 AS answer;');
  await page.locator('#runQuery').click();
  await expect(page.locator('#resultPanel')).toContainText('42');
  await page.locator('#challengePickerButton').click();
  await page.locator('[data-challenge-id="1"]').click();
  await page.locator('#challengePickerButton').click();
  await page.locator('[data-challenge-id="2"]').click();
  await expect(editor).toHaveValue('SELECT 42 AS answer;');
  await page.locator('#runQuery').click();
  await page.locator('#markComplete').click();
  await expect(page.locator('#progressText')).toContainText('1 of');
  await page.locator('#clearEditor').click();
  await expect(editor).toHaveValue('');
  await editor.fill(answer);
  await page.locator('#checkQuery').click();
  await expect(page.locator('#resultPanel')).toContainText('Correct result');
  await page.getByRole('button',{name:'Mock interview'}).click();
  await expect(page.locator('#showSolution')).toBeDisabled();
  await expect(page.locator('#showHint')).toBeDisabled();
  await page.locator('#resetLab').click();
  await expect(page.locator('#progressText')).toContainText('0 of');
  await page.getByRole('button',{name:'Learn',exact:true}).click();
  await expect(page.locator('#lessonReader')).toBeVisible();
});

test('API reader • section navigation, previous, next, last page', async ({page}) => {
  await page.goto('api-learning.html');
  const reader=page.locator('#lessonReader');
  await page.locator('button[data-page="1"]').click();
  await expect(reader.getByRole('button',{name:/Previous page/})).toBeDisabled();
  await reader.getByRole('button',{name:/Next page/}).click();
  await expect(reader).toContainText('PAGE 2 OF 83');
  await reader.getByRole('button',{name:/Previous page/}).click();
  await expect(reader).toContainText('PAGE 1 OF 83');
  await page.locator('summary').filter({hasText:'Workshops and projects'}).click();
  await page.getByRole('button',{name:/Four business projects/}).click();
  await expect(reader).toContainText('Banking and loan management');
  await page.locator('summary').filter({hasText:'INTERVIEW PREP'}).click();
  await page.locator('button[data-page="83"]').click();
  await expect(reader.getByRole('button',{name:/Next page/})).toBeDisabled();
  await page.setViewportSize({width:320,height:844});
  await fits(page);
});
