import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { LoginButton } from "@/components/auth/login-button";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect("/home");

  const appName = process.env.NEXT_PUBLIC_APP_NAME || "WikiDocs";

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-700 to-brand-500 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl p-10 w-full max-w-md text-center">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-brand-500 rounded-xl flex items-center justify-center">
            <span className="text-white text-2xl font-bold">W</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{appName}</h1>
        </div>

        <p className="text-gray-500 mb-8 text-base leading-relaxed">
          Your team&apos;s wiki, powered by Google Docs.
          <br />
          Organize knowledge the way your team already works.
        </p>

        <LoginButton />

        <p className="mt-6 text-xs text-gray-400">
          By signing in you agree to allow {appName} to access your Google Drive
          to create and manage documents.
        </p>

        {/* Feature highlights */}
        <div className="mt-10 pt-8 border-t border-gray-100 grid grid-cols-3 gap-4 text-center">
          {[
            { icon: "📚", label: "Spaces" },
            { icon: "📄", label: "Google Docs" },
            { icon: "📊", label: "Sheets & Slides" },
          ].map(({ icon, label }) => (
            <div key={label} className="flex flex-col items-center gap-1">
              <span className="text-2xl">{icon}</span>
              <span className="text-xs text-gray-500">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
