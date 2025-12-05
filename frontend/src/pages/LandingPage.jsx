import { Link } from 'react-router-dom';

function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F4F7FA]">
      {/* Header */}
      <header className="bg-white shadow-md">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#004AAD] to-[#00A0E4] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <h1 className="text-2xl font-bold text-[#004AAD]">CollabSphere</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-16">
        <div className="max-w-6xl mx-auto">
          {/* About Us Card */}
          <div className="card mb-12 text-center max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-[#004AAD] mb-6">
              About CollabSphere
            </h2>
            <p className="text-lg text-gray-700 leading-relaxed mb-6">
              CollabSphere is a revolutionary platform that connects industry experts, students, 
              freelancers, startups, organizations, and venture capitalists in one collaborative ecosystem. 
              We facilitate meaningful connections, knowledge sharing, and investment opportunities 
              to drive innovation and growth.
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🤝</span>
                <span>Collaborative Network</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">💡</span>
                <span>Innovation Hub</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-2xl">🚀</span>
                <span>Growth Accelerator</span>
              </div>
            </div>
          </div>

          {/* Login and Signup Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Login Card */}
            <div className="card hover:shadow-2xl transition-shadow duration-300">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-[#004AAD] to-[#00A0E4] rounded-full mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Login</h3>
                <p className="text-gray-600">
                  Already have an account? Sign in to continue your journey.
                </p>
              </div>
              <Link to="/login">
                <button className="btn-primary w-full">
                  Login to Your Account
                </button>
              </Link>
            </div>

            {/* Signup Card */}
            <div className="card hover:shadow-2xl transition-shadow duration-300">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-gradient-to-br from-[#FFC235] to-[#f5b620] rounded-full mx-auto mb-4 flex items-center justify-center">
                  <svg className="w-8 h-8 text-[#1A1A1A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">Sign Up</h3>
                <p className="text-gray-600">
                  New to CollabSphere? Create an account to get started.
                </p>
              </div>
              <Link to="/signup">
                <button className="btn-accent w-full">
                  Create New Account
                </button>
              </Link>
            </div>
          </div>

          {/* Features Section */}
          <div className="mt-16 grid md:grid-cols-3 gap-6">
            <div className="text-center p-6">
              <div className="text-5xl mb-4">👨‍💼</div>
              <h4 className="font-semibold text-gray-800 mb-2">For Professionals</h4>
              <p className="text-gray-600 text-sm">Connect with opportunities and showcase your expertise</p>
            </div>
            <div className="text-center p-6">
              <div className="text-5xl mb-4">🏢</div>
              <h4 className="font-semibold text-gray-800 mb-2">For Organizations</h4>
              <p className="text-gray-600 text-sm">Find talent and collaborate on innovative projects</p>
            </div>
            <div className="text-center p-6">
              <div className="text-5xl mb-4">💼</div>
              <h4 className="font-semibold text-gray-800 mb-2">For Investors</h4>
              <p className="text-gray-600 text-sm">Discover promising startups and investment opportunities</p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white mt-16 py-8 border-t border-gray-200">
        <div className="container mx-auto px-6 text-center">
          <div className="mb-4">
            <Link to="/components" className="text-[#004AAD] hover:text-[#00A0E4] font-semibold">
              View Component Showcase →
            </Link>
          </div>
          <p className="text-gray-600">&copy; 2025 CollabSphere. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
