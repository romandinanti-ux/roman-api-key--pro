export default function ApiDocs({ onBack, apiBase }) {
  return (
    <div className="min-h-screen bg-white p-8">
      <button
        onClick={onBack}
        className="bg-gray-200 px-3 py-1 rounded mb-6 hover:bg-gray-300"
      >
        ⬅️ Kembali ke Dashboard
      </button>
      <h1 className="text-3xl font-bold mb-4">📄 API Documentation</h1>

      <p className="mb-4">
        Gunakan API key Anda untuk mengakses endpoint publik berikut:
      </p>

      <div className="border-l-4 border-blue-500 pl-4 mb-6">
        <h2 className="text-xl font-semibold">GET /api/quote</h2>
        <p>Mengembalikan kutipan acak.</p>
        <pre className="bg-gray-100 p-3 rounded mt-2">
{`curl -H "Authorization: Bearer <API_KEY>" ${apiBase}/api/quote`}
        </pre>
      </div>

      <div className="border-l-4 border-green-500 pl-4 mb-6">
        <h2 className="text-xl font-semibold">GET /api/weather</h2>
        <p>Contoh endpoint cuaca sederhana.</p>
        <pre className="bg-gray-100 p-3 rounded mt-2">
{`curl -H "Authorization: Bearer <API_KEY>" ${apiBase}/api/weather`}
        </pre>
      </div>

      <p className="text-sm text-gray-600">
        Semua request harus menyertakan header:
        <code className="bg-gray-100 p-1 rounded ml-1">
          Authorization: Bearer &lt;API_KEY&gt;
        </code>
      </p>
    </div>
  );
}
