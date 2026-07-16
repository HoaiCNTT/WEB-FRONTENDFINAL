import Link from "next/link";
import { FaSearch } from 'react-icons/fa';  // Sử dụng icon tìm kiếm từ react-icons

export default function DashboardNotFound() {
  return (
    <div className="not-found page">
      <h1 className="text-6xl font-bold text-red-500 mb-4">404</h1>
      <h2 className="text-3xl font-semibold mb-2">Oops! Page Not Found</h2>
      <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
        The page you are looking for doesn't exist, or it might have been moved to another location.
        Don't worry, this happens sometimes! Let's help you get back on track.
      </p>
      
      <div className="mb-6 text-6xl text-gray-500">
        <FaSearch /> {/* Icon tìm kiếm */}
      </div>

      <div className="space-y-4">
        <p className="text-gray-600">
          Here are a few things you can try:
        </p>
        <ul className="text-left text-gray-600 space-y-2">
          <li>• Check the URL for typos.</li>
          <li>• Visit the <Link href="/dashboard"><a className="text-blue-500">dashboard</a></Link> to get back to safety.</li>
          <li>• Use the search bar to find what you're looking for.</li>
        </ul>
      </div>

      <div className="mt-8">
        <Link href="/dashboard">
          <a className="px-6 py-3 bg-blue-500 text-white rounded-lg text-xl hover:bg-blue-600">
            Go Back to Dashboard
          </a>
        </Link>
      </div>
      
      <div className="mt-8">
        <p className="text-sm text-gray-500">
          If you're still having trouble, feel free to reach out to our <a href="mailto:support@example.com" className="text-blue-500">support team</a>.
        </p>
      </div>
    </div>
  );
}
