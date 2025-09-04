"use client";

export default function ForgotPassword() {
  const colors = {
    dark: "#333030",
    deepPurple: "#423d4d",
    blueGray: "#4d5966",
    oliveDark: "#667f59",
    oliveLight: "#88985b",
    tanDark: "#b3b37e",
    tanLight: "#d8ceae",
    offWhite: "#f0f0e4",
  };

  return (
    <div
      className="flex items-center justify-center h-screen w-screen"
      style={{ backgroundColor: colors.offWhite }}
    >
      <div
        className="flex flex-col items-center justify-center p-10 rounded-2xl shadow-xl w-full max-w-md"
        style={{ backgroundColor: colors.tanLight }}
      >
        <h1
          className="text-3xl font-bold mb-6"
          style={{ color: colors.dark }}
        >
          Reset Your Password
        </h1>

        <p
          className="mb-6 text-center text-lg"
          style={{ color: colors.oliveDark }}
        >
          Please enter your new password. Your change must be approved by an admin before you can sign in again.
        </p>

        <form className="flex flex-col gap-4 w-full">
          <input
            type="password"
            placeholder="New Password"
            className="border border-[#333030] p-3 rounded-lg focus:outline-none focus:ring-0 focus:border-[#667f59]  text-[#4d5966]"
          />
          <input
            type="password"
            placeholder="Confirm New Password"
            className="border border-[#333030] p-3 rounded-lg focus:outline-none focus:ring-0 focus:border-[#667f59] text-[#4d5966]"
          />

          <button
            type="submit"
            className="bg-[#4d5966] text-white py-3 rounded-lg font-semibold transition-colors cursor-pointer hover:bg-[#423d4d]"
            onClick={(e) => {
              e.preventDefault();
              /* BACKEND CONNECTION HERE*/
              alert("Password change submitted! Waiting for admin approval.");
            }}
          >
            Submit
          </button>
        </form>
      </div>
    </div>
  );
}