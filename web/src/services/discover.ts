const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3333';

export type TimeBucket = 'LIVE' | 'TODAY' | 'WEEKEND' | 'UPCOMING';
export type CardKind = 'SHOW_WITH_PROMO' | 'SHOW_ONLY' | 'PROMO_ONLY';
export type AdmissionType = 'FREE' | 'ENTRY' | 'COVER';

export interface DiscoverItem {
    id: string;
    kind: CardKind;
    priority: number;
    bucket: TimeBucket;
    place: {
        id: string;
        name: string;
        neighborhood: string;
        city: string;
        address: string;
        openingHours: string;
    };
    show: {
        id: string;
        title: string;
        description: string | null;
        startTime: string;
        endTime: string;
        genres: string[];
        admissionType: AdmissionType;
        admissionPrice: number | null;
    } | null;
    promotions: {
        id: string;
        title: string;
        description: string | null;
        validUntil: string;
    }[];
}

export interface DiscoverResponse {
    city: string;
    generatedAt: string;
    items: DiscoverItem[];
    grouped: Record<TimeBucket, DiscoverItem[]>;
}

export async function fetchCities(): Promise<string[]> {
    const res = await fetch(`${API_URL}/cities`);
    if (!res.ok) throw new Error('Falha ao carregar cidades');
    const data = await res.json();
    return data.cities;
}

export async function fetchDiscover(city: string): Promise<DiscoverResponse> {
    const res = await fetch(
        `${API_URL}/discover?city=${encodeURIComponent(city)}`
    );
    if (!res.ok) throw new Error('Falha ao carregar programação');
    return res.json();
}