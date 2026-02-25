const supabaseUrl = 'https://lhumwffskmjkgngmrovn.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxodW13ZmZza21qa2duZ21yb3ZuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0NzUzOTMsImV4cCI6MjA4NzA1MTM5M30.OAs1H6VjYIWBbUwMdZhO59raKe0LzyUWYCcBkeGzbbE';

async function check() {
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/?apikey=${supabaseKey}`);
    const data = await res.json();
    console.log("definitions:", Object.keys(data.definitions));
    if (data.definitions.agents) {
      console.log("agents info:", JSON.stringify(data.definitions.agents, null, 2));
    } else {
      console.log("users info:", JSON.stringify(data.definitions.users, null, 2));
    }
  } catch (err) {
    console.error(err);
  }
}
check();
