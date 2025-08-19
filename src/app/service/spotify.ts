import { SpotifyApi } from '@spotify/web-api-ts-sdk';

// Configuración de Spotify
const CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID!;
const REDIRECT_URI = typeof window !== 'undefined' ? `${window.location.origin}/callback` : '';

// Mapeo de emociones a características musicales
const EMOTION_TO_MUSIC_FEATURES = {
  happy: {
    valence: [0.7, 1.0],      // Muy positivo
    energy: [0.6, 1.0],       // Energético
    danceability: [0.6, 1.0], // Bailable
    genres: ['pop', 'dance', 'funk', 'soul', 'disco']
  },
  sad: {
    valence: [0.0, 0.3],      // Muy negativo
    energy: [0.0, 0.4],       // Poco energético
    acousticness: [0.5, 1.0], // Más acústico
    genres: ['indie', 'alternative', 'acoustic', 'singer-songwriter', 'blues']
  },
  angry: {
    valence: [0.0, 0.4],      // Negativo
    energy: [0.7, 1.0],       // Muy energético
    loudness: [-5, 0],        // Fuerte
    genres: ['rock', 'metal', 'punk', 'hard-rock', 'heavy-metal']
  },
  surprised: {
    valence: [0.5, 0.8],      // Positivo-neutral
    energy: [0.6, 0.9],       // Energético
    tempo: [120, 180],        // Tempo medio-alto
    genres: ['electronic', 'edm', 'synth-pop', 'new-wave']
  },
  fearful: {
    valence: [0.0, 0.3],      // Negativo
    energy: [0.3, 0.6],       // Medio
    instrumentalness: [0.5, 1.0], // Más instrumental
    genres: ['ambient', 'classical', 'new-age', 'instrumental']
  },
  disgusted: {
    valence: [0.0, 0.4],      // Negativo
    energy: [0.4, 0.7],       // Medio
    genres: ['grunge', 'alternative', 'indie-rock', 'post-rock']
  },
  neutral: {
    valence: [0.4, 0.6],      // Neutral
    energy: [0.4, 0.7],       // Medio
    genres: ['pop', 'indie', 'alternative', 'chill', 'lo-fi']
  }
};

class SpotifyService {
  private api: SpotifyApi | null = null;
  private isAuthenticated = false;

  // Inicializar Spotify API
  async initialize() {
    if (typeof window === 'undefined') return;

    try {
      this.api = SpotifyApi.withUserAuthorization(
        CLIENT_ID,
        REDIRECT_URI,
        ['user-read-private', 'user-read-email', 'playlist-read-private']
      );
      
      // Verificar si ya está autenticado
      const profile = await this.api.currentUser.profile();
      this.isAuthenticated = !!profile;
      return true;
    } catch (error) {
      console.log('Usuario no autenticado aún');
      this.isAuthenticated = false;
      return false;
    }
  }

  // Autenticar usuario
  async authenticate() {
    if (!this.api) await this.initialize();
    
    try {
      if (this.api) {
        const profile = await this.api.currentUser.profile();
        this.isAuthenticated = true;
        return profile;
      }
    } catch (error) {
      console.error('Error autenticando:', error);
      throw error;
    }
  }

  // Obtener recomendaciones basadas en emoción
  async getRecommendationsByEmotion(emotion: string, limit = 10) {
    if (!this.api || !this.isAuthenticated) {
      throw new Error('No autenticado con Spotify');
    }

    try {
      const features = EMOTION_TO_MUSIC_FEATURES[emotion as keyof typeof EMOTION_TO_MUSIC_FEATURES] 
                     || EMOTION_TO_MUSIC_FEATURES.neutral;

      // Parámetros para las recomendaciones
      const params: any = {
        limit,
        market: 'US',
        seed_genres: features.genres.slice(0, 2) // Máximo 2 géneros
      };

      // Añadir características musicales
      if (features.valence) {
        params.min_valence = features.valence[0];
        params.max_valence = features.valence[1];
      }
      if (features.energy) {
        params.min_energy = features.energy[0];
        params.max_energy = features.energy[1];
      }
      if (features.danceability) {
        params.min_danceability = features.danceability[0];
        params.max_danceability = features.danceability[1];
      }

      const recommendations = await this.api.recommendations.get(params);
      
      return {
        emotion,
        tracks: recommendations.tracks.map(track => ({
          id: track.id,
          name: track.name,
          artist: track.artists[0]?.name,
          album: track.album.name,
          preview_url: track.preview_url,
          external_url: track.external_urls.spotify,
          image: track.album.images[0]?.url,
          duration_ms: track.duration_ms
        })),
        features: features.genres
      };
    } catch (error) {
      console.error('Error obteniendo recomendaciones:', error);
      throw error;
    }
  }

  // Verificar estado de autenticación
  isAuth() {
    return this.isAuthenticated;
  }

  // Obtener perfil del usuario
  async getUserProfile() {
    if (!this.api || !this.isAuthenticated) return null;
    
    try {
      return await this.api.currentUser.profile();
    } catch (error) {
      console.error('Error obteniendo perfil:', error);
      return null;
    }
  }
}

// Instancia singleton
const spotifyService = new SpotifyService();

export default spotifyService;