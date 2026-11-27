import { HostRequestError, type connectHost } from '@openchamber/sdk';

import type { Failure, Inspection, Part } from '../shared/types.ts';

export type Host = ReturnType<typeof connectHost>;

export type Problem = {
  code: string;
  title: string;
  message: string;
  searched?: string[];
  /** Settings → Extensions is where the user fixes it. */
  settings?: boolean;
};

export type Answer<T> = { ok: true; data: T } | { ok: false; problem: Problem };

const HOST_PROBLEMS: Record<string, Omit<Problem, 'code'>> = {
  NO_SERVICE: { title: 'Usługa lokalna nie jest dozwolona', message: 'To rozszerzenie czyta mise przez usługę lokalną. Włącz ją w Ustawienia → Rozszerzenia.', settings: true },
  DISABLED: { title: 'Rozszerzenie wstrzymane', message: 'Wznów rozszerzenie mise w Ustawienia → Rozszerzenia.', settings: true },
  SERVICE_FAILED: { title: 'Usługa mise nie uruchomiła się', message: 'Usługa lokalna przestała działać lub nigdy nie była gotowa. Spróbuj ponownie; jeśli problem się powtarza, sprawdź Ustawienia → Rozszerzenia.' },
  REQUEST_FAILED: { title: 'Brak odpowiedzi od usługi mise', message: 'Żądanie zostało wysłane, ale nie wróciła żadna użyteczna odpowiedź.' },
  HOST_TIMEOUT: { title: 'mise zajął zbyt dużo czasu', message: 'OpenChamber przestał czekać na usługę mise.' },
  RESPONSE_TOO_LARGE: { title: 'Zbyt dużo danych', message: 'Usługa mise odpowiedziała większą ilością danych, niż OpenChamber akceptuje.' },
};

const SERVICE_TITLES: Record<string, string> = {
  'invalid-scope': 'Nie ma tu nic do sprawdzenia',
  'bad-request': 'Nie ma tu nic do sprawdzenia',
  'no-git': 'Nie znaleziono git',
  'no-mise': 'Nie znaleziono mise',
  busy: 'mise jest zajęty',
  unauthorized: 'Usługa odrzuciła żądanie',
  'not-found': 'Nieznana operacja',
};

const isFailure = (value: unknown): value is Failure => (
  typeof value === 'object' && value !== null && typeof (value as Failure).error?.code === 'string'
);

const call = async (host: Host, request: Parameters<Host['serviceRequest']>[0]): Promise<Answer<unknown>> => {
  let result: Awaited<ReturnType<Host['serviceRequest']>>;
  try {
    result = await host.serviceRequest(request);
  } catch (error) {
    const code = error instanceof HostRequestError ? error.code : 'HOST_UNAVAILABLE';
    const known = HOST_PROBLEMS[code];
    return { ok: false, problem: { code, ...(known ?? { title: 'OpenChamber jest niedostępny', message: error instanceof Error ? error.message : String(error) }) } };
  }
  let body: unknown;
  try { body = JSON.parse(result.body); } catch {
    return { ok: false, problem: { code: 'bad-answer', title: 'Nieoczekiwana odpowiedź', message: `Usługa mise odpowiedziała HTTP ${result.status} czymś, co nie jest JSON-em.` } };
  }
  if (isFailure(body)) {
    const { code, message, searched } = body.error;
    return { ok: false, problem: { code, title: SERVICE_TITLES[code] ?? 'Błąd usługi mise', message, searched } };
  }
  return { ok: true, data: body };
};

export const inspectDirectory = async (host: Host, directory: string, parts: Part[]): Promise<Answer<Inspection>> => {
  const answer = await call(host, { method: 'GET', path: '/inspect', query: { directory, parts: parts.join(',') } });
  if (!answer.ok) return answer;
  const data = answer.data as Inspection;
  if (typeof data?.scope?.directory !== 'string' || typeof data?.mise?.path !== 'string') {
    return { ok: false, problem: { code: 'bad-answer', title: 'Nieoczekiwana odpowiedź', message: 'Usługa mise odpowiedziała w formie, której ten panel nie rozumie.' } };
  }
  return { ok: true, data };
};

export const announcePins = (host: Host, directory: string): void => {
  void host.serviceRequest({ method: 'POST', path: '/pins-changed', body: JSON.stringify({ directory }) }).catch(() => undefined);
};
