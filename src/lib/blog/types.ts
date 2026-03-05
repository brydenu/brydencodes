export interface Post {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  body: string;
  published_at: string | null;
  scheduled_for: string | null;
  cover_image_url: string | null;
  tags: string[];
  author_id: string;
  created_at: string;
  updated_at: string;
}

export interface PostInsert {
  slug: string;
  title: string;
  description: string | null;
  body: string;
  published_at: string | null;
  scheduled_for: string | null;
  cover_image_url: string | null;
  tags: string[];
  author_id: string;
}

export interface PostUpdate {
  slug?: string;
  title?: string;
  description?: string | null;
  body?: string;
  published_at?: string | null;
  scheduled_for?: string | null;
  cover_image_url?: string | null;
  tags?: string[];
}
