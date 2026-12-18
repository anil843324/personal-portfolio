# Editing coding practice questions

The coding page reads `dsa-data.json`. Questions are grouped under `easy`, `medium`, and `hard`.
Each question has a title, category, description, input format, output format, constraints and examples.
To add an example, add another object with `input` and `output` to that question's `examples` list.
Use `\n` inside a JSON string for a new line.

Open the site through a local web server, such as VS Code Live Server, so the page can load the JSON file.
The older `problems-data.js` is kept for reference and is no longer used by the coding page.

Add your own values and function calls in the editor; Run executes that code and shows its console output. Check examples calls your `solve(input)` function with each displayed example's input and compares its return value (or, if it returns nothing, its console output). It does not check hidden tests, prove correctness, or support asynchronous output. Your top-level code also runs when checking examples, so avoid side effects there.
