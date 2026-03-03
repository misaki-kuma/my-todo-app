"use client";

import { useEffect, useState } from "react";
import { supabase, type Todo } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Trash2 } from "lucide-react";

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTask, setNewTask] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTodos();
  }, []);

  async function fetchTodos() {
    const { data, error } = await supabase
      .from("todos")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) setTodos(data);
    setLoading(false);
  }

  async function addTodo() {
    const text = newTask.trim();
    if (!text) return;

    const { data, error } = await supabase
      .from("todos")
      .insert({ text, completed: false })
      .select()
      .single();

    if (!error && data) {
      setTodos((prev) => [data, ...prev]);
      setNewTask("");
    }
  }

  async function toggleTodo(id: number, completed: boolean) {
    const { error } = await supabase
      .from("todos")
      .update({ completed: !completed })
      .eq("id", id);

    if (!error) {
      setTodos((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !completed } : t))
      );
    }
  }

  async function deleteTodo(id: number) {
    const { error } = await supabase.from("todos").delete().eq("id", id);

    if (!error) {
      setTodos((prev) => prev.filter((t) => t.id !== id));
    }
  }

  const remaining = todos.filter((t) => !t.completed).length;

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex items-start justify-center pt-16 px-4">
      <div className="w-full max-w-lg">
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-slate-800 tracking-tight">
            My Todo
          </h1>
          <p className="mt-2 text-slate-500 text-sm">
            {loading ? "読み込み中..." : `残り ${remaining} 件`}
          </p>
        </div>

        <Card className="shadow-lg border-0">
          <CardHeader className="pb-4">
            <CardTitle className="text-base font-semibold text-slate-700">
              新しいタスク
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Input
                placeholder="タスクを入力..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTodo()}
                className="flex-1"
              />
              <Button onClick={addTodo} disabled={!newTask.trim()}>
                追加
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-4 space-y-2">
          {loading && (
            <p className="text-center text-slate-400 py-8">読み込み中...</p>
          )}

          {!loading && todos.length === 0 && (
            <p className="text-center text-slate-400 py-8">
              タスクがありません
            </p>
          )}

          {todos.map((todo) => (
            <Card
              key={todo.id}
              className={`shadow-sm border-0 transition-opacity ${
                todo.completed ? "opacity-60" : ""
              }`}
            >
              <CardContent className="flex items-center gap-3 py-3">
                <Checkbox
                  checked={todo.completed}
                  onCheckedChange={() => toggleTodo(todo.id, todo.completed)}
                  id={`todo-${todo.id}`}
                />
                <label
                  htmlFor={`todo-${todo.id}`}
                  className={`flex-1 text-sm cursor-pointer select-none ${
                    todo.completed
                      ? "line-through text-slate-400"
                      : "text-slate-700"
                  }`}
                >
                  {todo.text}
                </label>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 h-8 w-8"
                  onClick={() => deleteTodo(todo.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </main>
  );
}
