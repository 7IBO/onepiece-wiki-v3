/**
 * API configuration
 * In production, this will point to your cloud API
 * In development, it points to the local Bun server
 */
export const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001";