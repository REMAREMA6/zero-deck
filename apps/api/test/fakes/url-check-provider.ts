import type { UrlCheckProvider } from '../../src/modules/website/url-checking.js';

export interface FakeUrlCheckProviderCall {
  url: string;
  signal: AbortSignal;
}

export class FakeUrlCheckProvider implements UrlCheckProvider {
  readonly calls: FakeUrlCheckProviderCall[] = [];
  private readonly response: unknown;
  private readonly failure: Error | undefined;

  constructor(options: { response?: unknown; error?: Error } = {}) {
    this.response =
      'response' in options
        ? options.response
        : {
            verdict: 'no_match',
            explanation: 'No known match was returned.',
          };
    this.failure = options.error;
  }

  async lookup(input: FakeUrlCheckProviderCall): Promise<unknown> {
    this.calls.push({ url: input.url, signal: input.signal });
    if (this.failure) throw this.failure;
    return this.response;
  }
}
