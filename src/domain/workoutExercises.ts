import {
  defaultExercises,
  type Exercise,
  type TrainingLogData,
} from "./training";

export const canLogStation = (station: number) =>
  [2, 3, 7, 8].includes(station);
const alwaysLogStation = (station: number) => station === 2 || station === 7;
const workoutNamePrefix = "workout:";
const normalizeName = (name: string) =>
  name.normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase();

function uncataloguedExercise(text: string): Exercise {
  const name = text.trim().replace(/\s+/g, " ").slice(0, 60).trimEnd();
  const normalized = normalizeName(name);
  let hash = 2166136261;
  for (const character of normalized) {
    hash = Math.imul(hash ^ character.codePointAt(0)!, 16777619);
  }
  const slug = normalized.replace(/[^a-z0-9]+/g, "-").slice(0, 60);
  return { id: `workout-${slug}-${(hash >>> 0).toString(36)}`, name };
}

export function workoutExerciseHref(exercise: Exercise): string {
  const target = exercise.id.startsWith("workout-")
    ? workoutNamePrefix + exercise.name
    : exercise.id;
  return `#log/${encodeURIComponent(target)}`;
}
// Stable movement identities keep progression independent of changing reps/instructions.
const movements: [string, string, string][] = [
  ["db-box-step-up", "DB box step ups", "DB\\s+Box\\s+Step[ -]*ups?"],
  ["kb-box-step-up", "KB box step ups", "KB\\s+(?:Box\\s+)?Step[ -]*ups?"],
  ["sb-step-up", "SB step ups", "SB\\s+(?:Box\\s+)?Step[ -]*ups?"],
  ["step-up", "Step ups", "(?:Box\\s+)?Step[ -]*ups?"],
  [
    "single-arm-row",
    "Single-arm row",
    "(?:SA\\s+Rows?|Single[ -]*arm\\s+(?:DB\\s+)?Rows?)",
  ],
  [
    "chest-supported-row",
    "Chest supported row",
    "Chest\\s+(?:Supported|Supp)\\s+Rows?",
  ],
  ["renegade-row", "Renegade row", "(?:DB\\s+)?Renegade\\s+Rows?"],
  ["landmine-row", "Landmine row", "(?:LM|Landmine)\\s+Rows?"],
  ["trx-row", "TRX row", "TRX\\s+Rows?"],
  ["pendlay-row", "Pendlay row", "Pendlay\\s+Rows?"],
  ["db-bench-press", "DB bench press", "(?:DB|Dumbbell)\\s+Bench\\s+Press"],
  [
    "incline-chest-press",
    "Incline chest press",
    "Incline\\s+(?:DB\\s+)?(?:Chest|Bench)\\s+Press",
  ],
  ["db-chest-press", "DB chest press", "DB\\s+Chest\\s+Press"],
  [
    "standing-shoulder-press",
    "Standing shoulder press",
    "Standing\\s+Shoulder\\s+Press",
  ],
  [
    "seated-shoulder-press",
    "Seated shoulder press",
    "Seated\\s+Shoulder\\s+Press",
  ],
  [
    "half-kneeling-press",
    "Half kneeling press",
    "Half\\s+Kneeling\\s+(?:Shoulder|KB)\\s+Press",
  ],
  ["arnold-press", "Arnold press", "(?:Seated\\s+)?Arnold\\s+Press"],
  ["military-press", "Military press", "(?:BB\\s+)?Military\\s+Press"],
  ["db-front-squat", "DB front squat", "DB\\s+Front\\s+Squats?"],
  [
    "landmine-front-squat",
    "Landmine front squat",
    "(?:LM|Landmine)\\s+Front\\s+Squats?",
  ],
  ["goblet-tempo-squat", "Goblet tempo squat", "Goblet\\s+Tempo\\s+Squats?"],
  ["goblet-squat", "Goblet squat", "Goblet\\s+Squats?"],
  [
    "goblet-one-and-half-squat",
    "Goblet 1.5 squat",
    "Goblet\\s+1[.]5\\s+Squats?",
  ],
  ["landmine-hack-squat", "Landmine hack squat", "LM\\s+Hack\\s+Squats?"],
  ["box-squat", "Box squat", "Box\\s+Squats?"],
  ["hack-squat", "Hack squat", "Hack\\s+Squats?"],
  [
    "db-bulgarian-split-squat",
    "DB Bulgarian split squat",
    "DB\\s+Bulgarian\\s+(?:SS|Split\\s+Squats?)",
  ],
  ["db-static-lunge", "DB static lunge", "DB\\s+Static\\s+Lunges?"],
  [
    "trap-bar-deadlift",
    "Trap bar deadlift",
    "(?:Trap\\s*Bar|TB)\\s+Deadlifts?",
  ],
  ["db-rdl", "DB Romanian deadlift", "DB\\s+RDL(?:['’]?s)?"],
  ["barbell-rdl", "Barbell Romanian deadlift", "BB\\s+RDL(?:['’]?s)?"],
  [
    "b-stance-rdl",
    "B-stance Romanian deadlift",
    "B[ -]?stance\\s+RDL(?:['’]?s)?",
  ],
  [
    "romanian-deadlift",
    "Romanian deadlift",
    "(?:Romanian\\s+Deadlifts?|RDL(?:['’]?s)?)",
  ],
  [
    "landmine-clean-press",
    "Landmine clean & press",
    "(?:LM|Landmine)\\s+Clean\\s*(?:&|and)\\s*Press",
  ],
  ["kb-clean-press", "KB clean & press", "KB\\s+Clean\\s*(?:&|and)\\s*Press"],
  ["kb-single-arm-swing", "KB single-arm swing", "KB\\s+SA\\s+Swings?"],
  ["kb-squat-press", "KB squat press", "KB\\s+Squats?\\s+Press"],
  ["kb-swing", "KB swing", "KB\\s+Swings?"],
  ["kb-high-pull", "KB high pull", "KB\\s+High\\s+Pulls?"],
  ["kb-push-press", "KB push press", "KB\\s+Push\\s+Press(?:es)?"],
  ["db-push-press", "DB push press", "DB\\s+Push\\s+Press(?:es)?"],
  ["push-press", "Push press", "Push\\s+Press(?:es)?"],
  [
    "trap-bar-farmers-carry",
    "Trap bar farmers carry",
    "Trap[ -]*Bar\\s+Farmer(?:['’]?s['’]?)?\\s+Carr(?:y|ies)",
  ],
  [
    "farmers-carry",
    "Farmers carry",
    "Farmer(?:['’]?s['’]?)?\\s+Carr(?:y|ies)",
  ],
  ["hammer-curl", "Hammer curls", "Hammer\\s+Curls?"],
  ["sb-clean", "SB clean", "SB\\s+Cleans?"],
  ["plate-ground-to-overhead", "Plate ground to overhead", "Plate\\s+G2OH"],
  ["sled-push-pull", "Sled push/pull", "Sled\\s+Push\\s*(?:/|and)?\\s*Pull"],
  ["sled-push", "Sled push", "(?:Heavy\\s+)?Sled\\s+Push"],
  ["chest-fly", "Chest fly", "Chest\\s+Fl(?:ies|y|ys)"],
  [
    "lying-tricep-extension",
    "Lying tricep extension",
    "Lying\\s+Tricep\\s+Ext(?:ensions?)?",
  ],
  [
    "overhead-tricep-extension",
    "Overhead tricep extension",
    "(?:OH|Overhead)\\s+Tricep\\s+Ext(?:ensions?)?",
  ],
  [
    "trx-tricep-extension",
    "TRX tricep extension",
    "TRX\\s+(?:Tricep\\s+)?Ext(?:ensions?)?",
  ],
  ["band-face-pull", "Band face pull", "Band\\s+Face\\s+Pulls?"],
  ["kb-press", "KB press", "KB\\s+Press"],
  ["landmine-press", "Landmine press", "LM\\s+Press"],
  ["landmine-squat-press", "Landmine squat press", "LM\\s+Squat\\s+Press"],
  [
    "sb-reverse-lunge",
    "SB reverse lunge from step",
    "SB\\s+Reverse\\s+Lunge(?:\\s+from\\s+step)?",
  ],
  ["back-squat", "Back squat", "Back\\s+Squats?"],
  ["front-squat", "Front squat", "Front\\s+Squats?"],
  ["deadlift", "Deadlift", "(?:BB\\s+)?Deadlifts?"],
  ["bench-press", "Bench press", "Bench\\s+Press"],
  ["shoulder-press", "Shoulder press", "Shoulder\\s+Press"],
  ["barbell-row", "Barbell row", "(?:Barbell|BB)\\s+Rows?"],
];
export interface WorkoutExerciseMatch {
  start: number;
  end: number;
  exercise: Exercise;
}
export function workoutExerciseMatches(
  text: string,
  station: number,
): WorkoutExerciseMatch[] {
  if (!canLogStation(station)) return [];
  if (!alwaysLogStation(station)) return catalogMatches(text);

  // Published station text is free-form. Treat each exercise line or
  // explicitly separated phrase as a movement and leave prescriptions visible.
  const result: WorkoutExerciseMatch[] = [];
  let offset = 0;
  for (const part of text.split(/([\r\n;]+|[^\S\r\n]+[+/][^\S\r\n]+)/)) {
    const partStart = offset;
    offset += part.length;
    const prefix = part.match(
      /^\s*(?:[-•]\s*)?(?:(?:\d+\s*[x×]\s*[MWT]?|\d+\s+(?:reps?|sets?))\s+|\d+[.)]\s+)*/i,
    )![0];
    const name = part.slice(prefix.length)
      .replace(
        /\s+(?:\(.*\)|\d+\s*(?:[x×][MWT]?|reps?|sets?|m|s|sec)\b.*|E\/S\b.*)$/i,
        "",
      )
      .trimEnd();
    if (!/\p{L}/u.test(name) || /^\d+\s*,/.test(name)) continue;
    const start = partStart + prefix.length;
    const exercise = catalogExercise(name) ?? uncataloguedExercise(name);
    result.push({ start, end: start + name.length, exercise });
  }
  return result;
}

export function structuredWorkoutExercise(
  name: string,
  id: string | undefined,
  station: number,
): Exercise | undefined {
  if (!canLogStation(station)) return;
  if (id) return { id, name };
  if (!alwaysLogStation(station)) return;
  return catalogExercise(name) ?? uncataloguedExercise(name);
}

function catalogExercise(name: string): Exercise | undefined {
  return catalogMatches(name).find(
    (match) => match.start === 0 && match.end === name.length,
  )?.exercise;
}

function catalogMatches(text: string): WorkoutExerciseMatch[] {
  const candidates: WorkoutExerciseMatch[] = [];
  for (const [id, name, pattern] of movements) {
    for (const match of text.matchAll(
      new RegExp(`\\b(?:${pattern})(?=$|[^A-Za-z])`, "gi"),
    )) {
      candidates.push({
        start: match.index!,
        end: match.index! + match[0].length,
        exercise: { id, name },
      });
    }
  }
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);
  const result: WorkoutExerciseMatch[] = [];
  for (const candidate of candidates)
    if (!result.length || candidate.start >= result.at(-1)!.end)
      result.push(candidate);
  return result;
}
export function prepareWorkoutExercise(
  log: TrainingLogData,
  id: string,
): { log: TrainingLogData; exerciseId: string } {
  const catalog = movements.find((m) => m[0] === id);
  const workoutName = id.startsWith(workoutNamePrefix)
    ? id.slice(workoutNamePrefix.length).trim()
    : "";
  const known =
    workoutName && workoutName.length <= 60
      ? uncataloguedExercise(workoutName)
      : catalog
        ? { id: catalog[0], name: catalog[1] }
        : defaultExercises.find((e) => e.id === id);
  if (!known) return { log, exerciseId: id };
  const existing =
    log.exercises.find((e) => e.id === known.id) ??
    log.exercises.find((e) => {
      const name = e.name.trim();
      if (normalizeName(name) === normalizeName(known.name)) return true;
      return catalogExercise(name)?.id === known.id;
    });
  if (existing) return { log, exerciseId: existing.id };
  // Opening a link prepares a form only. It is persisted with the first saved sets.
  return {
    log: { ...log, exercises: [...log.exercises, known] },
    exerciseId: known.id,
  };
}
