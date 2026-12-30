import json
from pathlib import Path

path = Path("tasks.json")
if path.exists():
    try:
        tasks = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        raise SystemExit("Не удалось прочитать tasks.json. Файл не изменён.")
else:
    tasks = []

def save():
    path.write_text(json.dumps(tasks, ensure_ascii=False, indent=2),
                    encoding="utf-8")

while True:
    line = input("task> ").strip()
    command, _, arg = line.partition(" ")
    if command == "add" and arg.strip():
        tasks.append({"name": arg.strip(), "done": False})
        save()
    elif command == "list":
        if not tasks:
            print("Пока нет задач")
        for i, task in enumerate(tasks, 1):
            print(i, task["name"], "готово" if task["done"] else "в работе")
    elif command == "done":
        try:
            number = int(arg)
            if not 1 <= number <= len(tasks):
                raise ValueError
        except ValueError:
            print("Введите существующий номер")
            continue
        tasks[number - 1]["done"] = True
        save()
    elif command == "exit":
        break
    else:
        print("Команды: add ТЕКСТ, list, done НОМЕР, exit")
