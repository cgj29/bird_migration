
export const getRecentSightings = async (lat: number, lng: number) => {
  const response = await fetch(
    `https://api.ebird.org/v2/data/obs/geo/recent?lat=${lat}&lng=${lng}`,
    { headers: { "X-eBirdApiToken": process.env.EBIRD_API_KEY! } }
  );

  return response.json()
};

export const getRecentSightingsByRegion = async (regionCode: string, speciesCode: string, back: number = 30) => {
  const response = await fetch(
    `https://api.ebird.org/v2/data/obs/${regionCode}/recent/${speciesCode}?back=${back}`,
    { headers: {"X-eBirdApiToken": process.env.EBIRD_API_KEY! } }
  )
  return response.json()
}

export const getRegions = async (regionType: string, parentRegion: string): Promise<{ code: string }[]> => {
  const response = await fetch(
    `https://api.ebird.org/v2/ref/region/list/${regionType}/${parentRegion}`,
    { headers: { "X-eBirdApiToken": process.env.EBIRD_API_KEY! } }
  );
  return response.json();
};
