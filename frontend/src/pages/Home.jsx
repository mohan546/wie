import { useState, useEffect } from 'react';
import api from '../api/axios';
import Header from '../components/Header';
import Card from '../components/Card';

function Home() {
  const [apiMessage, setApiMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const testAPI = async () => {
    setLoading(true);
    try {
      const response = await api.get('/test');
      setApiMessage(response.data.message);
    } catch (error) {
      setApiMessage('Error connecting to API');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    testAPI();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-gray-800 mb-4 text-center">
            Welcome to CollabSphere
          </h1>
          <p className="text-xl text-gray-600 mb-12 text-center">
            A modern full-stack boilerplate with Vite, React, TailwindCSS, Node.js, Express, and MongoDB
          </p>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Card
              title="Frontend Stack"
              description="Built with Vite + React + TailwindCSS for blazing fast development"
              icon="⚛️"
            />
            <Card
              title="Backend Stack"
              description="Powered by Node.js + Express + MongoDB for scalable APIs"
              icon="🚀"
            />
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">API Connection Test</h2>
            {loading ? (
              <p className="text-gray-600">Loading...</p>
            ) : (
              <p className={`text-lg font-medium ${apiMessage.includes('Error') ? 'text-red-600' : 'text-green-600'}`}>
                {apiMessage || 'Click the button to test API'}
              </p>
            )}
            <button
              onClick={testAPI}
              className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-8 rounded-lg transition duration-200 shadow-md hover:shadow-lg"
            >
              Test API Connection
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Home;
