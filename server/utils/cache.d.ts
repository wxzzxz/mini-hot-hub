export function getCache<T = unknown>(key: string): T | undefined;
export function getDefaultTtlSec(): number;
export function setCache<T = unknown>(key: string, data: T, ttlSec?: number): T;
