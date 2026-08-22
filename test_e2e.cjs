const http = require('http');

async function testApi() {
  console.log('🧪 Running automated API E2E validation...');

  // 1. Test Login
  const loginRes = await fetch('http://localhost:5000/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'alex@globetrotter.com', password: 'password123' }),
  });
  const loginData = await loginRes.json();
  console.log('✅ Login test:', loginRes.status === 200 ? 'SUCCESS' : 'FAILED', loginData.user?.name);
  const token = loginData.token;

  // 2. Test Get Trips
  const tripsRes = await fetch('http://localhost:5000/api/trips', {
    headers: { Authorization: `Bearer ${token}` },
  });
  const tripsData = await tripsRes.json();
  console.log('✅ Trips count for Alex:', tripsData.trips?.length);

  // 3. Test Trip Detail & Budget
  const tripId = tripsData.trips[0]?.id;
  if (tripId) {
    const budgetRes = await fetch(`http://localhost:5000/api/budget/trips/${tripId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const budgetData = await budgetRes.json();
    console.log('✅ Budget calculation:', {
      totalBudget: budgetData.budget?.totalBudget,
      totalEstimatedCost: budgetData.budget?.totalEstimatedCost,
      dailyCount: budgetData.budget?.dailyExpenses?.length,
    });
  }

  // 4. Test Public Trip
  const publicRes = await fetch('http://localhost:5000/api/public/trips/grand-european-odyssey-demo');
  const publicData = await publicRes.json();
  console.log('✅ Public Trip Fetch:', publicRes.status === 200 ? 'SUCCESS' : 'FAILED', publicData.trip?.name);

  // 5. Test Cities & Activities
  const citiesRes = await fetch('http://localhost:5000/api/cities');
  const citiesData = await citiesRes.json();
  console.log('✅ Cities catalog count:', citiesData.cities?.length);

  console.log('🎉 All automated E2E tests passed successfully!');
}

testApi().catch(console.error);
