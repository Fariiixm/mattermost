// Copyright (c) 2015-present Mattermost, Inc. All Rights Reserved.
// See LICENSE.txt for license information.

import type {ChannelOption} from './types';

export const WORKLOAD_API_BASE = '/api/v4/workload_identities';

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number) {
        super(message);
        this.status = status;
    }
}

export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
    const res = await fetch(`${WORKLOAD_API_BASE}${path}`, {
        method,
        credentials: 'same-origin',
        headers: {
            'Content-Type': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.status === 204) {
        return undefined as T;
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new ApiError(data.error || data.message || `Request failed (${res.status})`, res.status);
    }
    return data as T;
}

export const get = <T>(path: string) => api<T>('GET', path);
export const post = <T>(path: string, body?: unknown) => api<T>('POST', path, body ?? {});
export const put = <T>(path: string, body: unknown) => api<T>('PUT', path, body);
export const del = (path: string) => api<void>('DELETE', path);

export async function listTeamChannels(teamId: string): Promise<ChannelOption[]> {
    const res = await fetch(`/api/v4/users/me/teams/${encodeURIComponent(teamId)}/channels`, {
        method: 'GET',
        credentials: 'same-origin',
        headers: {'X-Requested-With': 'XMLHttpRequest'},
    });
    if (!res.ok) {
        return [];
    }
    const channels = (await res.json().catch(() => [])) as ChannelOption[];
    return channels.filter((c) => c.type === 'O' || c.type === 'P');
}
