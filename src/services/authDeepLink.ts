import { supabase } from './supabase';

export async function handleAuthDeepLink(url: string) {
  try {
    const parsedUrl = new URL(url);

    // Handle Supabase PKCE recovery links.
    const code = parsedUrl.searchParams.get('code');

    if (code) {
      const { data, error } =
        await supabase.auth.exchangeCodeForSession(code);

      if (error) {
        throw error;
      }

      return data.session;
    }

    // Handle recovery links containing session tokens.
    const fragment = new URLSearchParams(
      parsedUrl.hash.replace(/^#/, ''),
    );

    const accessToken = fragment.get('access_token');
    const refreshToken = fragment.get('refresh_token');

    if (accessToken && refreshToken) {
      const { data, error } = await supabase.auth.setSession({
        access_token: accessToken,
        refresh_token: refreshToken,
      });

      if (error) {
        throw error;
      }

      return data.session;
    }

    throw new Error('The recovery link is invalid or incomplete.');
  } catch (error) {
    throw error instanceof Error
      ? error
      : new Error('Unable to process the recovery link.');
  }
}