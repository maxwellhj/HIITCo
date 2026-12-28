// Explicit equipment in a custom name takes precedence over movement defaults.
export function equipmentFor(name: string) {
  const text = name.toLowerCase().replace(/['’]/g, "").replace(/[-_]+/g, " ");
  if (/\b(trap|hex)\s*bar|\btb\b/.test(text)) return "trap";
  if (/\b(land\s*mine|lm)\b/.test(text)) return "landmine";
  if (/\btrx\b/.test(text)) return "trx";
  if (/\bbands?\b|\bbanded\b/.test(text)) return "bands";
  if (/\b(sled|prowler)/.test(text)) return "sled";
  if (/\b(sb|sand\s*bags?)\b/.test(text)) return "sandbag";
  if (/\bplates?\b/.test(text)) return "plate";
  const carry = /\bfarmer/.test(text);
  const single = /\b(single|one arm|sa)\b/.test(text);
  if (/\b(kbs?|kettle\s*bells?)\b/.test(text))
    return carry || /\b(double|kbs|kettlebells)\b/.test(text) ? "kettle" : "kb";
  if (/\b(dbs?|dumb\s*bells?)\b/.test(text)) return single ? "dumbbell" : "pair";
  if (/\b(bench press|incline chest press)/.test(text)) return "bench";
  if (/\b(bb|bar\s*bells?)\b/.test(text)) return "barbell";
  if (carry) return "kettle";
  if (/goblet|swing/.test(text)) return "kb";
  if (/step ups?|box jumps?|box squat/.test(text)) return "box";
  if (/chest supported|seated shoulder|chest fl|incline/.test(text)) return "incline";
  if (/single arm row|push press|overhead tricep/.test(text)) return "dumbbell";
  if (/curl|lunge|arnold|renegade|split squat|lateral raise|lying tricep/.test(text)) return "pair";
  if (/squat/.test(text)) return "rack";
  if (/deadlift|\brdls?\b|pendlay|shoulder press|military press|clean and press/.test(text)) return "barbell";
  if (/half kneeling/.test(text)) return "kb";
  return null;
}
