// Servicio de Spotify más simple que no requiere HTTPS
// Solo necesita el Client ID

const CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID!;

// Mapeo de emociones a géneros y características
const EMOTION_TO_SEARCH: Record<string, string[]> = {
  happy: ['pop', 'dance', 'funk', 'soul', 'disco', 'upbeat'],
  sad: ['indie', 'alternative', 'acoustic', 'melancholy', 'blues'],
  angry: ['rock', 'metal', 'punk', 'hard rock', 'heavy metal'],
  surprised: ['electronic', 'edm', 'synth-pop', 'energetic'],
  fearful: ['ambient', 'classical', 'instrumental', 'calm'],
  disgusted: ['grunge', 'alternative rock', 'indie rock'],
  neutral: ['pop', 'indie', 'chill', 'lo-fi', 'alternative']
};

interface SpotifyTrack {
  id: string;
  name: string;
  artists: Array<{ name: string }>;
  album: {
    name: string;
    images: Array<{ url: string }>;
  };
  external_urls: {
    spotify: string;
  };
  preview_url: string | null;
  duration_ms: number;
}

class SpotifySimpleService {
  private accessToken: string | null = null;
  private tokenExpiry: number = 0;

  // Obtener token usando Client Credentials Flow (solo para búsquedas públicas)
  async getAccessToken(): Promise<string> {
    const response = await fetch('/api/spotify-token');
    if (!response.ok) {
      throw new Error('Error obteniendo token desde backend');
    }
    const data = await response.json();
    return data.access_token;
  }

  // Buscar música basada en emoción
  async searchByEmotion(emotion: string, limit = 10) {
    try { 
      const token = await this.getAccessToken();
      
      const searchTerms = EMOTION_TO_SEARCH[emotion] || EMOTION_TO_SEARCH.neutral;
      const randomTerm = searchTerms[Math.floor(Math.random() * searchTerms.length)];
      
      const searchQuery = encodeURIComponent(`genre:${randomTerm} year:2020-2024`);
      const url = `https://api.spotify.com/v1/search?q=${searchQuery}&type=track&limit=${limit}&market=US`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error(`Error en búsqueda: ${response.status}`);
      }

      const data = await response.json();
      console.log(data);
      
      return {
        emotion,
        tracks: data.tracks.items.map((track: SpotifyTrack) => ({
          id: track.id,
          name: track.name,
          artist: track.artists[0]?.name,
          album: track.album.name,
          preview_url: track.preview_url,
          external_url: track.external_urls.spotify,
          image: track.album.images[0]?.url,
          duration_ms: track.duration_ms
        })),
        searchTerm: randomTerm
      };
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error('Error buscando música por emoción:', error.message);
      } else {
        console.error('Error desconocido al buscar música por emoción');
      }
      throw error;
    }
  }

  // Método simplificado para verificar si está configurado
  isConfigured(): boolean {
    return !!CLIENT_ID;
  }
}

const spotifySimpleService = new SpotifySimpleService();
export default spotifySimpleService;