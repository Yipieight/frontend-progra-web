'use client';

import { useState } from 'react';
import Camera from '@/app/components/Camera';
import MusicRecommendations from '@/app/components/MusicRecommendations';

const CLIENT_ID = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID!;

export default function Home() {
  const [currentEmotion, setCurrentEmotion] = useState<string>('');
  const [isDetecting, setIsDetecting] = useState(false);

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-100 to-blue-100 py-8">
      <div className="container mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            🎵 Moodify
          </h1>
          <p className="text-gray-600 text-lg">
            Música personalizada según tu estado de ánimo
          </p>
        </div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Columna izquierda: Detección de emociones */}
          <div className="bg-white rounded-xl shadow-xl p-6">
            <h2 className="text-2xl font-semibold text-center mb-6 text-gray-800">
              Detección de Emociones
            </h2>
            <Camera 
              onEmotionChange={setCurrentEmotion}
              onDetectionChange={setIsDetecting}
            />
          </div>

          {/* Columna derecha: Recomendaciones musicales */}
          <div>
            <MusicRecommendations 
              currentEmotion={currentEmotion}
              isDetecting={isDetecting}
            />
          </div>
        </div>

        {/* Estado del sistema */}
        <div className="mt-8 text-center">
          <div className="bg-white rounded-lg p-4 shadow-md max-w-2xl mx-auto">
            <h3 className="text-lg font-medium text-gray-800 mb-2">
              Estado del Sistema
            </h3>
            <div className="flex justify-center space-x-4 text-sm flex-wrap gap-2">
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full">
                ✅ Cámara Activa
              </span>
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                🤖 IA de Emociones
              </span>
              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
                🎵 Spotify Integrado
              </span>
              {currentEmotion && (
                <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full">
                  😊 Detectando: {currentEmotion}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}