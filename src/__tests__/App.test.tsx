import { act, fireEvent, render, screen } from '@testing-library/react-native';
import * as LocalAuthentication from 'expo-local-authentication';
import { Alert, AppState, type AppStateStatus } from 'react-native';

import App from '../../App';
import { readFixture } from './fixtures';

jest.mock('expo-local-authentication');
jest.mock('expo-splash-screen', () => ({ preventAutoHideAsync: jest.fn(), hide: jest.fn() }));
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default
);
jest.mock('../components/MoleculeViewer', () => {
  const { Text } = jest.requireActual('react-native');
  return function MockViewer({ ligand }: { ligand: { name: string } }) {
    return <Text>{ligand.name}</Text>;
  };
});

const auth = jest.mocked(LocalAuthentication);
const { SecurityLevel } = jest.requireActual<typeof LocalAuthentication>(
  'expo-local-authentication'
);

let listeners: ((state: AppStateStatus) => void)[] = [];
const changeAppState = (state: AppStateStatus) =>
  act(async () => listeners.forEach((listener) => listener(state)));

beforeEach(() => {
  listeners = [];
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
    listeners.push(listener);
    return { remove: () => (listeners = listeners.filter((l) => l !== listener)) };
  });
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  auth.getEnrolledLevelAsync.mockResolvedValue(SecurityLevel.BIOMETRIC_STRONG);
  auth.authenticateAsync.mockResolvedValue({ success: true });
});

async function openApp() {
  await render(<App />);
  await fireEvent.press(await screen.findByText('Unlock'));
  await screen.findByText('Ligands');
}

describe('lock', () => {
  it('shows nothing until the user is recognised', async () => {
    auth.authenticateAsync.mockResolvedValueOnce({ success: false, error: 'authentication_failed' });
    await render(<App />);
    await fireEvent.press(await screen.findByText('Unlock'));
    expect(Alert.alert).toHaveBeenCalledTimes(1);
    expect(screen.queryByText('Ligands')).toBeNull();
  });

  it('does not complain when the user cancels', async () => {
    auth.authenticateAsync.mockResolvedValueOnce({ success: false, error: 'user_cancel' });
    await render(<App />);
    await fireEvent.press(await screen.findByText('Unlock'));
    expect(Alert.alert).not.toHaveBeenCalled();
    expect(screen.queryByText('Ligands')).toBeNull();
  });

  it('stays locked when the security check fails', async () => {
    auth.getEnrolledLevelAsync.mockRejectedValueOnce(new Error('broken'));
    await render(<App />);
    expect(await screen.findByText('Unlock')).toBeTruthy();
    expect(screen.queryByText('Continue')).toBeNull();
  });

  it('tells the user when the phone has no screen lock', async () => {
    auth.getEnrolledLevelAsync.mockResolvedValue(SecurityLevel.NONE);
    await render(<App />);
    await fireEvent.press(await screen.findByText('Continue'));
    expect(await screen.findByText('Ligands')).toBeTruthy();
    expect(auth.authenticateAsync).not.toHaveBeenCalled();
  });

  it('locks again in the background, but not for a passing interruption', async () => {
    await openApp();
    await changeAppState('inactive');
    expect(screen.queryByText('Unlock')).toBeNull();
    await changeAppState('background');
    expect(await screen.findByText('Unlock')).toBeTruthy();
  });
});

describe('ligands', () => {
  const realFetch = global.fetch;
  afterEach(() => {
    global.fetch = realFetch;
  });

  it('searches codes and names in any letter case, and clears the search', async () => {
    await openApp();
    await fireEvent.changeText(screen.getByLabelText('Search ligands'), ' atp');
    expect(await screen.findByText('ATP')).toBeTruthy();
    expect(screen.queryByText('001')).toBeNull();

    await fireEvent.changeText(screen.getByLabelText('Search ligands'), 'zinc');
    expect(await screen.findByText('ZN')).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText('Search ligands'), 'nothing');
    expect(await screen.findByText('No ligand found')).toBeTruthy();

    await fireEvent.press(screen.getByLabelText('Clear search'));
    expect(await screen.findByText('001')).toBeTruthy();
  });

  it('explains a failed download and lets the user retry', async () => {
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    const mock = jest.fn().mockRejectedValueOnce(new Error('offline'));
    global.fetch = mock;
    await openApp();
    await fireEvent.press(await screen.findByText('001'));
    expect(await screen.findByText('Could not load 001')).toBeTruthy();

    mock.mockResolvedValue({ ok: true, text: async () => readFixture('ATP') });
    await fireEvent.press(screen.getByText('Retry'));
    expect(await screen.findByText("ADENOSINE-5'-TRIPHOSPHATE")).toBeTruthy();
  });
});
