
import { apiRequest } from "./client";

export async function fetchAdminReviews(token) {
  const { reviews } = await apiRequest("/admin/summary", { token });

  if (!Array.isArray(reviews)) {
    throw new Error("Invalid admin review list");
  }

  return reviews.map(review => ({ ...review, movie: `TMDB #${review.movie_id}` }));
}

export function deleteAdminReview({ id, source }, token) {
  return apiRequest(`/admin/reviews/${encodeURIComponent(source)}/${encodeURIComponent(id)}`, {
    method: "DELETE",
    token,
  });
}
