const supabaseUrl = 'https://lhumwffskmjkgngmrovn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxodW13ZmZza21qa2duZ21yb3ZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0NzUzOTMsImV4cCI6MjA4NzA1MTM5M30.OAs1H6VjYIWBbUwMdZhO59raKe0LzyUWYCcBkeGzbbE';

async function check() {
    const res = await fetch(`${supabaseUrl}/rest/v1/?apikey=${supabaseKey}`);
    const data = await res.json();
    console.log("properties schema: ", JSON.stringify(data.definitions.properties, null, 2));
}
check();
