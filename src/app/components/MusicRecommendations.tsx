'use client';

import { useState, useEffect } from 'react';
import spotifySimpleService from '@/app/service/spotify-simple';

interface Track {
  id: string;
  name: string;
  artist: string;
  album: string;
  preview_url: string | null;
  external_url: string;
  image: string;
  duration_ms: number;
}

interface Props {
  currentEmotion: string;
  isDetecting: boolean;
}

export default function SimpleMusicRecommendations({ currentEmotion, isDetecting }: Props) {
  const [isLoading, setIsLoading] = useState(false);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [lastEmotion, setLastEmotion] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Obtener recomendaciones cuando cambie la emoción
  useEffect(() => {
    if (currentEmotion && currentEmotion !== lastEmotion && isDetecting) {
      const timer = setTimeout(() => {
        getRecommendations(currentEmotion);
        setLastEmotion(currentEmotion);
      }, 2000); // Esperar 2 segundos para evitar muchas requests

      return () => clearTimeout(timer);
    }
  }, [currentEmotion, isDetecting, lastEmotion]);

  const getRecommendations = async (emotion: string) => {
    try {
      setIsLoading(true);
      setError('');
      
      if (!spotifySimpleService.isConfigured()) {
        throw new Error('Spotify no está configurado. Verifica tu NEXT_PUBLIC_SPOTIFY_CLIENT_ID en .env.local');
      }

      const result = await spotifySimpleService.searchByEmotion(emotion, 8);
      setTracks(result.tracks);
      setSearchTerm(result.searchTerm);
    } catch (error: any) {
      console.error('Error obteniendo recomendaciones:', error);
      if (error.message.includes('CLIENT_ID')) {
        setError('⚠️ Falta configurar NEXT_PUBLIC_SPOTIFY_CLIENT_ID en .env.local');
      } else {
        setError('Error obteniendo recomendaciones musicales. Intenta nuevamente.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const formatDuration = (ms: number) => {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getEmotionEmoji = (emotion: string) => {
    const emojis = {
      happy: '😊',
      sad: '😢',
      angry: '😠',
      surprised: '😲',
      fearful: '😨',
      disgusted: '🤢',
      neutral: '😐'
    };
    return emojis[emotion as keyof typeof emojis] || '🎵';
  };

  const getEmotionColor = (emotion: string): string => {
    const colors: Record<string, string> = {
      happy: 'bg-green-100 text-green-800',
      sad: 'bg-blue-100 text-blue-800',
      angry: 'bg-red-100 text-red-800',
      surprised: 'bg-yellow-100 text-yellow-800',
      fearful: 'bg-purple-100 text-purple-800',
      disgusted: 'bg-orange-100 text-orange-800',
      neutral: 'bg-gray-100 text-gray-800'
    };
    return colors[emotion] || 'bg-gray-100 text-gray-800';
  };

  if (isLoading) {
    return <div className="p-4 text-center">Cargando recomendaciones...</div>;
  }

  // if (tracks.length === 0) {
  //   return <div className="p-4 text-center text-gray-500">No hay recomendaciones disponibles</div>;
  // }

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      {/* Header */}
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-2">
          🎵 Recomendaciones Musicales
        </h3>
        <p className="text-sm text-gray-600">
          Música curada basada en tu estado emocional
        </p>
        
        {currentEmotion && isDetecting && (
          <div className={`inline-flex items-center px-4 py-2 rounded-full mt-3 ${getEmotionColor(currentEmotion)}`}>
            <span className="text-2xl mr-2">{getEmotionEmoji(currentEmotion)}</span>
            <span className="font-medium">
              Música para: {currentEmotion}
            </span>
          </div>
        )}

        {searchTerm && (
          <div className="mt-2">
            <span className="text-xs bg-blue-50 text-blue-600 px-2 py-1 rounded-full">
              Género: {searchTerm}
            </span>
          </div>
        )}
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
          {error}
        </div>
      )}

      {/* Lista de canciones */}
      {tracks.length > 0 && !isLoading && (
        <div className="space-y-3">
          <p className="text-sm text-gray-600 mb-4">
            {tracks.length} canciones encontradas para tu estado de ánimo
          </p>
          
          {tracks.map((track, index) => (
            <div
              key={track.id}
              className="flex items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              {/* Número */}
              <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium mr-3 flex-shrink-0">
                {index + 1}
              </div>

              {/* Imagen del álbum */}
              <div className="w-12 h-12 bg-gray-300 rounded-md mr-3 flex-shrink-0 overflow-hidden">
                {track.image ? (
                  <img 
                    src={track.image} 
                    alt={track.album}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-500">
                    🎵
                  </div>
                )}
              </div>

              {/* Info de la canción */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">
                  {track.name}
                </p>
                <p className="text-sm text-gray-600 truncate">
                  {track.artist} • {track.album}
                </p>
                <p className="text-xs text-gray-500">
                  {formatDuration(track.duration_ms)}
                </p>
              </div>

              {/* Botones de acción */}
              <div className="flex items-center space-x-2 ml-3">
                {track.preview_url && (
                  <button
                    onClick={() => {
                      const audio = new Audio(track.preview_url!);
                      audio.play().catch(err => console.log('Error reproduciendo:', err));
                    }}
                    className="p-2 text-gray-500 hover:text-blue-600 transition-colors rounded-full hover:bg-blue-50"
                    title="Vista previa (30s)"
                  >
                    ▶️
                  </button>
                )}
                
                <a
                  href={track.external_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 text-gray-500 hover:text-green-600 transition-colors rounded-full hover:bg-green-50"
                  title="Abrir en Spotify"
                >
                  🎵
                </a>
              </div>
            </div>
          ))}

          {/* Footer */}
          <div className="text-center mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              💡 Haz diferentes expresiones para obtener música variada
            </p>
          </div>
        </div>
      )}

      {/* Estado cuando no hay canciones */}
      {!isLoading && tracks.length === 0 && isDetecting && !error && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">🎯</div>
          <p>Detecta una emoción para obtener recomendaciones musicales</p>
        </div>
      )}

      {/* Estado inicial */}
      {!isDetecting && tracks.length === 0 && !isLoading && (
        <div className="text-center py-8 text-gray-500">
          <div className="text-4xl mb-2">😊</div>
          <p>Permite el acceso a la cámara para comenzar</p>
          <p className="text-sm mt-2">Tu expresión facial determinará el tipo de música</p>
        </div>
      )}
    </div>
  );
}