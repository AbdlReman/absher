import { redirect } from "next/navigation";

/** Root redirects to login; client auth guard handles session */
export default function Home() {
  redirect("/login");
}
