import { Suspense } from "react";
import HomeCourseGrid from "@/components/HomeCourseGrid";
import { getCourseSummaries } from "@/lib/data";

export default function HomePage() {
  return (
    <Suspense fallback={<div>Loading courses...</div>}>
      <HomePageContent />
    </Suspense>
  );
}

async function HomePageContent() {
  const courseSummaries = await getCourseSummaries();
  return <HomeCourseGrid courseSummaries={courseSummaries} />;
}
