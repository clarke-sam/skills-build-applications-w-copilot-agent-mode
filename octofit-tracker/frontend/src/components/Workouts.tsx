import { CapabilityCard } from './CapabilityCard.js';

type Workout = { title: string; focus?: string; minutes?: number; difficulty?: string; reason?: string };

export default function Workouts() {
  return (
    <CapabilityCard<Workout>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      endpoint={`/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`}
      dataKey="suggestions"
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
