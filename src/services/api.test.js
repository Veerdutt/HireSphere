import { describe, it, expect, vi, afterEach } from 'vitest';
import { apiRequest } from './api';

describe('apiRequest', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('sends JSON headers and parses a JSON response', async () => {
    const mockData = [{ id: 1, company: 'Google India' }];
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => mockData,
    });

    const result = await apiRequest('/jobs');
    expect(result).toEqual(mockData);
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/jobs',
      expect.objectContaining({
        headers: expect.objectContaining({ 'Content-Type': 'application/json' }),
      })
    );
  });

  it('returns null for 204 No Content responses', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 204,
    });

    const result = await apiRequest('/applications/1', { method: 'DELETE' });
    expect(result).toBeNull();
  });

  it('throws an error with server message when response is not ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      text: async () => 'Record not found',
    });

    await expect(apiRequest('/drives/999')).rejects.toThrow('Record not found');
  });
});
