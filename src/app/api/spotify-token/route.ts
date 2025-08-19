// app/api/spotify-token/route.ts
export async function GET() {
    const clientId = process.env.NEXT_PUBLIC_SPOTIFY_CLIENT_ID;
    const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  
    if (!clientId || !clientSecret) {
      return new Response('Faltan credenciales de Spotify', { status: 500 });
    }
  
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  
    const response = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: 'grant_type=client_credentials',
    });
  
    if (!response.ok) {
      return new Response('Error al obtener token', { status: response.status });
    }
  
    const data = await response.json();
    return Response.json({ access_token: data.access_token });
  }