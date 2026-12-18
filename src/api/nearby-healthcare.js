module.exports = async (req, res) => {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const latitude = Number(req.query.lat);
  const longitude = Number(req.query.lon);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return res.status(400).json({ error: "Invalid location coordinates." });
  }

  const query = `
    [out:json][timeout:20];
    (
      nwr["amenity"~"hospital|clinic|doctors|pharmacy"]
        (around:10000,${latitude},${longitude});
      nwr["healthcare"~"hospital|clinic|doctor|pharmacy|hospital_centre|centre"]
        (around:10000,${latitude},${longitude});
    );
    out center tags;
  `;

  const servers = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.private.coffee/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
  ];

  try {
    const results = await Promise.any(
      servers.map(async (url) => {
        const response = await fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
          },
          body: new URLSearchParams({ data: query }),
          signal: AbortSignal.timeout(12000),
        });

        if (!response.ok) {
          throw new Error(`Server returned ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data.elements)) {
          throw new Error("Invalid Overpass response");
        }

        return data;
      }),
    );

    return res.status(200).json(results);
  } catch (error) {
    console.error("All Overpass servers failed:", error);

    return res.status(502).json({
      error: "Nearby healthcare servers are currently unavailable.",
    });
  }
};
