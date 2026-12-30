from .store import TaskStore

store = TaskStore()
store.load()
while True:
    command, _, arg = input("task> ").strip().partition(" ")
    if command == "add" and arg.strip():
        store.add(arg.strip())
    elif command == "list":
        if not store.tasks:
            print("Пока нет задач")
        for i, task in enumerate(store.tasks, 1):
            print(i, task.name, "готово" if task.done else "в работе")
    elif command == "done":
        try:
            store.finish(int(arg))
        except ValueError:
            print("Введите существующий номер")
    elif command == "exit":
        break
    else:
        print("Команды: add ТЕКСТ, list, done НОМЕР, exit")
