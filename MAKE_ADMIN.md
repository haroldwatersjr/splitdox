# How to Make Yourself an Admin

## Step 1: Sign In
First, sign into your SplitDox account on the website.

## Step 2: Get Your User ID
Run this SQL query in Supabase SQL Editor to see all users and their IDs:

```sql
SELECT id, email, created_at
FROM auth.users
ORDER BY created_at DESC;
```

Find your email and copy the corresponding `id` value.

## Step 3: Add Yourself as Admin
Run this SQL query, replacing `YOUR_USER_ID_HERE` with your actual user ID:

```sql
INSERT INTO admin_users (user_id)
VALUES ('YOUR_USER_ID_HERE')
ON CONFLICT (user_id) DO NOTHING;
```

## Step 4: Refresh the Page
After running the query, refresh your browser. You should now see delete and hide/approve buttons on all comments in the feedback section.

## Quick One-Step Method
Alternatively, run this single query to make the most recent user an admin:

```sql
INSERT INTO admin_users (user_id)
SELECT id FROM auth.users
ORDER BY created_at DESC
LIMIT 1
ON CONFLICT (user_id) DO NOTHING;
```

This will make the most recently registered user (likely you) an admin.

## Verifying Admin Status
After becoming an admin, you'll see:
- Delete buttons (trash icons) on all comments
- Hide/Approve toggle buttons on all comments
- A warning badge on hidden comments

Note: Only admins can see unapproved/hidden comments. Regular users only see approved comments.
