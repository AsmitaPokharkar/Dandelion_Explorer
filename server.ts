import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from './src/server/db.ts';
import { natureRecognitionRouter } from './src/server/providers/router.ts';
import { aiChatService } from './src/server/providers/chat.ts';
import { tensorFlowLiteClassifier } from './src/server/providers/tflite.ts';
import { getFullEnvironmentalContext } from './src/server/services/environment.ts';
import { evaluateGeofence } from './src/server/services/greenzones.ts';

// Sanitize any stale or internal session tokens
if (process.env.GEMINI_API_KEY?.startsWith('AQ.')) {
  delete process.env.GEMINI_API_KEY;
}

dotenv.config({ override: true });

if (process.env.GEMINI_API_KEY?.startsWith('AQ.')) {
  delete process.env.GEMINI_API_KEY;
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

// High limit for base64 camera image uploads
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));

// Helper to extract session token from Authorization header or custom header/query
function extractToken(req: express.Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.substring(7).trim();
  }
  if (req.headers['x-session-token']) {
    return String(req.headers['x-session-token']).trim();
  }
  if (typeof req.query.token === 'string') {
    return req.query.token.trim();
  }
  return null;
}

// ============================================================================
// AUTHENTICATION ROUTES
// ============================================================================

// 1. Register new account
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, avatar, age } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length < 2) {
      return res.status(400).json({ error: 'Please provide a valid display name (at least 2 characters).' });
    }

    if (!email || typeof email !== 'string' || !email.includes('@') || !email.includes('.')) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const result = db.createAccount({
      name: name.trim(),
      email: email.trim(),
      password,
      avatar,
      age: typeof age === 'number' ? age : 9,
    });

    res.status(201).json({
      user: result.user,
      sessionToken: result.session.token,
      expiresAt: result.session.expiresAt,
      progress: result.progress,
      message: 'Account created successfully! Welcome to Dandelion.',
    });
  } catch (err: any) {
    console.error('Registration error:', err);
    if (err.message && err.message.includes('already exists')) {
      return res.status(409).json({ error: err.message });
    }
    res.status(400).json({ error: err.message || 'Failed to create account.' });
  }
});

// 2. Log in with credentials
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const result = db.login(email.trim(), password);
    if (!result) {
      return res.status(401).json({ error: 'Incorrect email or password. Please verify your credentials and try again.' });
    }

    res.json({
      user: result.user,
      sessionToken: result.session.token,
      expiresAt: result.session.expiresAt,
      progress: result.progress,
      message: 'Signed in successfully!',
    });
  } catch (err: any) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'An unexpected error occurred during sign in.' });
  }
});

// 3. Validate current session / Get profile
app.get('/api/auth/me', (req, res) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'No active session token provided.' });
  }

  const sessionData = db.getUserByToken(token);
  if (!sessionData) {
    return res.status(401).json({ error: 'Session has expired or is invalid. Please sign in again.' });
  }

  res.json({
    user: sessionData.user,
    progress: sessionData.progress,
    isGuest: !!sessionData.isGuest,
  });
});

// 4. Log out session
app.post('/api/auth/logout', (req, res) => {
  const token = extractToken(req) || req.body?.token;
  if (token) {
    db.logout(token);
  }
  res.json({ success: true, message: 'Logged out successfully.' });
});

// 5. Guest exploration session
app.post('/api/auth/guest', (_req, res) => {
  try {
    const result = db.createGuestSession();
    res.json({
      user: result.user,
      sessionToken: result.session.token,
      expiresAt: result.session.expiresAt,
      progress: result.progress,
      isGuest: true,
      message: 'Guest session created. Explore nature freely!',
    });
  } catch (err: any) {
    console.error('Guest session error:', err);
    res.status(500).json({ error: 'Failed to initialize guest exploration session.' });
  }
});

// 6. Request password reset
app.post('/api/auth/forgot-password', (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email address is required.' });
    }

    const outcome = db.requestPasswordReset(email.trim());
    if (!outcome.success) {
      return res.status(404).json({ error: outcome.message });
    }

    res.json({
      success: true,
      resetCode: outcome.resetCode,
      message: outcome.message,
    });
  } catch (err: any) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Failed to process password reset request.' });
  }
});

// 7. Complete password reset
app.post('/api/auth/reset-password', (req, res) => {
  try {
    const { email, code, newPassword } = req.body;
    if (!email || !code || !newPassword) {
      return res.status(400).json({ error: 'Email, verification code, and new password are required.' });
    }

    const outcome = db.resetPassword(email.trim(), code.trim(), newPassword);
    if (!outcome.success) {
      return res.status(400).json({ error: outcome.message });
    }

    res.json({ success: true, message: outcome.message });
  } catch (err: any) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Failed to reset password.' });
  }
});

// ============================================================================
// CORE APPLICATION ROUTES
// ============================================================================

// 1. User & Progress
app.get('/api/user', (req, res) => {
  const token = extractToken(req);
  if (token) {
    const sessionData = db.getUserByToken(token);
    if (sessionData) {
      return res.json(sessionData.user);
    }
  }
  res.json(db.getUser());
});

app.put('/api/user', (req, res) => {
  const token = extractToken(req);
  let userId: string | undefined;
  if (token) {
    const sessionData = db.getUserByToken(token);
    if (sessionData) {
      userId = sessionData.user.id;
    }
  }
  const updated = db.updateUser(req.body, userId);
  res.json(updated);
});

app.get('/api/progress', (req, res) => {
  const token = extractToken(req);
  if (token) {
    const sessionData = db.getUserByToken(token);
    if (sessionData) {
      return res.json(sessionData.progress);
    }
  }
  res.json(db.getUserProgress());
});

app.post('/api/progress/streak', (_req, res) => {
  res.json(db.updateStreak());
});


// 2. Discoveries
app.get('/api/discoveries', (_req, res) => {
  res.json(db.getDiscoveries());
});

app.get('/api/discoveries/:id', (req, res) => {
  const discovery = db.getDiscoveryById(req.params.id);
  if (!discovery) {
    return res.status(404).json({ error: 'Discovery not found' });
  }
  res.json(discovery);
});

app.post('/api/discoveries', (req, res) => {
  try {
    const {
      userId,
      category,
      commonName,
      scientificName,
      confidence,
      imageUrl,
      capturedImage,
      timestamp,
      location,
      latitude,
      longitude,
      locationArea,
      source,
      description,
      funFact,
      habitatInfo,
      careOrSafetyTip,
    } = req.body;

    const finalImage = capturedImage || imageUrl;
    const finalLocation = location || locationArea || 'Sunny Green Sanctuary';

    if (!category || !commonName || !finalImage) {
      return res.status(400).json({ error: 'Missing required discovery fields' });
    }

    const result = db.addDiscovery({
      userId: userId || db.getUser().id,
      category,
      commonName,
      scientificName,
      confidence: confidence ?? 0.85,
      imageUrl: finalImage,
      capturedImage: finalImage,
      latitude,
      longitude,
      locationArea: finalLocation,
      location: finalLocation,
      timestamp: timestamp || new Date().toISOString(),
      source: source || 'Dandelion Recognition',
      description,
      funFact,
      habitatInfo,
      careOrSafetyTip,
    });

    res.json(result);
  } catch (err: any) {
    console.error('Error adding discovery:', err);
    res.status(500).json({ error: err.message || 'Failed to save discovery' });
  }
});

// 3. Missions
app.get('/api/missions', (_req, res) => {
  res.json(db.getMissions());
});

app.post('/api/missions/:id/complete', (req, res) => {
  const outcome = db.completeMission(req.params.id);
  if (!outcome.success) {
    return res.status(404).json({ error: 'Mission not found' });
  }
  res.json(outcome);
});

// 4. Badges
app.get('/api/badges', (_req, res) => {
  res.json(db.getBadges());
});

// 5. Green Zones & Geofencing
app.get('/api/greenzones', (_req, res) => {
  res.json(db.getGreenZones());
});

app.get('/api/geofence', (req, res) => {
  const lat = parseFloat(req.query.lat as string) || 37.7749;
  const lon = parseFloat(req.query.lon as string) || -122.4194;
  const status = evaluateGeofence(lat, lon);
  res.json(status);
});

// 6. Environmental Context
app.get('/api/environment', async (req, res) => {
  try {
    const lat = req.query.lat ? parseFloat(req.query.lat as string) : undefined;
    const lon = req.query.lon ? parseFloat(req.query.lon as string) : undefined;
    const category = req.query.category as string | undefined;

    const env = await getFullEnvironmentalContext(lat, lon, category);
    if (lat && lon) {
      const geo = evaluateGeofence(lat, lon);
      env.location.isGreenZone = geo.isInside;
      env.location.greenZoneName = geo.activeZone?.name;
      env.location.distanceToNearestGreenZoneMeters = geo.distanceToNearestMeters;
    }
    res.json(env);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Nature Journal
app.get('/api/journal', (_req, res) => {
  res.json(db.getJournalEntries());
});

app.post('/api/journal', (req, res) => {
  try {
    const { title, note, imageUrl, category, locationArea, discoveryId } = req.body;
    if (!title || !note) {
      return res.status(400).json({ error: 'Title and note are required' });
    }
    const entry = db.addJournalEntry({
      userId: db.getUser().id,
      discoveryId,
      title,
      note,
      imageUrl,
      category,
      locationArea: locationArea || 'Local Trail',
    });
    res.json(entry);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/journal/:id', (req, res) => {
  const success = db.deleteJournalEntry(req.params.id);
  res.json({ success });
});

// 8. Recognition Providers Status & TFLite Model Metadata
app.get('/api/providers', (_req, res) => {
  res.json({
    providers: natureRecognitionRouter.getAvailableProviders(),
    isDemoMode: process.env.DEMO_MODE === 'true',
  });
});

app.get('/api/tflite/classes', (_req, res) => {
  res.json({
    modelName: 'MobileNet-v2 Public Dataset Nature Prototype',
    supportedClasses: tensorFlowLiteClassifier.getSupportedClasses(),
    totalClasses: tensorFlowLiteClassifier.getSupportedClasses().length,
  });
});

// 9. Central Recognition Pipeline
app.post('/api/recognize', async (req, res) => {
  try {
    const {
      image, // base64 string or dataURL
      providerId,
      categoryHint,
      organ,
      confidenceThreshold,
      userLat,
      userLon,
    } = req.body;

    if (!image || typeof image !== 'string') {
      return res.status(400).json({ error: 'Image data is required.' });
    }

    // Parse base64
    let mimeType = 'image/jpeg';
    let base64Content = image;

    if (image.startsWith('data:')) {
      const match = image.match(/^data:([^;]+);base64,(.+)$/);
      if (match) {
        mimeType = match[1];
        base64Content = match[2];
      }
    }

    const imageBuffer = Buffer.from(base64Content, 'base64');
    if (imageBuffer.length === 0) {
      return res.status(400).json({ error: 'Invalid or corrupt image buffer.' });
    }

    if (imageBuffer.length > 15 * 1024 * 1024) {
      return res.status(400).json({ error: 'Image too large. Please select a photo under 15MB.' });
    }

    // Run recognition (defaults to Pl@ntNet API)
    const recognition = await natureRecognitionRouter.routeRecognition(imageBuffer, mimeType, {
      providerId: providerId || 'plantnet',
      categoryHint,
      organ,
      confidenceThreshold: confidenceThreshold ? parseFloat(confidenceThreshold) : 0.45,
    });

    // Concurrently fetch environmental context
    const lat = userLat ? parseFloat(userLat) : undefined;
    const lon = userLon ? parseFloat(userLon) : undefined;

    const [environmentalContext, geofenceStatus] = await Promise.all([
      getFullEnvironmentalContext(lat, lon, recognition.category),
      lat && lon ? evaluateGeofence(lat, lon) : null,
    ]);

    if (geofenceStatus) {
      environmentalContext.location.isGreenZone = geofenceStatus.isInside;
      environmentalContext.location.greenZoneName = geofenceStatus.activeZone?.name;
      environmentalContext.location.distanceToNearestGreenZoneMeters = geofenceStatus.distanceToNearestMeters;
    }

    res.json({
      recognition,
      environmentalContext,
      geofenceStatus,
    });
  } catch (err: any) {
    console.error('[API /api/recognize] Error:', err);
    res.status(500).json({
      error: err.message || 'Nature recognition failed. Please try taking another photo.',
    });
  }
});

// Update PlantNet API key dynamically on backend
app.post('/api/config/plantnet-key', (req, res) => {
  const { apiKey } = req.body;
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length < 5) {
    return res.status(400).json({ error: 'Valid PlantNet API key is required.' });
  }
  process.env.PLANTNET_API_KEY = apiKey.trim();
  res.json({ success: true, message: 'PlantNet API key updated successfully.' });
});

// 10. Ask Dandy Conversational Nature AI & Species Explanations
app.post('/api/ask-dandy', async (req, res) => {
  try {
    const { question, speciesContext } = req.body;
    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Question is required' });
    }

    const outcome = await aiChatService.askDandy({ question, speciesContext });
    res.json(outcome);
  } catch (err: any) {
    console.error('[API /api/ask-dandy] Error:', err);
    res.status(500).json({
      error: err.message || 'Dandy could not answer right now',
      reply: 'Whoa, nature has so many wonders! Ask a parent or teacher to explore this with you! 🌱',
      dandyMood: 'happy',
    });
  }
});

app.post('/api/explain-species', async (req, res) => {
  try {
    const { speciesName, category, context } = req.body;
    if (!speciesName || typeof speciesName !== 'string') {
      return res.status(400).json({ error: 'Species name is required' });
    }

    const safeCategory = category === 'flower' ? 'flower' : category === 'animal' ? 'animal' : 'plant';
    const explanation = await aiChatService.explainSpecies(speciesName, safeCategory, context);
    res.json({ explanation });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Failed to generate species explanation' });
  }
});

// Mount Vite or serve static dist in production
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌿 Dandelion server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
