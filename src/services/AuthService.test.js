import axios from 'axios';
import authService from './AuthService';

jest.mock('axios', () => ({
  __esModule: true,
  default: {
    post: jest.fn()
  }
}));

test('comparte una renovación concurrente para evitar rotar la cookie dos veces', async () => {
  const data = { accessToken: 'rotated-access-token', tokenType: 'Bearer', role: 'CLIENTE' };
  axios.post.mockResolvedValue({ data });

  const firstRequest = authService.refresh();
  const concurrentRequest = authService.refresh();

  expect(axios.post).toHaveBeenCalledTimes(1);
  expect(axios.post).toHaveBeenCalledWith(
    'http://localhost:8080/api/v1/auth/refresh',
    {},
    { withCredentials: true }
  );
  await expect(firstRequest).resolves.toEqual(data);
  await expect(concurrentRequest).resolves.toEqual(data);

  await authService.refresh();
  expect(axios.post).toHaveBeenCalledTimes(2);
});
