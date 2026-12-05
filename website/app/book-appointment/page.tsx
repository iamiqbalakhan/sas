import { buildMetadata } from "@/lib/seo";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import BookAppointment from "@/components/BookAppointment";
import { getSite } from "@/lib/cms";
import { ratingFromSite } from "@/components/leads/GoogleRating";

export function generateMetadata() {
  return buildMetadata({
    path: "/book-appointment",
    title: "Book an Appointment",
    description: "Book a DHA-licensed doctor, nurse, IV therapy, physiotherapy or lab test at your home, hotel or office in Dubai. Available 24/7.",
  });
}

export default async function BookAppointmentPage() {
  const rating = ratingFromSite(await getSite());
  return (
    <>
      <BookAppointment rating={rating} />
    </>
  );
}
