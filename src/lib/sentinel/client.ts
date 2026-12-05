import axios from "axios";

export const SENTINEL_API_URL: string =
  (import.meta.env["VITE_SENTINEL_API_URL"] as string | undefined) ?? "http://127.0.0.1:8000";

export const sentinelApi = axios.create({ baseURL: SENTINEL_API_URL, timeout: 15000 });

export const sentinelWsUrl = () => `${SENTINEL_API_URL.replace(/^http/, "ws")}/ws/events`;
