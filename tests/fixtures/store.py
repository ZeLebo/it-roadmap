import json
from pathlib import Path
from .model import Task

class TaskStore:
    def __init__(self, path="tasks.json"):
        self.path = Path(path)
        self.tasks = []

    def load(self):
        if not self.path.exists():
            return
        try:
            data = json.loads(self.path.read_text(encoding="utf-8"))
            self.tasks = [Task(x["name"], x["done"]) for x in data]
        except (OSError, ValueError, TypeError, KeyError):
            raise SystemExit("Не удалось прочитать tasks.json. Файл не изменён.")

    def save(self):
        data = [t.to_dict() for t in self.tasks]
        self.path.write_text(json.dumps(data, ensure_ascii=False, indent=2),
                             encoding="utf-8")

    def add(self, name):
        self.tasks.append(Task(name))
        self.save()

    def finish(self, number):
        if not 1 <= number <= len(self.tasks):
            raise ValueError("Введите существующий номер")
        self.tasks[number - 1].finish()
        self.save()
