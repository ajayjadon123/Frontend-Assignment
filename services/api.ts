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

// Cache for API responses
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Helper function to get cached data or fetch new data
async function getCachedData<T>(url: string): Promise<T> {
  const cached = cache.get(url);
  const now = Date.now();

  if (cached && now - cached.timestamp < CACHE_DURATION) {
    return cached.data as T;
  }

  const response = await axios.get<T>(url);
  cache.set(url, { data: response.data, timestamp: now });
  return response.data;
}

export const fetchCharacters = async (url: string = `${BASE_URL}/people/`): Promise<ApiResponse> => {
  return getCachedData<ApiResponse>(url);
};

export const fetchHomeworld = async (url: string): Promise<Homeworld> => {
  return getCachedData<Homeworld>(url);
};

export const fetchFilm = async (url: string): Promise<Film> => {
  return getCachedData<Film>(url);
};

export const fetchVehicle = async (url: string): Promise<Vehicle> => {
  return getCachedData<Vehicle>(url);
};

export const fetchStarship = async (url: string): Promise<Starship> => {
  return getCachedData<Starship>(url);
};

export const fetchSpecies = async (url: string): Promise<Species> => {
  return getCachedData<Species>(url);
};

export const fetchCharacterDetails = async (character: Character): Promise<CharacterDetails> => {
  const urls: string[] = [];
  
  if (character.homeworld) urls.push(character.homeworld);
  if (character.films?.length) urls.push(...character.films);
  if (character.vehicles?.length) urls.push(...character.vehicles);
  if (character.starships?.length) urls.push(...character.starships);
  if (character.species?.length) urls.push(...character.species);

  const results = await Promise.allSettled(
    urls.map((url) => {
      if (url.includes('/planets/')) return fetchHomeworld(url);
      if (url.includes('/films/')) return fetchFilm(url);
      if (url.includes('/vehicles/')) return fetchVehicle(url);
      if (url.includes('/starships/')) return fetchStarship(url);
      if (url.includes('/species/')) return fetchSpecies(url);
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
};
