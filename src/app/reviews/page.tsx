import { Suspense } from "react";
import ReviewsList from "@/components/ReviewsList";
import { getReviewsWithCourses } from "@/lib/data";

export const metadata = {
  title: "Reviews",
};

export default function ReviewsPage() {
  return (
    <Suspense fallback={<div>Loading reviews...</div>}>
      <ReviewsPageContent />
    </Suspense>
  );
}

async function ReviewsPageContent() {
  const reviews = await getReviewsWithCourses();
  return <ReviewsList reviews={reviews} />;
}
