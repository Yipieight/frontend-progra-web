const https = require('https');
const fs = require('fs');
const path = require('path');

console.log('🚀 Iniciando descarga de modelos...\n');

// URLs de los modelos
const models = [
  'tiny_face_detector_model-weights_manifest.json',
  'tiny_face_detector_model-shard1',
  'face_expression_model-weights_manifest.json',
  'face_expression_model-shard1'
];

const baseUrl = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/';
const modelsDir = path.join(__dirname, '..', 'public', 'models');

// Función para descargar un archivo
function downloadFile(filename) {
  return new Promise((resolve, reject) => {
    const url = baseUrl + filename;
    const filePath = path.join(modelsDir, filename);
    
    console.log(`📥 Descargando ${filename}...`);
    
    const file = fs.createWriteStream(filePath);
    
    https.get(url, (response) => {
      if (response.statusCode === 200) {
        response.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log(`✅ ${filename} - OK`);
          resolve();
        });
      } else {
        reject(new Error(`Error ${response.statusCode}: ${response.statusMessage}`));
      }
    }).on('error', (err) => {
      reject(err);
    });
  });
}

// Descargar todos los modelos
async function downloadAll() {
  try {
    for (const model of models) {
      await downloadFile(model);
    }
    
    console.log('\n🎉 ¡Todos los modelos descargados!');
    console.log('📁 Ubicación: public/models/');
    
    // Verificar archivos
    console.log('\n📋 Archivos descargados:');
    const files = fs.readdirSync(modelsDir);
    files.forEach(file => {
      const stats = fs.statSync(path.join(modelsDir, file));
      console.log(`   ${file} (${stats.size} bytes)`);
    });
    
    console.log('\n🚀 ¡Listo! Ahora ejecuta: pnpm dev');
    
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    console.log('\n🔧 Intenta ejecutar el script nuevamente o descarga manualmente.');
  }
}

downloadAll();