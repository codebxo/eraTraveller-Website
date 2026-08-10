# Review Profile Photo Setup

The review form accepts **one photo only**, and that photo is the traveller profile photo. No travel/review/gallery photo is uploaded from the review form.

## Supabase
1. Open Supabase SQL Editor.
2. Run `supabase/schema.sql` in full.
3. If your project already has the `reviews` table, the ALTER statements in the same file add `profile_photo_url` and remove the old `photo` / `travel_photo` columns.
4. The `review-photos` bucket is public so approved review avatars can be displayed.

## Review record
The website stores:
- name
- email
- phone
- package_name
- destination
- travel_date
- rating
- text
- profile_photo_url
- status
- featured
- created_at

The review card displays `profile_photo_url` as the avatar. If no profile photo is uploaded, the first letter of the traveller's name is displayed instead.
