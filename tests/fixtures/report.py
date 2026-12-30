from html import escape
from pathlib import Path
from .store import TaskStore

store = TaskStore()
store.load()
rows = "".join(
    f'<li><span>{escape(t.name)}</span><b>{"Готово" if t.done else "В работе"}</b></li>'
    for t in store.tasks
) or "<li>Пока нет задач</li>"
page = (
    '<!doctype html><html lang="ru"><head><meta charset="utf-8">'
    '<meta name="viewport" content="width=device-width, initial-scale=1">'
    '<title>Задачи</title><link rel="stylesheet" href="style.css"></head>'
    '<body><main class="page"><h1>Задачи</h1><p>Отчёт из IT Lab</p>'
    '<ul>' + rows + '</ul></main></body></html>'
)
Path("report").mkdir(exist_ok=True)
Path("report/index.html").write_text(page, encoding="utf-8")
print("Готово: report/index.html")
