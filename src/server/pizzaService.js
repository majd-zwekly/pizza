import axios from 'axios'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export async function getPizzas() {
  const response = await axios.get(`${supabaseUrl}/rest/v1/meals`, {
    params: {
      select: '*',
      order: 'id.asc',
    },
    headers: {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
    },
  })

  return (response.data ?? []).map((pizza) => ({
    ...pizza,
    imageUrl: pizza['image-url'],
    prices: pizza.price ?? [],
  }))
}
