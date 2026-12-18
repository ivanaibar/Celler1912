/** Estimated metres. Origin at the open doorway on carrer Major. */
export const cellerLayout = {
  left: -7.2,
  right: 2.1,
  entrance: 0.18,
  rear: 14.8,
  doorHalfWidth: 0.98,
  ceiling: 3.45,
};

export const interiorPlan = {
  frontEnd: 8,
  galleryLeft: -1.05,
  washroomPassage: { left: -2.85, start: 13.25, end: 14.8 },
  innerWashroom: { left: -5.15, right: -2.85, start: 13.25, end: 14.8 },
  outerWashroom: { left: -4.25, right: -2, start: 12.02, end: 13.25 },
};

/** [left, right, start, end] of each rectangle in the hand-drawn footprint. */
export const interiorFootprint = [
  [cellerLayout.left, cellerLayout.right, 0, interiorPlan.frontEnd],
  [interiorPlan.galleryLeft, cellerLayout.right, interiorPlan.frontEnd, cellerLayout.rear],
  [interiorPlan.washroomPassage.left, interiorPlan.galleryLeft, interiorPlan.washroomPassage.start, interiorPlan.washroomPassage.end],
  [interiorPlan.innerWashroom.left, interiorPlan.innerWashroom.right, interiorPlan.innerWashroom.start, interiorPlan.innerWashroom.end],
  [interiorPlan.outerWashroom.left, interiorPlan.outerWashroom.right, interiorPlan.outerWashroom.start, interiorPlan.outerWashroom.end],
] as const;

export const streetLayout = {
  curb: -1.65,
  oppositeCurb: -4.85,
  oppositeFront: -6.4,
};
