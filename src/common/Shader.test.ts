const mockRuntimeEffectMake = jest.fn((_source: string) => 'compiled-shader');

jest.mock('@shopify/react-native-skia', () => ({
  Skia: {
    RuntimeEffect: {
      Make: (source: string) => mockRuntimeEffectMake(source),
    },
  },
}));

const { LCD_GHOSTING_SHADER } = require('./Shader') as typeof import('./Shader');

it('compiles and exports the LCD ghosting shader', () => {
  expect(LCD_GHOSTING_SHADER).toBe('compiled-shader');
  expect(mockRuntimeEffectMake).toHaveBeenCalledWith(
    expect.stringContaining('u_decayFactor'),
  );
});
