tasks = []
while True:
    line = input("task> ").strip()
    command, _, arg = line.partition(" ")
    if command == "add" and arg.strip():
        tasks.append({"name": arg.strip(), "done": False})
    elif command == "list":
        for i, task in enumerate(tasks, 1):
            print(i, task["name"], task["done"])
    elif command == "exit":
        break
    else:
        print("Команды: add ТЕКСТ, list, exit")
