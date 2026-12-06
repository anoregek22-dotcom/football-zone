
exports.handler = async (event) => {
  const name = event.queryStringParameters?.name?.trim();

  const headers = {
    "Content-Type": "application/json"
  };

  if (!name) {
    return {
      statusCode: 400,
      headers,
      body: JSON.stringify({
        error: "Nama klub belum diisi"
      })
    };
  }

  const apiKey = process.env.API_FOOTBALL_KEY;

  if (!apiKey) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "API Key belum dipasang di Netlify"
      })
    };
  }

  try {
    const url =
      "https://v3.football.api-sports.io/teams?search=" +
      encodeURIComponent(name);

    const response = await fetch(url, {
      headers: {
        "x-apisports-key": apiKey
      }
    });

    const data = await response.json();
    const teams = data.response || [];

    const normalize = (value) =>
      value.toLowerCase().trim();

    const exact = teams.find(item =>
      normalize(item.team.name) === normalize(name)
    );

    const selected = exact || teams[0];

    return {
      statusCode: 200,
      headers: {
        ...headers,
        "Cache-Control": "public, max-age=86400"
      },
      body: JSON.stringify({
        found: !!selected,
        name: selected?.team?.name || null,
        id: selected?.team?.id || null,
        logo: selected?.team?.logo || null
      })
    };

  } catch (error) {
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({
        error: "Gagal mengambil data klub"
      })
    };
  }
};
