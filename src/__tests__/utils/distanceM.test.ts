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

  it('calculates distances across the equator', () => {
    const distance = distanceM(1, 0, -1, 0);

    expect(distance).toBeGreaterThan(220000);
    expect(distance).toBeLessThan(223000);
  });

  it('calculates distances across the International Date Line', () => {
    const distance = distanceM(0, 179.9, 0, -179.9);

    expect(distance).toBeGreaterThan(22000);
    expect(distance).toBeLessThan(23000);
  });

  it('calculates distances along the same latitude', () => {
    const distance = distanceM(0, 0, 0, 1);

    expect(distance).toBeGreaterThan(111000);
    expect(distance).toBeLessThan(112000);
  });

  it('calculates the distance between opposite poles', () => {
    const distance = distanceM(90, 0, -90, 0);

    expect(distance).toBeCloseTo(Math.PI * 6371000, 0);
  });

  it('returns a positive distance for different coordinates', () => {
    expect(distanceM(8, 124, 9, 125)).toBeGreaterThan(0);
  });
});
