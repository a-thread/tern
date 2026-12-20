/** Undo is always offered; a new one isn't once the goal is reached (it'd only add waypoints), none are left, or today is unwell. */
export function showsRestLink(input: {
  todayReached: boolean;
  todayIsRest: boolean;
  restLeft: number;
  todayIsUnwell?: boolean;
}): boolean {
  if (input.todayIsUnwell) return false;
  return input.todayIsRest || (!input.todayReached && input.restLeft > 0);
}
