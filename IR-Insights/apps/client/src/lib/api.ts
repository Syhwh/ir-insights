import axios from 'axios';

/**
 * Shared axios instance. Base URL is empty by default so requests hit "/api"
 * and use the Vite dev proxy; set VITE_API_URL for a deployed backend.
 * `withCredentials` is on so auth cookies flow once auth lands.
 */
export const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL ?? ''}/api`,
  withCredentials: true,
  timeout: 15_000,
});
