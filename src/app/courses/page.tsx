import { Suspense } from "react";
import CoursesGrid from "@/components/CoursesGrid";
import { getCourses } from "@/lib/data";

export const metadata = {
  title: "Courses",
};

export default function CoursesPage() {
  return (
    <Suspense fallback={<div>Loading courses...</div>}>
      <CoursesPageContent />
    </Suspense>
  );
}

async function CoursesPageContent() {
  const courses = await getCourses();
  return <CoursesGrid courses={courses} />;
}
