import { type Hono } from "hono";
import { type DatabaseSync } from "node:sqlite";

export type Todo = {
  id: number;
  title: string;
  completed: boolean;
};

type Props = {
  todos: Todo[];
};

function Page({ todos }: Props) {
  return (
    <html>
      <head>
        <title>Todos</title>
      </head>
      <body>
        <main>
          <h1>Todos</h1>
          <section>
            <form action="/create" method="post">
              <label>
                <span>Title</span>
                <input name="title" type="text" required />
              </label>
              <button type="submit">Add</button>
            </form>
          </section>
          <section>
            <ul>
              { todos.map((todo) => (
                <li>
                  { todo.completed ? (
                    <><s>{todo.title}</s><a href={`/delete?id=${todo.id}`}>Delete</a></>
                  ) : (
                    <>
                      <a href={`/complete?id=${todo.id}`}>Complete</a>
                      { todo.title }
                      <a href={`/delete?id=${todo.id}`}>Delete</a>
                    </>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </main>
      </body>
    </html>
  );
}

export function registerRoutes(application: Hono, db: DatabaseSync) {
  application.get("/", (c) => {
    const todos: Todo[] = db.prepare(`
      SELECT id, title, completed FROM todos;
    `).all();

    return c.html(
      <Page todos={todos} />
    );
  });

  application.get("/delete", (c) => {
    const id = c.req.query("id");
    if (id) {
      db.prepare(`DELETE FROM todos WHERE id = ?`).run(id);
    }
    return c.redirect("/");
  });

  application.get("/complete", (c) => {
    const id = c.req.query("id");
    if (id) {
      db.prepare(`UPDATE todos SET completed = 1 WHERE id = ?`).run(id);
    }
    return c.redirect("/");
  });

  application.post("/create", async (c) => {
    const body = await c.req.formData();
    const title = body.get("title")?.toString().trim();
    if (!!title && title.length > 0) {
      db.prepare(`INSERT INTO todos (title, completed) VALUES (?, 0)`).run(title);
    }
    return c.redirect("/");
  });
}
