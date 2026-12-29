import { ChowDialog } from "../member/ChowScores";
import { useEffect, useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Card } from "./UI";
import { StationCarousel } from "./StationCarousel";
import { memberApi, MemberApiError } from "../member/api";
import {
  parsePublishedWorkout,
  workoutPlan,
  type PublishedWorkout,
} from "../domain/publishedWorkouts";
import { weeklyWorkoutPlan } from "../data/workoutPlan";
import { dateKey, formatDate, shiftDate } from "../domain/attendance";
export function WeeklyWorkouts({
  week,
  published = false,
}: {
  week: string;
  published?: boolean;
}) {
  const detailId = useId();
  const [selected, setSelected] = useState<string | null>(() => {
    const day = new Date(dateKey(new Date()) + "T12:00:00Z").getUTCDay();
    const offset = day === 0 ? 5 : day - 1;
    return (
      weeklyWorkoutPlan.find((plan) =>
        plan.dayOffsets.some((d) => d === offset),
      )?.id ?? null
    );
  });
  const selectedPair = weeklyWorkoutPlan.findIndex((w) => w.id === selected);
  const date = selectedPair < 0 ? null : shiftDate(week, selectedPair);
  const [feed, setFeed] = useState<{
    date: string;
    workout?: PublishedWorkout;
    error?: string;
  } | null>(null);
  const entry = feed?.date === date ? feed : null;
  const [retry, setRetry] = useState(0);
  const [activeChow, setActiveChow] = useState<{
    source: PublishedWorkout;
    station: number;
  } | null>(null);
  useEffect(() => {
    if (!published || !date) return;
    const controller = new AbortController();
    const { signal } = controller;
    let timer: ReturnType<typeof setTimeout> | undefined;
    setFeed(null);
    const load = async (canRetry: boolean) => {
      try {
        const result = await memberApi(`workouts?date=${date}`, undefined, signal);
        if (signal.aborted) return;
        setFeed({ date, workout: parsePublishedWorkout(result.workout, date) });
      } catch (error) {
        if (signal.aborted) return;
        const api = error instanceof MemberApiError ? error : null;
        if (canRetry && api && (api.code === "network" ||
            api.diagnostic === "WORKOUT-CONNECTION" ||
            (api.status >= 500 && api.diagnostic !== "WORKOUT-FORMAT"))) {
          timer = setTimeout(() => void load(false), 750);
          return;
        }
        const dates = `${formatDate(date)} / ${formatDate(shiftDate(date, 3))}`;
        const diagnostic = api ? api.diagnostic ?? "WORKOUT-CONNECTION" : "WORKOUT-FORMAT";
        const message =
          api?.code === "workout_unpublished"
            ? `No published workout is available for ${dates}. Please ask your coach to publish and select the week beginning ${formatDate(week)} in the workout builder.`
            : api?.code === "workout_overlap"
              ? `More than one published workout covers ${dates}. Please ask your coach to choose “Show in member app” in the workout builder.`
              : api?.status === 401
                ? "Please sign in again to view your workouts."
                : `We couldn’t load the workout for ${dates}. Please try again. (${diagnostic})`;
        setFeed({ date, error: message });
      }
    };
    void load(true);
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [date, week, published, retry]);
  useEffect(() => {
    if (!published) return;
    const refresh = () => {
      if (document.visibilityState === "visible") setRetry((n) => n + 1);
    };
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("focus", refresh);
    return () => {
      document.removeEventListener("visibilitychange", refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [published]);
  const workout = published
    ? entry?.workout
      ? workoutPlan(entry.workout, selectedPair)
      : undefined
    : weeklyWorkoutPlan.find((w) => w.id === selected);
  return (
    <Card className="home-workouts">
      <div className="section-top">
        <h2>This week’s workout</h2>
        {!published ? (
          <span className="pill">DEMO PLAN</span>
        ) : (
          <button
            className="text-button"
            onClick={() => setRetry((n) => n + 1)}
          >
            Refresh workouts
          </button>
        )}
      </div>
      {published && (
        <p className="small muted workout-week-label">
          Week beginning{" "}
          {formatDate(week, { day: "numeric", month: "long", year: "numeric" })}
        </p>
      )}
      <div
        className="workout-slate"
        role="group"
        aria-label="This week’s workouts"
      >
        {weeklyWorkoutPlan.map((w) => (
          <button
            key={w.id}
            aria-pressed={w.id === selected}
            aria-expanded={w.id === selected}
            aria-controls={detailId}
            onClick={() => setSelected(w.id === selected ? null : w.id)}
          >
            <span>{w.day}</span>
            <small className="workout-paired-dates">
              {w.dayOffsets.map((offset) => (
                <span key={offset}>{formatDate(shiftDate(week, offset))}</span>
              ))}
            </small>
            <ChevronDown size={14} />
          </button>
        ))}
      </div>
      {published && selected && !workout && (
        <div className="workout-feed-state" role="status">
          <p>{entry?.error ?? "Loading your club workout…"}</p>
          {entry?.error && (
            <button
              className="text-button"
              onClick={() => setRetry((v) => v + 1)}
            >
              Try again
            </button>
          )}
        </div>
      )}
      {workout && (
        <div className="workout-plan-detail" id={detailId}>
          <h3>
            {workout.day}{" "}
            <span>
              {workout.dayOffsets
                .map((offset) => formatDate(shiftDate(week, offset)))
                .join(" / ")}
            </span>
          </h3>
          {published && entry?.workout && (
            <p className="small muted">
              {entry.workout.block} · Program week {entry.workout.programWeek} ·
              Published workout
            </p>
          )}
          <StationCarousel
            key={workout.id}
            workout={workout}
            onChow={
              published && entry?.workout
                ? (station) =>
                    setActiveChow({
                      source: entry.workout!,
                      station: station.number,
                    })
                : undefined
            }
          />
        </div>
      )}
      {!published && (
        <p className="workout-plan-note">
          Sample station workouts for preview. Your club’s published plan will
          appear here.
        </p>
      )}
      {activeChow && (
        <ChowDialog
          source={activeChow.source}
          station={activeChow.station}
          onClose={() => setActiveChow(null)}
        />
      )}
    </Card>
  );
}
