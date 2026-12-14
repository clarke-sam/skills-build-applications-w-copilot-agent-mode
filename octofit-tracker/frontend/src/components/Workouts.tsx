import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; focus?: string; minutes?: number; difficulty?: string; reason?: string };

function loadSuggestions() {
  const userEmail = 'mona@example.com';
  return getJson<{ suggestions: Workout[] }>(`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`)
    .then(({ suggestions }) => suggestions);
}

export default function Workouts() {
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      loadItems={loadSuggestions}
      emptyMessage="No workout suggestions yet."
      renderItem={(workout) => (
        <>
          <strong>{workout.title}</strong>
          {workout.focus && ` — ${workout.focus}`}
          {workout.minutes !== undefined && `, ${workout.minutes} minutes`}
          {workout.difficulty && ` (${workout.difficulty})`}
          {workout.reason && <span>: {workout.reason}</span>}
        </>
      )}
    />
  );
}
