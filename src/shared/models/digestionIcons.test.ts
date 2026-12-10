import { digestionIcon } from './digestionIcons';

describe('digestionIcon', () => {
  it('goes from a storm at 1 to sunshine at 5', () => {
    expect(digestionIcon(1)).toBe('weather-lightning-rainy');
    expect(digestionIcon(3)).toBe('weather-cloudy');
    expect(digestionIcon(5)).toBe('weather-sunny');
  });

  it('rounds an average and stays on the scale', () => {
    expect(digestionIcon(3.6)).toBe('weather-partly-cloudy');
    expect(digestionIcon(0)).toBe('weather-lightning-rainy');
    expect(digestionIcon(9)).toBe('weather-sunny');
  });
});
