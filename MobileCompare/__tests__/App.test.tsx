import React from 'react';
import { render, screen, userEvent } from '@testing-library/react-native';
import App from '../App';
import { VALID_EMAIL, VALID_PASSWORD } from '../logic';

// Mirrors the E2E scenarios (S1-S4) at component level, with no device or emulator.

type User = ReturnType<typeof userEvent.setup>;

async function setup(): Promise<User> {
  const user = userEvent.setup();
  await render(<App />);
  return user;
}

async function login(
  user: User,
  email: string = VALID_EMAIL,
  password: string = VALID_PASSWORD,
): Promise<void> {
  await user.type(screen.getByTestId('email-input'), email);
  await user.type(screen.getByTestId('password-input'), password);
  await user.press(screen.getByTestId('login-button'));
}

describe('Login (S1, S4)', () => {
  it('starts on the sign-in screen with no error', async () => {
    await setup();
    expect(screen.getByTestId('login-screen')).toBeOnTheScreen();
    expect(screen.queryByTestId('error-message')).not.toBeOnTheScreen();
    expect(screen.queryByTestId('welcome-text')).not.toBeOnTheScreen();
  });

  it('S1: valid credentials open the home screen', async () => {
    const user = await setup();
    await login(user);
    expect(screen.getByTestId('welcome-text')).toBeOnTheScreen();
    expect(screen.queryByTestId('login-screen')).not.toBeOnTheScreen();
  });

  it('S4: wrong password shows an error and stays on sign-in', async () => {
    const user = await setup();
    await login(user, VALID_EMAIL, 'wrong');
    expect(screen.getByTestId('error-message')).toHaveTextContent('Invalid credentials');
    expect(screen.getByTestId('login-screen')).toBeOnTheScreen();
  });

  it('S4: submitting empty fields shows an error', async () => {
    const user = await setup();
    await user.press(screen.getByTestId('login-button'));
    expect(screen.getByTestId('error-message')).toBeOnTheScreen();
  });

  it('clears the error after a successful retry', async () => {
    const user = await setup();
    await login(user, VALID_EMAIL, 'wrong');
    await user.clear(screen.getByTestId('password-input'));
    await user.type(screen.getByTestId('password-input'), VALID_PASSWORD);
    await user.press(screen.getByTestId('login-button'));
    expect(screen.getByTestId('welcome-text')).toBeOnTheScreen();
    expect(screen.queryByTestId('error-message')).not.toBeOnTheScreen();
  });
});

describe('Cart and logout (S2, S3)', () => {
  it('S2: the cart starts empty and counts each item added', async () => {
    const user = await setup();
    await login(user);
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('0');
    await user.press(screen.getByTestId('add-to-cart-button'));
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('1');
    await user.press(screen.getByTestId('add-to-cart-button'));
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('2');
  });

  it('S3: logout returns to the sign-in screen', async () => {
    const user = await setup();
    await login(user);
    await user.press(screen.getByTestId('logout-button'));
    expect(screen.getByTestId('login-screen')).toBeOnTheScreen();
    expect(screen.queryByTestId('welcome-text')).not.toBeOnTheScreen();
  });

  it('the cart is empty again after logging out and back in', async () => {
    const user = await setup();
    await login(user);
    await user.press(screen.getByTestId('add-to-cart-button'));
    await user.press(screen.getByTestId('logout-button'));
    await login(user);
    expect(screen.getByTestId('cart-badge')).toHaveTextContent('0');
  });
});