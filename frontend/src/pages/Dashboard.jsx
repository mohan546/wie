import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import ThemeToggle from '../components/ThemeToggle';

function Dashboard() {
  const { user, logout } = useAuth();

  const getRoleDisplay = (role) => {
    const roleMap = {
      expert: 'Industry Expert / Student / Freelancer',
      startup: 'Startup / Organisation',
      vc: 'Venture Capitalist'
    };
    return roleMap[role] || role;
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gradient-to-br dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-lg flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">C</span>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">CollabSphere</h1>
            </div>
            <div className="flex items-center gap-4">
              <ThemeToggle />
              <button onClick={logout} className="btn-primary text-sm py-2 px-4">
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-6 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Welcome Card */}
          <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 mb-8 transition-colors duration-300">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
              Welcome, {user?.username}! 👋
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Role: <span className="font-semibold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] bg-clip-text text-transparent">{getRoleDisplay(user?.role)}</span>
            </p>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              Email: <span className="font-medium">{user?.email}</span>
            </p>
          </div>

          {/* User Details Card */}
          <div className="card bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 transition-colors duration-300">
            <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-6">Your Profile</h3>
            
            <div className="space-y-4">
              {user?.role === 'expert' && (
                <>
                  <div>
                    <span className="font-semibold text-gray-700">Industry Type:</span>
                    <span className="ml-2 text-gray-600">{user.industryType}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Domains:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {user.domains?.map((domain, idx) => (
                        <span key={idx} className="bg-[#004AAD] text-white px-3 py-1 rounded-full text-sm">
                          {domain}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Skills:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {user.skills?.map((skill, idx) => (
                        <span key={idx} className="bg-[#FFC235] text-[#1A1A1A] px-3 py-1 rounded-full text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Expertise Level:</span>
                    <span className="ml-2 text-gray-600">{user.expertiseLevel}</span>
                  </div>
                  {user.tools?.length > 0 && (
                    <div>
                      <span className="font-semibold text-gray-700">Tools:</span>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {user.tools.map((tool, idx) => (
                          <span key={idx} className="bg-[#00A0E4] text-white px-3 py-1 rounded-full text-sm">
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {user?.role === 'startup' && (
                <>
                  <div>
                    <span className="font-semibold text-gray-700">Industry:</span>
                    <span className="ml-2 text-gray-600">{user.industryRelated}</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Domains:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {user.domains?.map((domain, idx) => (
                        <span key={idx} className="bg-[#004AAD] text-white px-3 py-1 rounded-full text-sm">
                          {domain}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Company Size:</span>
                    <span className="ml-2 text-gray-600">{user.companySize} employees</span>
                  </div>
                </>
              )}

              {user?.role === 'vc' && (
                <>
                  <div>
                    <span className="font-semibold text-gray-700">Investment Experience:</span>
                    <span className="ml-2 text-gray-600">{user.investmentExperience} years</span>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-700">Investment Sectors:</span>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {user.investmentSectors?.map((sector, idx) => (
                        <span key={idx} className="bg-[#004AAD] text-white px-3 py-1 rounded-full text-sm">
                          {sector}
                        </span>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
