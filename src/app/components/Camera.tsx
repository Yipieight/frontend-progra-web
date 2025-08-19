'use client';

import { useRef, useEffect, useState } from 'react';
import * as faceapi from 'face-api.js';

interface EmotionScores {
  neutral: number;
  happy: number;
  sad: number;
  angry: number;
  fearful: number;
  disgusted: number;
  surprised: number;
}

interface Props {
  onEmotionChange?: (emotion: string) => void;
  onDetectionChange?: (isDetecting: boolean) => void;
}

export default function Camera({ onEmotionChange, onDetectionChange }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Estados
  const [cameraReady, setCameraReady] = useState(false);
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [faceDetected, setFaceDetected] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<string>('');
  const [emotionScores, setEmotionScores] = useState<EmotionScores | null>(null);
  const [status, setStatus] = useState('🔄 Iniciando...');

  // Cargar modelos de face-api.js
  useEffect(() => {
    const loadModels = async () => {
      try {
        setStatus('📦 Cargando modelos de IA...');
        
        // ✅ SOLO cargar los modelos que necesitamos y que tenemos descargados
        await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
        await faceapi.nets.faceExpressionNet.loadFromUri('/models');
        
        setModelsLoaded(true);
        setStatus('✅ Modelos de IA cargados');
        console.log('✅ Modelos face-api.js cargados exitosamente');
      } catch (error) {
        console.error('❌ Error cargando modelos:', error);
        setStatus('❌ Error cargando modelos de IA');
      }
    };

    loadModels();
  }, []);

  // Inicializar cámara (solo después de que los modelos estén listos)
  useEffect(() => {
    if (!modelsLoaded) return;

    const startCamera = async () => {
      try {
        setStatus('📱 Iniciando cámara...');
        
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 640 },
            height: { ideal: 480 },
            facingMode: 'user'
          }
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          
          videoRef.current.onloadedmetadata = () => {
            setCameraReady(true);
            setStatus('🎯 Detectando emociones...');
          };
        }
      } catch (error) {
        console.error('❌ Error con la cámara:', error);
        setStatus('❌ Error de cámara');
      }
    };

    startCamera();
  }, [modelsLoaded]);

  // Detectar emociones cada 500ms
  useEffect(() => {
    if (!cameraReady || !modelsLoaded) return;

    const detectEmotions = async () => {
      if (!videoRef.current || !canvasRef.current) return;

      try {
        const video = videoRef.current;
        const canvas = canvasRef.current;

        // Configurar canvas
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        faceapi.matchDimensions(canvas, displaySize);

        // ✅ SOLO usar los detectores que tenemos cargados
        const detections = await faceapi
          .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
          .withFaceExpressions();

        if (detections.length > 0) {
          setFaceDetected(true);
          onDetectionChange?.(true);
          
          // Obtener la expresión más probable
          const expressions = detections[0].expressions;
          setEmotionScores(expressions);
          
          // Encontrar la emoción con mayor puntuación
          const emotions = Object.keys(expressions) as (keyof EmotionScores)[];
          const dominantEmotion = emotions.reduce((prev, current) => 
            expressions[current] > expressions[prev] ? current : prev
          );
          
          setCurrentEmotion(dominantEmotion);
          onEmotionChange?.(dominantEmotion);

          // Limpiar y dibujar en canvas
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Dibujar detección de rostro
            const resizedDetections = faceapi.resizeResults(detections, displaySize);
            faceapi.draw.drawDetections(canvas, resizedDetections);
          }
        } else {
          setFaceDetected(false);
          setCurrentEmotion('');
          setEmotionScores(null);
          onDetectionChange?.(false);
          onEmotionChange?.('');
          
          // Limpiar canvas
          const ctx = canvasRef.current?.getContext('2d');
          if (ctx) {
            ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
          }
        }
      } catch (error) {
        console.error('Error detectando emociones:', error);
      }
    };

    // Ejecutar detección cada 500ms
    const interval = setInterval(detectEmotions, 500);
    
    return () => clearInterval(interval);
  }, [cameraReady, modelsLoaded, onDetectionChange, onEmotionChange]);

  // Mapeo de emociones a emojis y colores
  const getEmotionDisplay = (emotion: string) => {
    const emotionMap = {
      happy: { emoji: '😊', text: 'Feliz', color: 'bg-green-100 text-green-800' },
      sad: { emoji: '😢', text: 'Triste', color: 'bg-blue-100 text-blue-800' },
      angry: { emoji: '😠', text: 'Enojado', color: 'bg-red-100 text-red-800' },
      surprised: { emoji: '😲', text: 'Sorprendido', color: 'bg-yellow-100 text-yellow-800' },
      fearful: { emoji: '😨', text: 'Temeroso', color: 'bg-purple-100 text-purple-800' },
      disgusted: { emoji: '🤢', text: 'Disgustado', color: 'bg-orange-100 text-orange-800' },
      neutral: { emoji: '😐', text: 'Neutral', color: 'bg-gray-100 text-gray-800' }
    };
    
    return emotionMap[emotion as keyof typeof emotionMap] || emotionMap.neutral;
  };

  if (!modelsLoaded) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">{status}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Estado del sistema */}
      <div className="text-center">
        <div className="text-lg font-medium text-gray-700">{status}</div>
      </div>

      {/* Video con overlay de detección */}
      <div className="relative">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="rounded-lg shadow-lg"
          width="640"
          height="480"
        />
        <canvas
          ref={canvasRef}
          className="absolute top-0 left-0 rounded-lg"
          width="640"
          height="480"
        />
      </div>

      {/* Información de detección */}
      <div className="flex flex-col items-center space-y-4">
        {/* Estado de detección de rostro */}
        <div className={`px-4 py-2 rounded-full text-sm font-medium ${
          faceDetected 
            ? 'bg-green-100 text-green-800' 
            : 'bg-red-100 text-red-800'
        }`}>
          {faceDetected ? '✅ Rostro detectado' : '❌ No se detecta rostro'}
        </div>

        {/* Emoción actual */}
        {currentEmotion && faceDetected && (
          <div className="text-center">
            <div className={`inline-flex items-center px-6 py-3 rounded-lg text-lg font-semibold ${
              getEmotionDisplay(currentEmotion).color
            }`}>
              <span className="text-2xl mr-3">{getEmotionDisplay(currentEmotion).emoji}</span>
              <span>Emoción: {getEmotionDisplay(currentEmotion).text}</span>
            </div>
          </div>
        )}

        {/* Puntuaciones detalladas */}
        {emotionScores && faceDetected && (
          <div className="bg-white p-4 rounded-lg shadow-md max-w-md w-full">
            <h3 className="text-sm font-semibold text-gray-700 mb-3 text-center">
              Puntuaciones de Emociones
            </h3>
            <div className="space-y-2">
              {Object.entries(emotionScores).map(([emotion, score]) => {
                const display = getEmotionDisplay(emotion);
                const percentage = Math.round(score * 100);
                
                return (
                  <div key={emotion} className="flex items-center justify-between text-sm">
                    <div className="flex items-center">
                      <span className="mr-2">{display.emoji}</span>
                      <span className="capitalize">{display.text}</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                      <span className="text-xs text-gray-600 w-8">{percentage}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}