import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Linking } from 'react-native';
import { InfoModal } from './InfoModal';

describe('InfoModal', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders instructional content when visible', async () => {
    const { getByText } = await render(
      <InfoModal visible={true} onClose={jest.fn()} />,
    );

    expect(getByText('HOW TO PLAY')).toBeTruthy();
    expect(getByText(/Use the D-Pad to steer the snake/)).toBeTruthy();
    expect(getByText(/Feeling stressed\? Flip on FIDGET mode!/)).toBeTruthy();
    expect(getByText('REVIEW APP')).toBeTruthy();
    expect(getByText('GOT IT')).toBeTruthy();
  });

  it('calls onClose when the close button is pressed', async () => {
    const onClose = jest.fn();
    const { getByText } = await render(
      <InfoModal visible={true} onClose={onClose} />,
    );

    fireEvent.press(getByText('GOT IT'));

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('opens the app listing in the Play Store when review is pressed', async () => {
    const openURL = jest
      .spyOn(Linking, 'openURL')
      .mockResolvedValue(undefined);
    const { getByText } = await render(
      <InfoModal visible={true} onClose={jest.fn()} />,
    );

    fireEvent.press(getByText('REVIEW APP'));

    expect(openURL).toHaveBeenCalledWith(
      'market://details?id=com.retrogamemobile',
    );
  });

  it('falls back to the Play Store web listing if the app link cannot open', async () => {
    const openURL = jest
      .spyOn(Linking, 'openURL')
      .mockRejectedValueOnce(new Error('Unsupported URL'))
      .mockResolvedValueOnce(undefined);
    const { getByText } = await render(
      <InfoModal visible={true} onClose={jest.fn()} />,
    );

    fireEvent.press(getByText('REVIEW APP'));

    await waitFor(() =>
      expect(openURL).toHaveBeenLastCalledWith(
        'https://play.google.com/store/apps/details?id=com.retrogamemobile',
      ),
    );
  });
});
