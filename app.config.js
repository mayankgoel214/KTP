// Injects the Google Maps key into the native Android manifest at build time.
//
// This exists so the key never lives in a committed file. app.json holds
// everything static; this reads GOOGLE_MAPS_API_KEY out of .env (gitignored)
// and hands it to Expo, which writes the com.google.android.geo.API_KEY
// meta-data that the Maps SDK reads. Setting the key in .env alone is NOT
// enough — that only reaches JavaScript through @env, while the native
// MapView reads the manifest, and with no entry there it throws
// "API key not found" and takes the whole process down.

module.exports = ({ config }) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY || '';

  return {
    ...config,
    android: {
      ...config.android,
      // Omit the block entirely when unset, so a keyless build still gets a
      // clean manifest and the app falls back to MapPlaceholder.
      ...(apiKey ? { config: { googleMaps: { apiKey } } } : {}),
    },
  };
};
