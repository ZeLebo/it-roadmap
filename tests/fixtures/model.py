class Task:
    def __init__(self, name, done=False):
        self.name = name
        self.done = done

    def finish(self):
        self.done = True

    def to_dict(self):
        return {"name": self.name, "done": self.done}
