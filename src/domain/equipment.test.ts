import { describe, expect, it } from "vitest";
import { equipmentFor } from "./equipment";
import { defaultExercises } from "./training";

describe("Log equipment photos", () => {
  it.each([
    ["Push Press", "dumbbell"],
    ["Hammer Curls", "pair"],
    ["Farmers Carry", "kettle"],
    ["Farmer’s Carry", "kettle"],
    ["Trap Bar Farmers Carry", "trap"],
    ["Trap-bar deadlift", "trap"],
    ["BB Push Press", "barbell"],
    ["DB Farmers Carry", "pair"],
    ["KB Push Press", "kb"],
    ["DB single-arm row", "dumbbell"],
    ["Landmine front squat", "landmine"],
    ["Sled push/pull", "sled"],
    ["SB reverse lunge", "sandbag"],
    ["TRX row", "trx"],
    ["Band face pull", "bands"],
    ["Plate ground to overhead", "plate"],
    ["Step ups", "box"],
    ["Chest supported row", "incline"],
    ["Back squat", "rack"],
    ["Bench press", "bench"],
    ["Custom stretch", null],
  ])("%s uses %s", (name, image) => {
    expect(equipmentFor(name)).toBe(image);
  });

  it("maps every starter exercise to equipment other than dumbbells", () => {
    for (const { name } of defaultExercises)
      expect(["rack", "bench", "barbell"]).toContain(equipmentFor(name));
  });
});
