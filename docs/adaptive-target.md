# Adaptive calorie target

An opt-in way for the calorie target to follow how much energy someone actually uses (the
app says "energy use", never "burn", so it can't read as exercise earning food). It uses
their own log and weight trend instead of formulas or per-workout estimates. The code is
in [`energyBalance.ts`](../src/domain/food/models/energyBalance.ts) (pure, tested) and
[`useAdaptiveTarget.ts`](../src/domain/food/hooks/useAdaptiveTarget.ts).

## The estimate

Over a 21-day window ending yesterday:

> burn per day ≈ average logged calories − (change in trend weight × 3,500) ÷ 21

If the first weigh-in falls partway into the window, the change and the average intake
cover only the days since then, and the division uses that many days instead of 21.

- **Trend weight** comes from `dailyTrend`: weigh-ins averaged per day, straight lines
  between them, then a roughly 10-day exponential average. It moves per day, unlike the
  chart's trend, which moves per weigh-in.
- **Logged calories** come only from fully logged days (`completeDays`). A fully logged day
  has food in two or more meals, or every core meal accounted for. Days with nothing logged
  are left out, never counted as eating nothing.
- **Unwell days:** a day marked unwell and the 2 days after it (`unwellExclusion`) are left
  out of the intake side, since eating then isn't a pattern to follow. Weigh-ins stay. See
  [Unwell days](#unwell-days).
- **Learning:** the estimate waits until there are 14 fully logged days and 6 weigh-ins, at
  least 2 in each half of the window. Until then the card shows progress.
- **Range:** a likely range is shown with the estimate, based on how much daily intake
  varied.

Logging habits partly cancel out. If someone always under-logs a little, the burn comes out
a little low too, so the target still produces the change they're aiming for.

## The suggestion

`suggestTarget` works the suggestion out in this order:

1. **Aim:** the burn plus the aim's offset (lose −500, lose slowly −250, maintain 0,
   gain +250).
2. **Limits on a cut** (none of these ever lower a target someone set, or stop a rise):
   never below 1,200, never below 80% of the energy they use, and never faster than 1% of
   body weight a week.
3. **Held-back cuts:** no cut at all while logged intake averages under 1,500 a day or the
   weight trend is already falling by 1% of body weight a week or more (`holdsCuts`). The
   card just says Tern won't suggest eating less right now, and that a doctor or someone
   they trust can help if food or weight is weighing on them.
4. **Weekly change:** never more than 100 away from the current target.
5. **Rounding:** to the nearest 50.

None of this depends on sex, age or height, only on the person's own log and weight. It
keeps the feature from becoming a path to restriction, so lean strict.

A suggestion is offered only when it differs from the target by 50 or more, at most once a
week (`lastSuggestionWeek` in settings). It appears on the Calories tab and on Today. Once it
is answered, the Calories tab says there is no new one until next week.
"Use" applies it, rescaling macro grams so the split holds. "Not now" waits until next
week. Nothing ever applies automatically. The card on Today says why it's showing (the
setting is on, and what the estimate is based on) and carries "Turn off suggestions", which
sets `adaptTarget` to false in one tap; Settings turns it back on.

While calorie counts are hidden, nothing is estimated on screen, suggested or sold.

## Unwell days

Days marked unwell are left out so a bout of illness doesn't move the target:

- **The estimate:** `completeDays` skips each unwell day and the 2 days after it
  (`AdaptiveTarget.UNWELL_AFTER_DAYS`), so `estimateBurn`, and `energyHistory` on the Energy
  estimate card, average intake only over the other days. Weigh-ins are not excluded; the
  trend is the trend.
- **Suggestions:** none is offered while today is unwell or within those 2 days
  (`holding` in `useAdaptiveTarget`). The settings card shows no "your target fits" line
  then, since it hasn't checked.
- **Long stretches:** with few clean days left in the 21-day window the estimate drops back
  to _learning_ (it needs 14 fully logged days), so a long illness, or flares close together,
  leaves the target as it is, and the card shows its learning progress, which doesn't count
  the days left out. A suggestion is never forced out of thin data.
- **Never inferred:** only days the person marked are excluded. Low intake, steps or sleep
  don't mark anything.

## Guardrails

- **Off by default.** It needs both calories and weight tracked.
- **Movement stays calorie-free.** Exercise shows up in the estimate on its own, so logged
  workouts never add calories to the target (see [design.md](design.md)).
- **No new data.** It reads food entries, skipped meals, weigh-ins and the days marked
  unwell, nothing else.
- **Local mode always shows learning.** The in-memory food log keeps one day, so the
  estimate can't be shown there.

## Trends

The "Energy estimate" card (`EnergyTrendCard`) draws how the estimate has moved over the chosen
range (`energyHistory`): a point a day for a week or a month, a point a week for 6 months. It's
shown only while the adaptive target is on, which requires Tern Plus.

- **Every point looks back the full 21 days**, whatever the range. Over 7 days, water weight
  outweighs the answer.
- **The figure is the estimate as it stands now**, the same one Settings shows, so it doesn't
  change with the range.
- **The band is the likely range** from the estimate. The line moves by a few hundred calories
  even when nothing has changed, so the band keeps that from reading as news. Water weight and days
  only partly logged can move it further than the band, and the note under the chart says so.
- **Logged intake is the average over the same 21 days**, so the gap between the lines is what the
  weight trend adds. Single days aren't shown.

When a suggestion would move the target because weight is changing faster or slower than the
aim, the card says so (`PaceReason`). Otherwise it gives no reason rather than a wrong one.
