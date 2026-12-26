import { describe, expect, test } from 'bun:test';
import { getHobbyDetailResponse } from '../src/utils/hobby-detail-response';

describe('getHobbyDetailResponse', () => {
  test('treats failed or missing settings as unavailable', () => {
    expect(getHobbyDetailResponse({ settingsAvailable: false })).toEqual({
      status: 503,
      cacheable: false,
      redirectTo404: false
    });
  });

  test.each([400, 403, 404])('redirects absent or withdrawn documents (%i)', (documentStatus) => {
    expect(getHobbyDetailResponse({ settingsAvailable: true, documentStatus })).toEqual({
      status: 404,
      cacheable: false,
      redirectTo404: true
    });
  });

  test('treats non-ok document responses and empty success payloads as unavailable', () => {
    expect(getHobbyDetailResponse({ settingsAvailable: true, documentStatus: 500 })).toMatchObject({
      status: 503,
      cacheable: false
    });
    expect(
      getHobbyDetailResponse({ settingsAvailable: true, documentStatus: 200, hasDocument: false })
    ).toMatchObject({ status: 503, cacheable: false });
  });

  test('preserves content while marking child-list failures unavailable', () => {
    expect(
      getHobbyDetailResponse({
        settingsAvailable: true,
        documentStatus: 200,
        hasDocument: true,
        childDocumentsUnavailable: true
      })
    ).toEqual({ status: 503, cacheable: false, redirectTo404: false });
  });

  test('allows normal caching only for complete successful content', () => {
    expect(
      getHobbyDetailResponse({
        settingsAvailable: true,
        documentStatus: 200,
        hasDocument: true
      })
    ).toEqual({
      status: 200,
      cacheable: true,
      redirectTo404: false
    });
  });
});
