import { Link } from 'react-router-dom';
import Header from '../components/Header';

function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-100">
      <Header />
      
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-6">About CollabSphere</h1>
          
          <div className="prose prose-lg text-gray-600">
            <p className="mb-4">
              CollabSphere is a full-stack project boilerplate designed to kickstart your web development projects with modern technologies and best practices.
            </p>
            
            <h2 className="text-2xl font-semibold text-gray-800 mt-8 mb-4">Technology Stack</h2>
            
            <h3 className="text-xl font-semibold text-gray-700 mt-6 mb-3">Frontend</h3>
            <ul className="list-disc list-inside mb-4">
              <li>Vite - Lightning-fast build tool</li>
              <li>React 18 - UI library</li>
              <li>TailwindCSS - Utility-first CSS framework</li>
              <li>React Router - Client-side routing</li>
              <li>Axios - HTTP client</li>
            </ul>
            
            <h3 className="text-xl font-semibold text-gray-700 mt-6 mb-3">Backend</h3>
            <ul className="list-disc list-inside mb-4">
              <li>Node.js - JavaScript runtime</li>
              <li>Express - Web framework</li>
              <li>MongoDB - NoSQL database</li>
              <li>Mongoose - MongoDB ODM</li>
            </ul>
          </div>

          <div className="mt-8">
            <Link
              to="/"
              className="inline-block bg-purple-600 hover:bg-purple-700 text-white font-semibold py-3 px-8 rounded-lg transition duration-200"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default About;
