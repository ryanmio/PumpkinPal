'use client';

import { useContext, useState } from 'react';
import { deleteField, doc, updateDoc } from 'firebase/firestore';
import { UserContext } from '../../../contexts/UserContext';
import { auth, db } from '../../../firebase';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';

export default function PumpkinTasks({ pumpkinId, initialTasks }) {
  const { user } = useContext(UserContext);
  const [tasks, setTasks] = useState(initialTasks ?? {});
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  if (!user) return null;

  async function save(id, task) {
    if (saving) return false;
    setError('');
    setSaving(true);
    try {
      if (auth.currentUser?.uid !== user.uid) throw new Error('Sign in required');
      const ref = doc(db, 'Users', user.uid, 'Pumpkins', pumpkinId);
      // Each task has its own field so editing one cannot overwrite the rest.
      await updateDoc(ref, { [`tasks.${id}`]: task ?? deleteField() });
      setTasks(previous => {
        const next = { ...previous };
        if (task) next[id] = task;
        else delete next[id];
        return next;
      });
      return true;
    } catch {
      setError('Could not save your task. Please try again.');
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function add(event) {
    event.preventDefault();
    if (!text.trim()) return;
    const task = { text: text.trim(), done: false, createdAt: Date.now() };
    if (await save(crypto.randomUUID(), task)) setText('');
  }

  const items = Object.entries(tasks).sort(([, a], [, b]) => a.createdAt - b.createdAt);
  return (
    <Card className="md:col-span-2">
      <CardHeader><CardTitle>Tasks</CardTitle></CardHeader>
      <CardContent>
        <form className="flex gap-2" onSubmit={add}>
          <input aria-label="New task" placeholder="Add a task for this pumpkin" maxLength={200}
            className="min-w-0 flex-1 rounded border p-2" disabled={saving}
            value={text} onChange={event => setText(event.target.value)} />
          <Button type="submit" disabled={saving || !text.trim()}>Add</Button>
        </form>
        {error && <p role="alert">{error}</p>}
        <ul className="mt-2 divide-y pl-0">
          {items.map(([id, task]) => (
            <li key={id} className="flex items-center gap-2 py-2">
              <label className="flex min-w-0 flex-1 items-center gap-2">
                <input type="checkbox" disabled={saving} checked={task.done}
                  onChange={() => save(id, { ...task, done: !task.done })} />
                <span className={task.done ? 'break-words line-through' : 'break-words'}>{task.text}</span>
              </label>
              <Button variant="ghost" type="button" disabled={saving} aria-label={`Remove ${task.text}`}
                onClick={() => save(id, null)}>Remove</Button>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
