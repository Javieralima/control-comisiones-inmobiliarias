const { createClient } = require('@supabase/supabase-js');
const supabaseUrl = 'https://lhumwffskmjkgngmrovn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxodW13ZmZza21qa2duZ21yb3ZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0NzUzOTMsImV4cCI6MjA4NzA1MTM5M30.OAs1H6VjYIWBbUwMdZhO59raKe0LzyUWYCcBkeGzbbE';
const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const newItem = {
    type: "Test Without Status",
    zone: "Test",
    price: 100000,
    photo_url: ""
  };
  const { data, error } = await supabase.from('properties').insert(newItem).select();
  console.log("Data:", data);
  console.log("Error:", JSON.stringify(error, null, 2));
}
check();
