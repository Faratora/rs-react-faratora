import { describe, it, expect } from 'vitest';
import { formatTemp, getWeatherLabel, WEATHER_LABELS } from './weatherFormat';

describe('formatTemp', () => {
  it('formats metric temperature with °C', () => {
    expect(formatTemp(20.4, 'metric')).toBe('20.4°C');
  });

  it('formats imperial temperature with °F', () => {
    // 20.4°C = 68.72°F → toFixed(1) → '68.7'
    expect(formatTemp(20.4, 'imperial')).toBe('68.7°F');
  });

  it('handles negative temperatures', () => {
    expect(formatTemp(-5.4, 'metric')).toBe('-5.4°C');
    expect(formatTemp(-40, 'imperial')).toBe('-40.0°F');
  });

  it('handles zero', () => {
    expect(formatTemp(0, 'metric')).toBe('0.0°C');
    expect(formatTemp(0, 'imperial')).toBe('32.0°F');
  });
});

describe('getWeatherLabel', () => {
  it('returns label for known code', () => {
    expect(getWeatherLabel(0)).toBe('Clear sky');
    expect(getWeatherLabel(95)).toBe('Thunderstorm');
  });

  it('falls back to "Code N" for unknown code', () => {
    expect(getWeatherLabel(999)).toBe('Code 999');
  });

  it('covers every entry in WEATHER_LABELS', () => {
    for (const [code, label] of Object.entries(WEATHER_LABELS)) {
      expect(getWeatherLabel(Number(code))).toBe(label);
    }
  });
});
