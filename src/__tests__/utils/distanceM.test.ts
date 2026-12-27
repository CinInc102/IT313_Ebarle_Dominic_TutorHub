import { distanceM } from '../../utils/distanceM';

describe('distanceM', () => {
  it('returns 0 for identical coordinates', () => {
    expect(distanceM(8.4542, 124.6319, 8.4542, 124.6319)).toBe(0);
  });

  it('calculates the distance between two nearby locations', () => {
    const distance = distanceM(8.4542, 124.6319, 8.4552, 124.6319);

    expect(distance).toBeGreaterThan(100);
    expect(distance).toBeLessThan(120);
  });

  it('returns a distance greater than 200 meters for far locations', () => {
    const distance = distanceM(8.4542, 124.6319, 8.4572, 124.6319);

    expect(distance).toBeGreaterThan(200);
  });

  it('returns the same distance when the coordinates are reversed', () => {
    const first = distanceM(8.4542, 124.6319, 8.4552, 124.6319);
    const second = distanceM(8.4552, 124.6319, 8.4542, 124.6319);

    expect(first).toBeCloseTo(second, 5);
  });
});
