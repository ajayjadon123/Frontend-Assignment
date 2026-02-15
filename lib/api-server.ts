import axios from 'axios';
import {
  ApiResponse,
  Character,
  Homeworld,
  Film,
  Vehicle,
  Starship,
  Species,
  CharacterDetails,
} from '@/types';

const BASE_URL = 'https://swapi.py4e.com/api';

// Server-side cache (in-memory for SSR) with LRU-like behavior
const serverCache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const MAX_CACHE_SIZE = 1000; // Prevent memory leaks

// Clean up old cache entries periodically
function cleanupCache() {
  const now = Date.now();
  const entriesToDelete: string[] = [];
  
  for (const [key, value] of serverCache.entries()) {
    if (now - value.timestamp > CACHE_DURATION) {
      entriesToDelete.push(key);
    }
  }
  
  entriesToDelete.forEach(key => serverCache.delete(key));
  
  // If cache is still too large, remove oldest entries
  if (serverCache.size > MAX_CACHE_SIZE) {
    const sortedEntries = Array.from(serverCache.entries())
      .sort((a, b) => a[1].timestamp - b[1].timestamp);
    const toRemove = sortedEntries.slice(0, serverCache.size - MAX_CACHE_SIZE);
    toRemove.forEach(([key]) => serverCache.delete(key));
  }
}

// Cleanup cache every 5 minutes
if (typeof setInterval !== 'undefined') {
  setInterval(cleanupCache, CACHE_DURATION);
}

async function getCachedData<T>(url: string): Promise<T> {
  cleanupCache(); // Cleanup before checking cache
  
  const cached = serverCache.get(url);
  const now = Date.now();

  if (cached && now - cached.timestamp < CACHE_DURATION) {
    return cached.data as T;
  }

  try {
    // Use axios with timeout and better error handling
    const response = await axios.get<T>(url, {
      timeout: 10000, // 10 second timeout
      headers: {
        'Accept': 'application/json',
      },
    });
    serverCache.set(url, { data: response.data, timestamp: now });
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${url}:`, error);
    throw error;
  }
}

export async function fetchCharactersSSR(url: string = `${BASE_URL}/people/`): Promise<ApiResponse> {
  return getCachedData<ApiResponse>(url);
}

export async function fetchHomeworldSSR(url: string): Promise<Homeworld> {
  return getCachedData<Homeworld>(url);
}

export async function fetchFilmSSR(url: string): Promise<Film> {
  return getCachedData<Film>(url);
}

export async function fetchVehicleSSR(url: string): Promise<Vehicle> {
  return getCachedData<Vehicle>(url);
}

export async function fetchStarshipSSR(url: string): Promise<Starship> {
  return getCachedData<Starship>(url);
}

export async function fetchSpeciesSSR(url: string): Promise<Species> {
  return getCachedData<Species>(url);
}

// Fetch homeworld immediately for a character (optimistic loading)
export async function fetchCharacterHomeworld(character: Character): Promise<string> {
  if (!character.homeworld) return 'Unknown';
  
  try {
    const homeworld = await fetchHomeworldSSR(character.homeworld);
    return homeworld.name;
  } catch (error) {
    console.error('Error fetching homeworld:', error);
    return 'Unknown';
  }
}

// Fetch species immediately for a character
export async function fetchCharacterSpecies(character: Character): Promise<string> {
  if (!character.species || character.species.length === 0) return 'Unknown';
  
  try {
    const species = await fetchSpeciesSSR(character.species[0]);
    return species.name;
  } catch (error) {
    console.error('Error fetching species:', error);
    return 'Unknown';
  }
}

// Fetch all character details (for expanded view)
export async function fetchCharacterDetailsSSR(character: Character): Promise<CharacterDetails> {
  const urls: string[] = [];
  
  if (character.homeworld) urls.push(character.homeworld);
  if (character.films?.length) urls.push(...character.films);
  if (character.vehicles?.length) urls.push(...character.vehicles);
  if (character.starships?.length) urls.push(...character.starships);
  if (character.species?.length) urls.push(...character.species);

  const results = await Promise.allSettled(
    urls.map((url) => {
      if (url.includes('/planets/')) return fetchHomeworldSSR(url);
      if (url.includes('/films/')) return fetchFilmSSR(url);
      if (url.includes('/vehicles/')) return fetchVehicleSSR(url);
      if (url.includes('/starships/')) return fetchStarshipSSR(url);
      if (url.includes('/species/')) return fetchSpeciesSSR(url);
      return Promise.resolve(null);
    })
  );

  const details: CharacterDetails = {
    homeworld: { name: '', loading: false, error: null },
    films: { names: [], loading: false, error: null },
    vehicles: { names: [], loading: false, error: null },
    starships: { names: [], loading: false, error: null },
    species: { names: [], loading: false, error: null },
  };

  let urlIndex = 0;

  // Process homeworld
  if (character.homeworld) {
    const result = results[urlIndex++];
    if (result.status === 'fulfilled' && result.value) {
      details.homeworld.name = (result.value as Homeworld).name;
    } else {
      details.homeworld.error = 'Failed to fetch homeworld';
    }
  }

  // Process films
  if (character.films?.length) {
    const filmResults = results.slice(urlIndex, urlIndex + character.films.length);
    urlIndex += character.films.length;
    details.films.names = filmResults
      .filter((r): r is PromiseFulfilledResult<Film> => r.status === 'fulfilled' && r.value !== null)
      .map((r) => r.value.title);
    if (filmResults.some((r) => r.status === 'rejected')) {
      details.films.error = 'Some films failed to load';
    }
  }

  // Process vehicles
  if (character.vehicles?.length) {
    const vehicleResults = results.slice(urlIndex, urlIndex + character.vehicles.length);
    urlIndex += vehicleResults.length;
    details.vehicles.names = vehicleResults
      .filter((r): r is PromiseFulfilledResult<Vehicle> => r.status === 'fulfilled' && r.value !== null)
      .map((r) => r.value.name);
    if (vehicleResults.some((r) => r.status === 'rejected')) {
      details.vehicles.error = 'Some vehicles failed to load';
    }
  }

  // Process starships
  if (character.starships?.length) {
    const starshipResults = results.slice(urlIndex, urlIndex + character.starships.length);
    urlIndex += starshipResults.length;
    details.starships.names = starshipResults
      .filter((r): r is PromiseFulfilledResult<Starship> => r.status === 'fulfilled' && r.value !== null)
      .map((r) => r.value.name);
    if (starshipResults.some((r) => r.status === 'rejected')) {
      details.starships.error = 'Some starships failed to load';
    }
  }

  // Process species
  if (character.species?.length) {
    const speciesResults = results.slice(urlIndex, urlIndex + character.species.length);
    details.species.names = speciesResults
      .filter((r): r is PromiseFulfilledResult<Species> => r.status === 'fulfilled' && r.value !== null)
      .map((r) => r.value.name);
    if (speciesResults.some((r) => r.status === 'rejected')) {
      details.species.error = 'Some species failed to load';
    }
  }

  return details;
}

// Enhanced character with pre-fetched data
export interface CharacterWithDetails extends Character {
  homeworldName?: string;
  speciesName?: string;
}

// Fetch characters with homeworld and species pre-loaded (optimized with Promise.allSettled)
export async function fetchCharactersWithDetails(url: string = `${BASE_URL}/people/`): Promise<{
  characters: CharacterWithDetails[];
  count: number;
  next: string | null;
  previous: string | null;
}> {
  const response = await fetchCharactersSSR(url);
  
  // Pre-fetch homeworld and species for all characters in parallel
  // Use Promise.allSettled to handle partial failures gracefully
  const characterPromises = response.results.map(async (character) => {
    const [homeworldResult, speciesResult] = await Promise.allSettled([
      fetchCharacterHomeworld(character),
      fetchCharacterSpecies(character),
    ]);
    
    return {
      ...character,
      homeworldName: homeworldResult.status === 'fulfilled' ? homeworldResult.value : 'Unknown',
      speciesName: speciesResult.status === 'fulfilled' ? speciesResult.value : 'Unknown',
    };
  });
  
  const charactersWithDetails = await Promise.all(characterPromises);

  return {
    characters: charactersWithDetails,
    count: response.count,
    next: response.next,
    previous: response.previous,
  };
}
