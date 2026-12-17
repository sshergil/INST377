const express = require('express');
const bodyParser = require('body-parser');
const supabaseClient = require('@supabase/supabase-js');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(bodyParser.json());
app.use(express.static(__dirname + '/public'));

// Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// Default Route -> public/index.html
app.get('/', (req, res) => {
  res.sendFile('public/index.html', { root: __dirname });
});

// 1. GET from Supabase
app.get('/api/entries', async (req, res) => {
  const { data, error } = await supabase
    .from('api_entries') // <-- replace with your exact Supabase table name
    .select('*');

  if (error) {
    console.error('Supabase GET Error:', error);
    return res.status(500).json({ error: error.message });
  }

  res.status(200).json(data);
});

// 2. POST to Supabase
app.post('/api/entries', async (req, res) => {
  const { name, description, category, https, auth, cors, link } = req.body;

  const { data, error } = await supabase
    .from('api_entries') // <-- replace with your exact Supabase table name
    .insert([{ name, description, category, https, auth, cors, link }])
    .select();

  if (error) {
    console.error('Supabase POST Error:', error);
    return res.status(500).json({ error: error.message });
  }

  res.status(201).json(data);
});

// 3. GET from External API (Node.js fetch)
app.get('/api/external', async (req, res) => {
  try {
    // Replace with the exact external API URL from your API Testing Deliverable
    const externalUrl = process.env.EXTERNAL_API_URL || 'https://api.frankfurter.dev/v1/currencies';
    const response = await fetch(externalUrl);

    if (!response.ok) {
      throw new Error(`External API error: ${response.status}`);
    }

    const data = await response.json();
    res.status(200).json(data);
  } catch (err) {
    console.error('External API Fetch Error:', err);
    res.status(500).json({ error: err.message });
  }
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

module.exports = app;
