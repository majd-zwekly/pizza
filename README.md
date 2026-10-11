# Pizza Delight

Pizza Delight is a React e-commerce training project for ordering pizzas online. It includes a public menu, shopping cart, authentication, checkout, Supabase integration, and a protected admin dashboard.

## Features

- Responsive home, about, menu, contact, login, signup, profile, cart, and checkout pages.
- Pizza size and quantity selection.
- Add, edit, and remove cart items.
- Local cart persistence with `localStorage`.
- Supabase authentication.
- Order creation with customer delivery details.
- Admin-only route protection using the `profiles.is_admin` field.
- Admin dashboard with recent orders, order status updates, revenue summary, and menu items.

## Tech Stack

- React
- React Router
- Vite
- Tailwind CSS
- Supabase
- Axios
- React Icons
- Oxlint

## Requirements

- Node.js 18 or newer
- A Supabase project

## Local Setup

From the project directory:

```bash
npm install
```

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_publishable_or_anon_key
```

Start the development server:

```bash
npm run dev
```

The application is available at `http://localhost:5173`.

## Supabase Requirements

The application expects these tables and fields:

- `meals`: `id`, `title`, `description`, `image-url`, `price`
- `profiles`: `id`, `full_name`, `phone`, `adress`, `is_admin`
- `orders`: `id`, `user_id`, `total_price`, `status`, `created_at`
- `order_item`: `order_id`, `meal_id`, `size`, `quantity`, `price_at_purchase`

The `profiles.id` value should reference `auth.users.id`. Add the admin flag with:

```sql
alter table profiles
add column if not exists is_admin boolean default false;
```

To grant admin access to a user, update the row using that user's Auth ID:

```sql
update profiles
set is_admin = true
where id = 'USER_UUID_HERE';
```

For production, enable Row Level Security and create policies that allow customers to access only their own profiles and orders. Admin reads and updates should be controlled by a secure database policy, not only by the frontend route guard.

## Admin Dashboard

After signing in with an account whose profile has `is_admin = true`, open:

```text
http://localhost:5173/admin
```

The admin dashboard is protected by `AdminRoute` and does not display the public header or footer.

## Available Scripts

```bash
npm run dev      # Start the development server
npm run build    # Create a production build
npm run preview  # Preview the production build locally
npm run lint     # Run Oxlint
```

Before submitting or deploying, run:

```bash
npm run build
npm run lint
```

## Deployment

The project can be deployed to Vercel, Netlify, or another static hosting provider that supports Vite.

1. Push the project to a Git repository.
2. Import the repository into the hosting provider.
3. Set the build command to `npm run build`.
4. Set the output directory to `dist`.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as production environment variables.
6. Configure SPA fallback rewrites so routes such as `/menu`, `/checkout`, and `/admin` load `index.html`.
7. Add the deployed URL to Supabase Auth URL configuration and allowed redirect URLs.
8. Test login, signup, cart, checkout, admin access, and refreshes on nested routes.

### Vercel SPA Rewrite

If direct navigation to nested routes returns a 404, add a `vercel.json` file:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## Production Checklist

- Never commit `.env.local` or secret keys.
- Use Supabase RLS policies for profiles, orders, and order items.
- Verify that ordinary users cannot read or update other users' orders.
- Verify that only admins can update order statuses.
- Test the deployed site on mobile and desktop.
- Test loading, empty, error, and success states.
- Confirm that images and Supabase data load in the production build.
- Add a real payment provider before accepting online payments.
- Add database migrations and seed data before handing the project to another developer.

## Project Structure

```text
src/
  components/   Reusable UI and route guards
  hooks/        React hooks such as authentication state
  layout/       Public header and footer
  pages/        Application pages and admin dashboard
  server/       Supabase client and data services
```
