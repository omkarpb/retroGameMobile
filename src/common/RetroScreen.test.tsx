import React from 'react';
import { render } from '@testing-library/react-native';
import { RetroScreen } from './RetroScreen';

const mockMakeImage = jest.fn();

jest.mock('@shopify/react-native-skia', () => {
  const ReactModule = require('react');
  const Component = ({ children }: { children?: React.ReactNode }) =>
    ReactModule.createElement(ReactModule.Fragment, null, children);

  return {
    AlphaType: { Opaque: 1 },
    Canvas: Component,
    ColorType: { Alpha_8: 1 },
    ImageShader: Component,
    Rect: Component,
    Shader: Component,
    Skia: {
      Data: { fromBytes: jest.fn((bytes: Uint8Array) => bytes) },
      Image: { MakeImage: (...args: unknown[]) => mockMakeImage(...args) },
      RuntimeEffect: { Make: jest.fn(() => 'shader') },
    },
  };
});

describe('RetroScreen', () => {
  beforeEach(() => {
    mockMakeImage.mockReset().mockReturnValue({});
  });

  it('renders the current and previous textures at the requested size', async () => {
    const buffer = new Uint8Array(400);

    await render(<RetroScreen currentBuffer={buffer} size={240} />);
    expect(mockMakeImage).toHaveBeenCalledTimes(2);
    expect(mockMakeImage.mock.calls[0][0]).toMatchObject({
      width: 20,
      height: 20,
    });
  });

  it('renders nothing when texture creation fails', async () => {
    mockMakeImage.mockReturnValueOnce(null);

    await render(<RetroScreen currentBuffer={new Uint8Array(400)} />);
    expect(mockMakeImage).toHaveBeenCalledTimes(2);
  });
});
