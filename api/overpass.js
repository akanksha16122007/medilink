
export default async function handler(req, res) {
  // Allow only POST requests
  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed"
    });
  }

  try {
    // Get the Overpass query sent by React
    const { query } = req.body;

    if (!query) {
      return res.status(400).json({
        error: "Query is required"
      });
    }

    // Send the query to OpenStreetMap Overpass API
    const response = await fetch(
      "https://overpass-api.de/api/interpreter",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "Accept": "application/json"
        },
        body: new URLSearchParams({
          data: query
        })
      }
    );

    // Check whether the API request succeeded
    if (!response.ok) {
      return res.status(response.status).json({
        error: "Overpass API request failed"
      });
    }

    // Convert the response into JSON
    const data = await response.json();

    return res.status(200).json(data);

  } catch (error) {
    console.error("Overpass API error:", error);

    return res.status(500).json({
      error: "Nearby healthcare search failed"
    });
  }
}
