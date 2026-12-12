type Side = 1 | 2;
type Owner = 0 | Side;
type Unit = [side: Side, x: number, y: number, marked: boolean];
type Frame = [tick: number, flagOwners: Owner[], units: Unit[]];

export type PackedReplay = {
  start: number;
  step: number;
  transform: { left: number; top: number; cell: number; cellY: number };
  flags: [x: number, y: number][];
  sides: Side[];
  frames: [flagOwners: Owner[] | null, changes: number[]][];
};

const deltaRadius = 7;
const deltaWidth = 2 * deltaRadius + 1;
const absoluteStart = 1 + 2 * deltaWidth ** 2;
const mapWidth = 100;

export function decodeFrames(replay: PackedReplay): Frame[] {
  const units: (Unit | undefined)[] = new Array(replay.sides.length);
  let flagOwners: Owner[] = [];

  return replay.frames.map(([owners, changes], frameIndex) => {
    if (owners !== null) flagOwners = owners;

    // Each pair replaces one slot. Zero removes it, while odd/even payloads
    // carry the state of the small health marker along with the position.
    for (let i = 0; i < changes.length; i += 2) {
      const slot = changes[i];
      const code = changes[i + 1];
      if (code === 0) {
        units[slot] = undefined;
      } else if (code < absoluteStart) {
        const previous = units[slot];
        if (!previous) throw new Error('Movement without a previous position');
        const delta = (code - 1) >> 1;
        const x = previous[1] + delta % deltaWidth - deltaRadius;
        const y = previous[2] + Math.floor(delta / deltaWidth) - deltaRadius;
        units[slot] = [replay.sides[slot], x, y, (code - 1) % 2 === 1];
      } else {
        const position = (code - absoluteStart) >> 1;
        const x = position % mapWidth;
        const y = Math.floor(position / mapWidth);
        units[slot] = [replay.sides[slot], x, y, (code - absoluteStart) % 2 === 1];
      }
    }

    const active = units.filter((unit): unit is Unit => unit !== undefined);
    return [replay.start + frameIndex * replay.step, flagOwners, active];
  });
}
