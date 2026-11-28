// ===== データ（状態） =====
// 画面の表示は、この todos 配列から毎回作り直す。
// 「データを変える → 画面を描き直す」という流れがUI開発の基本。
const STORAGE_KEY = "todos";
let todos = load();          // 例: [{ id: 1, text: "牛乳を買う", done: false }]
let filter = "all";          // all / active / done

// ===== 保存・読み込み（localStorage） =====
// ブラウザに保存しておくと、ページを閉じても内容が残る。
function load() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// ===== HTML要素の取得 =====
const form = document.getElementById("todo-form");
const input = document.getElementById("todo-input");
const list = document.getElementById("todo-list");
const count = document.getElementById("count");
const clearDone = document.getElementById("clear-done");
const filterButtons = document.querySelectorAll(".filters button");

// ===== 画面の描画 =====
function render() {
  // 現在のフィルターに合うタスクだけを選ぶ
  const visible = todos.filter(t =>
    filter === "all" ? true : filter === "done" ? t.done : !t.done
  );

  list.innerHTML = "";
  for (const todo of visible) {
    const li = document.createElement("li");
    if (todo.done) li.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = todo.done;
    checkbox.addEventListener("change", () => toggle(todo.id));

    // textContent を使うので、入力に <script> が含まれていても実行されない（XSS対策）
    const label = document.createElement("span");
    label.textContent = todo.text;

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "✕";
    del.setAttribute("aria-label", "削除");
    del.addEventListener("click", () => remove(todo.id));

    li.append(checkbox, label, del);
    list.append(li);
  }

  const remaining = todos.filter(t => !t.done).length;
  count.textContent = `残り ${remaining} 件`;

  filterButtons.forEach(b => b.classList.toggle("active", b.dataset.filter === filter));
}

// ===== 操作（追加・切替・削除） =====
function add(text) {
  todos.push({ id: Date.now(), text, done: false });
  save();
  render();
}
function toggle(id) {
  const t = todos.find(t => t.id === id);
  if (t) t.done = !t.done;
  save();
  render();
}
function remove(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

// ===== イベント =====
form.addEventListener("submit", e => {
  e.preventDefault();                 // ページのリロードを防ぐ
  const text = input.value.trim();
  if (!text) return;
  add(text);
  input.value = "";
  input.focus();
});

filterButtons.forEach(b =>
  b.addEventListener("click", () => {
    filter = b.dataset.filter;
    render();
  })
);

clearDone.addEventListener("click", () => {
  todos = todos.filter(t => !t.done);
  save();
  render();
});

render();
