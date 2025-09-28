import { redirect } from "next/navigation";

export default function NotFoundRedirect() {
  redirect("/home"); // sends user to home page
  return null; // this will never render
}
